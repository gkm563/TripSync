import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import { USE_FIREBASE, auth, db, mockUsersList } from '../firebase/config';
import { useSyncQueueStore } from './syncQueueStore';
import { doc, getDoc, setDoc, collection, onSnapshot } from 'firebase/firestore';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  sendPasswordResetEmail,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile as firebaseUpdateProfile
} from 'firebase/auth';

interface AuthState {
  user: User | null;
  usersList: User[];
  loading: boolean;
  error: string | null;
  authReady: boolean;
  initialize: () => Promise<void>;
  login: (email: string, password?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  registerUser: (name: string, email: string, password?: string) => Promise<void>;
  resetPassword: (email: string) => Promise<string>;
  clearError: () => void;
  updateProfile: (name: string, photoURL: string, upiId?: string, bio?: string) => Promise<void>;
}

let usersUnsubscribe: (() => void) | null = null;
let authUnsubscribe: (() => void) | null = null;

const withTimeout = <T,>(promise: Promise<T>, ms = 15000): Promise<T> =>
  Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(Object.assign(new Error('Request timed out. Please check your internet connection and try again.'), { code: 'auth/network-request-failed' })), ms)
    ),
  ]);

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      usersList: mockUsersList,
      loading: false,
      error: null,
      authReady: false,

      initialize: async () => {
        set({ loading: false, error: null, authReady: false });

        if (USE_FIREBASE && auth) {
          if (authUnsubscribe) {
            authUnsubscribe();
          }
          authUnsubscribe = auth.onAuthStateChanged(async (firebaseUser: any) => {
            if (usersUnsubscribe) {
              usersUnsubscribe();
              usersUnsubscribe = null;
            }

            try {
              if (firebaseUser) {
                if (db) {
                  usersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
                    const users: User[] = [];
                    snapshot.forEach((docSnap) => {
                      users.push(docSnap.data() as User);
                    });
                    if (users.length > 0) {
                      set({ usersList: users });
                    }
                  }, (error) => {
                    console.warn("Firestore snapshot listener error (users):", error);
                  });
                }

                const userRef = doc(db, 'users', firebaseUser.uid);
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                  let u = userSnap.data() as User;
                  if (firebaseUser.email && u.email !== firebaseUser.email) {
                    u = { ...u, email: firebaseUser.email };
                    await setDoc(userRef, { email: firebaseUser.email }, { merge: true });
                  }
                  set((state) => {
                    const exists = state.usersList.some(user => user.uid === u.uid);
                    return {
                      user: u,
                      usersList: exists
                        ? state.usersList.map(user => user.uid === u.uid ? u : user)
                        : [...state.usersList, u],
                      loading: false
                    };
                  });
                } else {
                  // Auto-create profile in Firestore
                  const newUser: User = {
                    uid: firebaseUser.uid,
                    name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
                    email: firebaseUser.email || '',
                    photoURL: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
                    joinedAt: new Date().toISOString(),
                    fcmToken: null,
                  };
                  await setDoc(userRef, newUser);
                  set((state) => {
                    const exists = state.usersList.some(user => user.uid === newUser.uid);
                    return {
                      user: newUser,
                      usersList: exists ? state.usersList : [...state.usersList, newUser],
                      loading: false
                    };
                  });
                }
              } else {
                set({ user: null, loading: false });
              }
            } catch (err: any) {
              console.warn('Failed to restore the Firebase session:', err);
              set({
                error: err?.message || 'Could not restore your session. Check your connection and try again.',
                loading: false,
              });
            } finally {
              set({ authReady: true });
            }
          });
        } else if (!USE_FIREBASE) {
          // Initialize mock: use Gautam if none is logged in
          const current = get().user;
          if (!current) {
            set({ user: mockUsersList[0] });
          }
          set({ authReady: true });
        } else {
          set({ authReady: true });
        }
      },

      login: async (email: string, password?: string) => {
        set({ loading: true, error: null });
        const securePassword = password || 'password123';
        try {
          if (USE_FIREBASE && auth) {
            const credentials = await signInWithEmailAndPassword(auth, email, securePassword);
            const userRef = doc(db, 'users', credentials.user.uid);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
              const u = userSnap.data() as User;
              set((state) => {
                const exists = state.usersList.some(user => user.uid === u.uid);
                return {
                  user: u,
                  usersList: exists ? state.usersList : [...state.usersList, u],
                  loading: false
                };
              });
            } else {
              const newUser: User = {
                uid: credentials.user.uid,
                name: email.split('@')[0],
                email,
                photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
                joinedAt: new Date().toISOString(),
                fcmToken: null,
              };
              await setDoc(userRef, newUser);
              set((state) => {
                const exists = state.usersList.some(user => user.uid === newUser.uid);
                return {
                  user: newUser,
                  usersList: exists ? state.usersList : [...state.usersList, newUser],
                  loading: false
                };
              });
            }
          } else {
            // Mock auth flow
            const foundUser = get().usersList.find(u => u.email && email && u.email.toLowerCase() === email.toLowerCase());
            if (foundUser) {
              set({ user: foundUser, loading: false });
            } else {
              // Create new mock user
              const newUser: User = {
                uid: `mock_${Date.now()}`,
                name: email.split('@')[0],
                email,
                photoURL: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?auto=format&fit=crop&w=150&q=80`,
                joinedAt: new Date().toISOString(),
                fcmToken: null,
              };
              set({
                usersList: [...get().usersList, newUser],
                user: newUser,
                loading: false,
              });
            }
          }
        } catch (err: any) {
          const errorMsg = err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential'
            ? "Incorrect email or password. Please try again."
            : err.code === 'auth/user-not-found'
            ? "No user found with this email. Please sign up first."
            : err.message;
          set({ error: errorMsg, loading: false });
          throw new Error(errorMsg);
        }
      },

      loginWithGoogle: async () => {
        if (!USE_FIREBASE || !auth) {
          throw new Error("Firebase Authentication is disabled in mock mode.");
        }
        set({ loading: true, error: null });
        try {
          const provider = new GoogleAuthProvider();
          const result = await signInWithPopup(auth, provider);
          const firebaseUser = result.user;
          
          const userRef = doc(db, 'users', firebaseUser.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const u = userSnap.data() as User;
            set({ user: u, loading: false });
          } else {
            const newUser: User = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              email: firebaseUser.email || '',
              photoURL: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
              joinedAt: new Date().toISOString(),
              fcmToken: null,
            };
            await setDoc(userRef, newUser);
            set({ user: newUser, loading: false });
          }
        } catch (err: any) {
          set({ error: err.message, loading: false });
          throw err;
        }
      },

      logout: async () => {
        if (USE_FIREBASE && auth) {
          try {
            await signOut(auth);
          } catch (e) {
            console.warn("Failed to sign out from Firebase:", e);
          }
        }
        set({ user: null });
      },

      registerUser: async (name: string, email: string, password?: string) => {
        set({ loading: true, error: null });
        const securePassword = password || 'password123';
        try {
          if (USE_FIREBASE && auth) {
            const credentials = await createUserWithEmailAndPassword(auth, email, securePassword);
            const newUser: User = {
              uid: credentials.user.uid,
              name,
              email,
              photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
              joinedAt: new Date().toISOString(),
              fcmToken: null,
            };
            await setDoc(doc(db, 'users', newUser.uid), newUser);
            set((state) => {
              const exists = state.usersList.some(user => user.uid === newUser.uid);
              return {
                user: newUser,
                usersList: exists ? state.usersList : [...state.usersList, newUser],
                loading: false
              };
            });
          } else {
            const newUser: User = {
              uid: `mock_${Date.now()}`,
              name,
              email,
              photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
              joinedAt: new Date().toISOString(),
              fcmToken: null,
            };
            set({
              usersList: [...get().usersList, newUser],
              user: newUser,
              loading: false,
            });
          }
        } catch (err: any) {
          const errorMsg = err.code === 'auth/email-already-in-use'
            ? "This email is already registered. Please sign in instead."
            : err.code === 'auth/weak-password'
            ? "Password should be at least 6 characters long."
            : err.message;
          set({ error: errorMsg, loading: false });
          throw new Error(errorMsg);
        }
      },

      clearError: () => set({ error: null }),

      resetPassword: async (email: string) => {
        const trimmedEmail = email.trim();
        if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
          const msg = 'Please enter a valid email address.';
          set({ error: msg });
          throw new Error(msg);
        }

        set({ loading: true, error: null });
        try {
          if (USE_FIREBASE && auth) {
            let signInMethods: string[] = [];
            try {
              signInMethods = await withTimeout(fetchSignInMethodsForEmail(auth, trimmedEmail), 12000);
            } catch (lookupErr: any) {
              if (lookupErr?.code === 'auth/invalid-email' || lookupErr?.code === 'auth/network-request-failed') {
                throw lookupErr;
              }
            }

            if (signInMethods.length > 0 && !signInMethods.includes('password')) {
              const msg = 'This email is registered with Google Sign-In. Please sign in with Google instead.';
              set({ error: msg, loading: false });
              throw new Error(msg);
            }

            await withTimeout(
              sendPasswordResetEmail(auth, trimmedEmail, {
                url: 'https://gkm563.github.io/TripSync/',
                handleCodeInApp: false,
              }),
              15000
            );
            set({ loading: false });

            if (signInMethods.length > 0) {
              return `Password reset link sent to ${trimmedEmail}. Please check your inbox and spam folder.`;
            }
            return `If an account exists for ${trimmedEmail}, a password reset link has been sent. Please check your inbox and spam folder.`;
          } else {
            const exists = get().usersList.some(
              (u) => u.email && u.email.toLowerCase() === trimmedEmail.toLowerCase()
            );
            if (!exists) {
              const msg = 'No account found with this email. Please sign up first.';
              set({ error: msg, loading: false });
              throw new Error(msg);
            }
            set({ loading: false });
            return `Demo mode: password reset simulated for ${trimmedEmail}. Connect Firebase Auth to send real reset emails.`;
          }
        } catch (err: any) {
          const errorMsg =
            err.code === 'auth/invalid-email'
              ? 'Please enter a valid email address.'
              : err.code === 'auth/user-not-found'
              ? 'No account found with this email. Please sign up first.'
              : err.code === 'auth/too-many-requests'
              ? 'Too many reset attempts. Please wait a few minutes and try again.'
              : err.code === 'auth/network-request-failed'
              ? 'Network error. Please check your internet connection and try again.'
              : err.message || 'Failed to send password reset email.';
          set({ error: errorMsg, loading: false });
          throw new Error(errorMsg);
        }
      },

      updateProfile: async (name: string, photoURL: string, upiId?: string, bio?: string) => {
        const currentUser = get().user;
        if (!currentUser) return;

        if (photoURL && photoURL.length > 450000) {
          throw new Error('Profile photo is too large for database storage. Please choose a smaller image.');
        }

        set({ loading: true, error: null });
        const updatedFields = {
          name,
          photoURL,
          ...(upiId !== undefined && { upiId }),
          ...(bio !== undefined && { bio }),
        };

        const updatedUser = { ...currentUser, ...updatedFields };
        const updatedUsersList = get().usersList.map((u) => 
          u.uid === currentUser.uid ? { ...u, ...updatedFields } : u
        );
        set({
          user: updatedUser,
          usersList: updatedUsersList,
        });
        
        try {
          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              {
                type: 'profile_update',
                payload: { uid: currentUser.uid, fields: updatedFields },
              },
              async () => {
                await setDoc(doc(db, 'users', currentUser.uid), updatedFields, { merge: true });
                if (auth?.currentUser) {
                  try {
                    await firebaseUpdateProfile(auth.currentUser, {
                      displayName: name,
                      ...(photoURL && photoURL.startsWith('http') ? { photoURL } : {}),
                    });
                  } catch (authErr) {
                    console.warn('Firebase Auth profile sync skipped:', authErr);
                  }
                }
              }
            );
          }

          set({ loading: false });
        } catch (err: any) {
          set({ error: err.message, loading: false });
          throw err;
        }
      },
    }),
    {
      name: 'tripsync-auth-store',
      partialize: (state) => ({
        user: state.user,
        usersList: state.usersList,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.loading = false;
          state.error = null;
        }
      },
    }
  )
);
