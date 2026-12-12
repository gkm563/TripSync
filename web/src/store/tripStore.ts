import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Trip, TripMemberInvitation, User } from '../types';
import { USE_FIREBASE, db } from '../firebase/config';
import { useSyncQueueStore } from './syncQueueStore';
import { 
  collection, 
  doc, 
  setDoc, 
  query, 
  where, 
  updateDoc, 
  onSnapshot,
  arrayUnion,
  getDoc
} from 'firebase/firestore';

interface TripState {
  trips: Trip[];
  invitations: TripMemberInvitation[];
  loading: boolean;
  error: string | null;
  databaseWipedWarning: boolean;
  
  createTrip: (
    name: string, 
    description: string, 
    startDate: string, 
    expectedEndDate: string, 
    coverImage: string,
    creator: User,
    initialMemberIds?: string[]
  ) => Promise<Trip>;
  
  inviteMember: (tripId: string, email: string, invitedBy: User) => Promise<void>;
  
  respondToInvitation: (
    invitationId: string, 
    userId: string, 
    accept: boolean
  ) => Promise<void>;
  
  requestEndTrip: (tripId: string, userId: string) => Promise<void>;
  cancelEndTrip: (tripId: string, userId: string) => Promise<void>;
  
  syncTrips: (userId: string) => () => void;
  syncInvitations: (email: string) => () => void;
  addMockInvitation: (inv: TripMemberInvitation) => void;
  confirmResetLocalData: () => void;
  dismissWipedWarning: () => void;
  clearData: () => void;
}

export const useTripStore = create<TripState>()(
  persist(
    (set, get) => ({
      trips: [],
      invitations: [],
      loading: false,
      error: null,
      databaseWipedWarning: false,

      createTrip: async (name, description, startDate, expectedEndDate, coverImage, creator, initialMemberIds = []) => {
        set({ loading: true, error: null });
        const cleanExtraMembers = initialMemberIds.filter((uid) => Boolean(uid) && uid !== creator.uid);
        const initialMembers = (USE_FIREBASE && db)
          ? Array.from(new Set([creator.uid, ...cleanExtraMembers]))
          : Array.from(new Set([creator.uid, ...cleanExtraMembers, 'gautam_uid', 'rohit_uid', 'praveen_uid']));
        const createdAt = new Date().toISOString();
        const memberJoinedAt: Record<string, string> = {};
        initialMembers.forEach((uid) => {
          memberJoinedAt[uid] = createdAt;
        });
        const newTrip: Trip = {
          id: `trip_${Date.now()}`,
          name,
          description,
          startDate,
          expectedEndDate,
          coverImage: coverImage || 'gradient_1',
          status: 'active',
          members: initialMembers,
          memberJoinedAt,
          endRequests: [],
          createdAt,
          createdBy: creator.uid,
        };

        set((state) => ({
          trips: [newTrip, ...state.trips],
        }));

        try {
          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              { type: 'trip_create', payload: { trip: newTrip } },
              async () => {
                await setDoc(doc(db, 'trips', newTrip.id), newTrip);
              }
            );
          }
          set({ loading: false });
          return newTrip;
        } catch (err: any) {
          set({ error: err.message, loading: false });
          throw err;
        }
      },

      inviteMember: async (tripId, email, invitedBy) => {
        set({ loading: true, error: null });
        const safeEmail = (email || '').toLowerCase();
        const invitationId = `${tripId}_${safeEmail.replace(/\./g, '_')}`;
        const newInvitation: TripMemberInvitation = {
          id: invitationId,
          tripId,
          email: safeEmail,
          userId: null,
          status: 'invited',
          invitedBy: invitedBy.name,
          invitedAt: new Date().toISOString(),
        };

        try {
          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              { type: 'trip_invite', payload: { invitation: newInvitation } },
              async () => {
                await setDoc(doc(db, 'tripMembers', invitationId), newInvitation);
              }
            );
          } else {
            set((state) => {
              const exists = state.invitations.some(i => i.id === invitationId);
              const updated = exists 
                ? state.invitations.map(i => i.id === invitationId ? newInvitation : i)
                : [...state.invitations, newInvitation];
              return { invitations: updated };
            });
          }
          set({ loading: false });
        } catch (err: any) {
          set({ error: err.message, loading: false });
          throw err;
        }
      },

      respondToInvitation: async (invitationId, userId, accept) => {
        set({ loading: true, error: null });
        try {
          const status = (accept ? 'accepted' : 'declined') as 'accepted' | 'declined';
          const respondedAt = new Date().toISOString();

          if (USE_FIREBASE && db) {
            const invRef = doc(db, 'tripMembers', invitationId);
            await updateDoc(invRef, {
              status,
              userId,
              respondedAt,
            });

            if (accept) {
              const invSnap = await getDoc(invRef);
              if (invSnap.exists()) {
                const tripId = invSnap.data().tripId;
                const tripRef = doc(db, 'trips', tripId);
                await updateDoc(tripRef, {
                  members: arrayUnion(userId),
                  [`memberJoinedAt.${userId}`]: respondedAt,
                });
              }
            }
          } else {
            set((state) => {
              const updatedInvitations = state.invitations.map((inv) => {
                if (inv.id === invitationId) {
                  return { ...inv, status, userId, respondedAt };
                }
                return inv;
              });

              let updatedTrips = state.trips;
              if (accept) {
                const invitation = state.invitations.find(inv => inv.id === invitationId);
                if (invitation) {
                  updatedTrips = state.trips.map((trip) => {
                    if (trip.id === invitation.tripId) {
                      const members = trip.members.includes(userId)
                        ? trip.members
                        : [...trip.members, userId];
                      const memberJoinedAt = {
                        ...(trip.memberJoinedAt || {}),
                        [userId]: trip.memberJoinedAt?.[userId] || respondedAt,
                      };
                      return { ...trip, members, memberJoinedAt };
                    }
                    return trip;
                  });
                }
              }

              return {
                invitations: updatedInvitations,
                trips: updatedTrips,
              };
            });
          }
          set({ loading: false });
        } catch (err: any) {
          set({ error: err.message, loading: false });
          throw err;
        }
      },

      requestEndTrip: async (tripId, userId) => {
        set((state) => ({
          trips: state.trips.map((trip) => {
            if (trip.id !== tripId) return trip;
            const endRequests = trip.endRequests.includes(userId)
              ? trip.endRequests
              : [...trip.endRequests, userId];
            const shouldComplete = endRequests.length === trip.members.length;
            return {
              ...trip,
              endRequests,
              status: (shouldComplete ? 'completed' : 'active') as 'completed' | 'active',
            };
          }),
        }));

        try {
          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              { type: 'trip_end_vote', payload: { tripId, userId, agree: true } },
              async () => {
                const tripRef = doc(db, 'trips', tripId);
                const tripSnap = await getDoc(tripRef);
                if (tripSnap.exists()) {
                  const tripData = tripSnap.data() as Trip;
                  const currentRequests = tripData.endRequests || [];
                  if (!currentRequests.includes(userId)) {
                    const updatedRequests = [...currentRequests, userId];
                    const shouldComplete = updatedRequests.length === tripData.members.length;
                    await updateDoc(tripRef, {
                      endRequests: arrayUnion(userId),
                      status: shouldComplete ? 'completed' : 'active',
                    });
                  }
                }
              }
            );
          }
        } catch (err: any) {
          set({ error: err.message });
          throw err;
        }
      },

      cancelEndTrip: async (tripId, userId) => {
        set((state) => ({
          trips: state.trips.map((trip) => {
            if (trip.id !== tripId) return trip;
            return {
              ...trip,
              endRequests: trip.endRequests.filter((id) => id !== userId),
              status: 'active',
            };
          }),
        }));

        try {
          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              { type: 'trip_end_vote', payload: { tripId, userId, agree: false } },
              async () => {
                const tripRef = doc(db, 'trips', tripId);
                const tripSnap = await getDoc(tripRef);
                if (tripSnap.exists()) {
                  const tripData = tripSnap.data() as Trip;
                  const endRequests = (tripData.endRequests || []).filter((id) => id !== userId);
                  await updateDoc(tripRef, {
                    endRequests,
                    status: 'active',
                  });
                }
              }
            );
          }
        } catch (err: any) {
          set({ error: err.message });
          throw err;
        }
      },

      syncTrips: (userId) => {
        if (!userId) return () => {};
        if (USE_FIREBASE && db) {
          const q = query(collection(db, 'trips'), where('members', 'array-contains', userId));
          const unsubscribe = onSnapshot(q, (snapshot) => {
            const tripsList: Trip[] = [];
            snapshot.forEach((docSnap) => {
              tripsList.push(docSnap.data() as Trip);
            });
            const pendingCreatedTrips = useSyncQueueStore
              .getState()
              .queue.filter((op) => op.type === 'trip_create' && op.payload.trip.members.includes(userId))
              .map((op) => (op.type === 'trip_create' ? op.payload.trip : null))
              .filter((t): t is Trip => Boolean(t && !tripsList.some((srv) => srv.id === t.id)));
            const mergedTrips = [...pendingCreatedTrips, ...tripsList];
            
            const hadTrips = get().trips.length > 0;
            if (mergedTrips.length === 0 && hadTrips) {
              set({ databaseWipedWarning: true });
            } else {
              set({ trips: mergedTrips, databaseWipedWarning: false });
            }
          }, (error) => {
            console.warn("Firestore snapshot listener error (trips):", error);
          });
          return unsubscribe;
        } else {
          // Mock mode: sync mock users as active members
          const currentTrips = get().trips;
          const mockUids = ['gautam_uid', 'rohit_uid', 'praveen_uid'];
          let changed = false;
          const updatedTrips = currentTrips.map(t => {
            const hasAll = mockUids.every(uid => t.members.includes(uid));
            if (!hasAll) {
              changed = true;
              const newMembers = [...t.members];
              mockUids.forEach(uid => {
                if (!newMembers.includes(uid)) {
                  newMembers.push(uid);
                }
              });
              return { ...t, members: newMembers };
            }
            return t;
          });
          if (changed) {
            set({ trips: updatedTrips });
          }
        }
        return () => {};
      },

      syncInvitations: (email) => {
        if (!email) return () => {};
        if (USE_FIREBASE && db) {
          const q = query(
            collection(db, 'tripMembers'), 
            where('email', '==', email.toLowerCase()), 
            where('status', '==', 'invited')
          );
          const unsubscribe = onSnapshot(q, (snapshot) => {
            const invs: TripMemberInvitation[] = [];
            snapshot.forEach((docSnap) => {
              invs.push(docSnap.data() as TripMemberInvitation);
            });
            set({ invitations: invs });
          }, (error) => {
            console.warn("Firestore snapshot listener error (invitations):", error);
          });
          return unsubscribe;
        }
        return () => {};
      },

      addMockInvitation: (inv) => {
        set((state) => {
          const exists = state.invitations.some(i => i.id === inv.id);
          if (exists) return state;
          return { invitations: [...state.invitations, inv] };
        });
      },

      confirmResetLocalData: () => {
        set({ trips: [], databaseWipedWarning: false });
      },

      dismissWipedWarning: () => {
        set({ databaseWipedWarning: false });
      },

      clearData: () => {
        set({ trips: [], invitations: [], databaseWipedWarning: false });
      },
    }),
    {
      name: 'tripsync-trip-store',
    }
  )
);
