import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Expense, ExpenseVersion, PersonalExpense, ActivityLog, Trip } from '../types';
import { getRequiredMajority, determineStatus, canUserVoteOnExpense } from '../utils/approvalEngine';
import { USE_FIREBASE, db } from '../firebase/config';
import { isOfflineNetworkError, mergeExpensesWithQueue, withWriteTimeout } from '../utils/offlineSync';
import { useSyncQueueStore } from './syncQueueStore';
import { 
  collection, 
  doc, 
  setDoc, 
  query, 
  where, 
  onSnapshot,
  getDoc,
  getDocs,
  deleteDoc,
  runTransaction,
  writeBatch,
  orderBy,
  limit,
  startAfter
} from 'firebase/firestore';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import {
  ACTIVITY_PAGE_SIZE,
  isMissingIndexError,
  mergeTripActivityLogs,
} from '../utils/activityPagination';

const pendingVoteLocks = new Set<string>();
const activityCursors: Record<string, QueryDocumentSnapshot<DocumentData> | null> = {};
let activityIndexUnavailable = false;

interface ExpenseState {
  expenses: Expense[];
  personalExpenses: PersonalExpense[];
  expenseVersions: ExpenseVersion[];
  activityLogs: ActivityLog[];
  loading: boolean;
  error: string | null;

  addExpense: (
    tripId: string,
    title: string,
    amount: number,
    category: Expense['category'],
    paidBy: Record<string, number>,
    createdBy: string,
    creatorName: string,
    date: string,
    time: string,
    notes?: string,
    totalMembersCount?: number,
    participants?: string[]
  ) => Promise<{ expense: Expense; duplicateWarning: boolean }>;

  editExpense: (
    expenseId: string,
    title: string,
    amount: number,
    category: Expense['category'],
    paidBy: Record<string, number>,
    updatedBy: string,
    updaterName: string,
    date: string,
    time: string,
    notes?: string,
    totalMembersCount?: number,
    participants?: string[]
  ) => Promise<void>;

  voteExpense: (
    expenseId: string,
    userId: string,
    userName: string,
    vote: 1 | -1,
    rejectReason?: string,
    totalMembersCount?: number
  ) => Promise<void>;

  addPersonalExpense: (
    userId: string,
    tripId: string,
    title: string,
    amount: number,
    category: string,
    date: string,
    time: string,
    notes?: string
  ) => Promise<void>;

  deletePersonalExpense: (id: string) => Promise<void>;

  logActivity: (
    tripId: string,
    userId: string,
    userName: string,
    action: string,
    type: ActivityLog['type'],
    expenseId?: string
  ) => Promise<void>;

  checkForDuplicates: (
    tripId: string,
    title: string,
    amount: number,
    category: string
  ) => boolean;

  syncExpenses: (tripId: string) => () => void;
  syncPersonalExpenses: (tripId: string, userId: string) => () => void;
  syncActivityLogs: (tripId: string, pageSize?: number) => () => void;
  loadMoreActivityLogs: (tripIds: string[], pageSize?: number) => Promise<void>;
  activityHasMoreByTrip: Record<string, boolean>;
  loadingMoreActivities: boolean;
  clearData: () => void;
}

export const useExpenseStore = create<ExpenseState>()(
  persist(
    (set, get) => ({
      expenses: [],
      personalExpenses: [],
      expenseVersions: [],
      activityLogs: [],
      activityHasMoreByTrip: {},
      loadingMoreActivities: false,
      loading: false,
      error: null,

      checkForDuplicates: (tripId, title, amount, category) => {
        const checkTimeLimit = 10 * 60 * 1000; // 10 minutes
        const now = Date.now();
        
        return get().expenses.some((exp) => {
          if (exp.tripId !== tripId || exp.amount !== amount || exp.category !== category) {
            return false;
          }
          const expTime = new Date(exp.createdAt).getTime();
          if (now - expTime > checkTimeLimit) {
            return false;
          }
          const t1 = title.toLowerCase().trim();
          const t2 = exp.title.toLowerCase().trim();
          return t1.includes(t2) || t2.includes(t1);
        });
      },

      addExpense: async (
        tripId,
        title,
        amount,
        category,
        paidBy,
        createdBy,
        creatorName,
        date,
        time,
        notes = '',
        totalMembersCount = 1,
        participants
      ) => {
        set({ loading: true, error: null });

        if (Array.isArray(participants) && participants.length > 0 && !participants.includes(createdBy)) {
          const msg = 'Only a member involved in this spend can create it.';
          set({ loading: false, error: msg });
          throw new Error(msg);
        }

        const hasDuplicate = get().checkForDuplicates(tripId, title, amount, category);
        // Creator is always involved, so their +1 approval vote counts automatically
        const votes: Record<string, number> = { [createdBy]: 1 };
        const status: 'pending' | 'approved' | 'rejected' =
          totalMembersCount <= 1 ? 'approved' : 'pending';

        const newExpense: Expense = {
          id: `exp_${Date.now()}`,
          tripId,
          title,
          amount,
          category,
          paidBy,
          createdBy,
          createdAt: new Date().toISOString(),
          date,
          time,
          notes,
          status,
          votes,
          rejectReasons: {},
          version: 1,
          updatedAt: new Date().toISOString(),
          updatedBy: createdBy,
          participants,
        };

        const prevExpenses = get().expenses;
        set((state) => ({
          expenses: [newExpense, ...state.expenses],
        }));

        try {
          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              { type: 'expense_add', payload: { expense: newExpense } },
              async () => {
                await setDoc(doc(db, 'expenses', newExpense.id), newExpense);
              }
            );
          }

          void get().logActivity(
            tripId,
            createdBy,
            creatorName,
            `${creatorName} added expense: ${title} (₹${amount})`,
            'expense_added',
            newExpense.id
          );

          set({ loading: false });
          return { expense: newExpense, duplicateWarning: hasDuplicate };
        } catch (err: any) {
          set({ expenses: prevExpenses, error: err.message, loading: false });
          throw err;
        }
      },

      editExpense: async (
        expenseId,
        title,
        amount,
        category,
        paidBy,
        updatedBy,
        updaterName,
        date,
        time,
        notes = '',
        totalMembersCount = 1,
        participants
      ) => {
        const prevExpenses = get().expenses;
        const prevVersions = get().expenseVersions;
        set({ loading: true, error: null });
        try {
          let currentExpense = prevExpenses.find((e) => e.id === expenseId);
          
          if (!currentExpense && USE_FIREBASE && db) {
            const expSnap = await getDoc(doc(db, 'expenses', expenseId));
            if (expSnap.exists()) {
              currentExpense = expSnap.data() as Expense;
            }
          }

          if (!currentExpense) {
            throw new Error('Expense not found');
          }

          if (Array.isArray(participants) && participants.length > 0 && !participants.includes(updatedBy)) {
            throw new Error('Only a member involved in this spend can edit it.');
          }

          const archivedVersion: ExpenseVersion = {
            id: `ver_${expenseId}_${currentExpense.version}`,
            expenseId: currentExpense.id,
            version: currentExpense.version,
            title: currentExpense.title,
            amount: currentExpense.amount,
            category: currentExpense.category,
            paidBy: currentExpense.paidBy,
            notes: currentExpense.notes,
            date: currentExpense.date,
            time: currentExpense.time,
            status: currentExpense.status,
            votes: currentExpense.votes,
            rejectReasons: currentExpense.rejectReasons,
            updatedBy: currentExpense.updatedBy,
            updatedAt: currentExpense.updatedAt,
            participants: currentExpense.participants,
          };

          const votes: Record<string, number> = { [updatedBy]: 1 };
          const status: 'pending' | 'approved' | 'rejected' =
            totalMembersCount <= 1 ? 'approved' : 'pending';

          const updatedExpense: Expense = {
            ...currentExpense,
            title,
            amount,
            category,
            paidBy,
            notes,
            date,
            time,
            status,
            votes,
            rejectReasons: {},
            version: currentExpense.version + 1,
            updatedAt: new Date().toISOString(),
            updatedBy,
            participants,
          };

          set((state) => ({
            expenseVersions: [archivedVersion, ...state.expenseVersions],
            expenses: state.expenses.map((e) => (e.id === expenseId ? updatedExpense : e)),
          }));

          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              {
                type: 'expense_edit',
                payload: { expense: updatedExpense, archivedVersion },
              },
              async () => {
                const batch = writeBatch(db);
                batch.set(doc(db, 'expenseVersions', archivedVersion.id), archivedVersion);
                batch.set(doc(db, 'expenses', expenseId), updatedExpense);
                await batch.commit();
              }
            );
          }

          void get().logActivity(
            currentExpense.tripId,
            updatedBy,
            updaterName,
            `${updaterName} edited expense: ${title} to version ${updatedExpense.version}`,
            'expense_edited',
            expenseId
          );

          set({ loading: false });
        } catch (err: any) {
          set({ expenses: prevExpenses, expenseVersions: prevVersions, error: err.message, loading: false });
          throw err;
        }
      },

      voteExpense: async (
        expenseId,
        userId,
        userName,
        vote,
        rejectReason = '',
        totalMembersCount = 1
      ) => {
        const lockKey = `${expenseId}:${userId}`;
        if (pendingVoteLocks.has(lockKey)) {
          return;
        }
        pendingVoteLocks.add(lockKey);

        const prevExpenses = get().expenses;
        try {
          let currentExpense = prevExpenses.find((e) => e.id === expenseId);

          if (!currentExpense && USE_FIREBASE && db) {
            const expSnap = await getDoc(doc(db, 'expenses', expenseId));
            if (expSnap.exists()) {
              currentExpense = expSnap.data() as Expense;
            }
          }

          if (!currentExpense) {
            throw new Error('Expense not found');
          }

          if (currentExpense.status !== 'pending') {
            throw new Error('This expense has already been finalized.');
          }

          if ((currentExpense.updatedBy || currentExpense.createdBy) === userId) {
            throw new Error('As the creator/updater of this version, your approval vote is already counted automatically.');
          }

          if (currentExpense.votes && currentExpense.votes[userId] !== undefined) {
            throw new Error('You have already voted on this expense.');
          }

          if (!canUserVoteOnExpense(currentExpense, userId)) {
            throw new Error('You are excluded from this spend, so you cannot approve or reject it.');
          }

          if (USE_FIREBASE && db && useSyncQueueStore.getState().isOnline) {
            try {
              const tripSnap = await withWriteTimeout(getDoc(doc(db, 'trips', currentExpense.tripId)), 3000);
              const tripData = tripSnap.exists() ? (tripSnap.data() as Trip) : undefined;
              if (!canUserVoteOnExpense(currentExpense, userId, tripData?.memberJoinedAt)) {
                throw new Error('You joined this trip after this expense was created, so you cannot approve or reject it.');
              }
            } catch (lookupErr: any) {
              if (!isOfflineNetworkError(lookupErr)) {
                throw lookupErr;
              }
            }
          }

          const majority = getRequiredMajority(totalMembersCount);
          const buildUpdated = (base: Expense): Expense => {
            const votes = { ...(base.votes || {}), [userId]: vote };
            const rejectReasons = { ...(base.rejectReasons || {}) };
            if (vote === -1 && rejectReason) {
              rejectReasons[userId] = rejectReason;
            } else {
              delete rejectReasons[userId];
            }
            const status = determineStatus(votes, majority, totalMembersCount);
            return {
              ...base,
              votes,
              rejectReasons,
              status,
              updatedAt: new Date().toISOString(),
            };
          };

          const optimisticExpense = buildUpdated(currentExpense);
          set((state) => {
            const exists = state.expenses.some((e) => e.id === expenseId);
            return {
              expenses: exists
                ? state.expenses.map((e) => (e.id === expenseId ? optimisticExpense : e))
                : [optimisticExpense, ...state.expenses],
            };
          });

          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              {
                type: 'expense_vote',
                payload: {
                  expenseId,
                  userId,
                  vote,
                  rejectReason,
                  totalMembersCount,
                  updatedAt: optimisticExpense.updatedAt,
                },
              },
              async () => {
                const expRef = doc(db, 'expenses', expenseId);
                const committedExpense = await runTransaction(db, async (transaction) => {
                  const snap = await transaction.get(expRef);
                  if (!snap.exists()) {
                    throw new Error('Expense not found');
                  }
                  const latest = snap.data() as Expense;
                  const tripSnap = await transaction.get(doc(db, 'trips', latest.tripId));
                  const tripData = tripSnap.exists() ? (tripSnap.data() as Trip) : undefined;
                  if (latest.status !== 'pending') {
                    throw new Error('This expense has already been finalized.');
                  }
                  if ((latest.updatedBy || latest.createdBy) === userId) {
                    throw new Error('As the creator/updater of this version, your approval vote is already counted automatically.');
                  }
                  if (latest.votes && latest.votes[userId] !== undefined) {
                    throw new Error('You have already voted on this expense.');
                  }
                  if (!canUserVoteOnExpense(latest, userId, tripData?.memberJoinedAt)) {
                    throw new Error('You cannot approve or reject this expense.');
                  }
                  const next = buildUpdated(latest);
                  transaction.set(expRef, next);
                  return next;
                });

                set((state) => ({
                  expenses: state.expenses.map((e) => (e.id === expenseId ? committedExpense : e)),
                }));
              }
            );
          }

          const voteType = vote === 1 ? 'approved' : 'rejected';
          void get().logActivity(
            currentExpense.tripId,
            userId,
            userName,
            `${userName} ${voteType} expense: "${currentExpense.title}"${vote === -1 ? ` (${rejectReason})` : ''}`,
            vote === 1 ? 'expense_approved' : 'expense_rejected',
            expenseId
          );
        } catch (err: any) {
          set({ expenses: prevExpenses, error: err.message });
          throw err;
        } finally {
          pendingVoteLocks.delete(lockKey);
        }
      },

      addPersonalExpense: async (userId, tripId, title, amount, category, date, time, notes = '') => {
        const newPers: PersonalExpense = {
          id: `pers_${Date.now()}`,
          userId,
          tripId,
          title,
          amount,
          category,
          date,
          time,
          notes,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          personalExpenses: [newPers, ...state.personalExpenses],
        }));

        try {
          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              { type: 'personal_add', payload: { item: newPers } },
              async () => {
                await setDoc(doc(db, 'personalExpenses', newPers.id), newPers);
              }
            );
          }
        } catch (err: any) {
          set({ error: err.message });
          throw err;
        }
      },

      deletePersonalExpense: async (id) => {
        set((state) => ({
          personalExpenses: state.personalExpenses.filter((p) => p.id !== id),
        }));

        try {
          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              { type: 'personal_delete', payload: { id } },
              async () => {
                await deleteDoc(doc(db, 'personalExpenses', id));
              }
            );
          }
        } catch (err: any) {
          set({ error: err.message });
          throw err;
        }
      },

      logActivity: async (tripId, userId, userName, action, type, expenseId) => {
        const newLog: ActivityLog = {
          id: `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          tripId,
          userId,
          userName,
          action,
          type,
          createdAt: new Date().toISOString(),
          ...(expenseId && { expenseId }),
        };

        set((state) => ({
          activityLogs: [newLog, ...state.activityLogs],
        }));

        try {
          if (USE_FIREBASE && db) {
            await useSyncQueueStore.getState().executeOrQueue(
              { type: 'activity_log', payload: { log: newLog } },
              async () => {
                await setDoc(doc(db, 'activityLogs', newLog.id), newLog);
              }
            );
          }
        } catch (err: any) {
          console.warn('Failed to save activity log:', err);
        }
      },

      syncExpenses: (tripId) => {
        if (!tripId) return () => {};
        if (USE_FIREBASE && db) {
          const q = query(collection(db, 'expenses'), where('tripId', '==', tripId));
          const unsubscribe = onSnapshot(q, (snapshot) => {
            const list: Expense[] = [];
            snapshot.forEach((docSnap) => {
              list.push(docSnap.data() as Expense);
            });
            const mergedForTrip = mergeExpensesWithQueue(
              tripId,
              list,
              useSyncQueueStore.getState().queue
            );
            set((state) => ({
              expenses: [
                ...state.expenses.filter((e) => e.tripId !== tripId),
                ...mergedForTrip,
              ],
            }));
          }, (error) => {
            console.warn("Firestore snapshot listener error (expenses):", error);
          });
          return unsubscribe;
        }
        return () => {};
      },

      syncPersonalExpenses: (tripId, userId) => {
        if (!tripId || !userId) return () => {};
        if (USE_FIREBASE && db) {
          const q = query(
            collection(db, 'personalExpenses'), 
            where('tripId', '==', tripId),
            where('userId', '==', userId)
          );
          const unsubscribe = onSnapshot(q, (snapshot) => {
            const list: PersonalExpense[] = [];
            snapshot.forEach((docSnap) => {
              list.push(docSnap.data() as PersonalExpense);
            });
            set({ personalExpenses: list });
          }, (error) => {
            console.warn("Firestore snapshot listener error (personalExpenses):", error);
          });
          return unsubscribe;
        }
        return () => {};
      },

      syncActivityLogs: (tripId, pageSize = ACTIVITY_PAGE_SIZE) => {
        if (!tripId) return () => {};
        if (USE_FIREBASE && db) {
          let cancelled = false;
          let activeUnsub: (() => void) | null = null;

          const attachFallback = () => {
            if (cancelled) return;
            const fallbackQ = query(collection(db, 'activityLogs'), where('tripId', '==', tripId));
            activeUnsub = onSnapshot(
              fallbackQ,
              (snapshot) => {
                const list: ActivityLog[] = [];
                snapshot.forEach((docSnap) => {
                  list.push(docSnap.data() as ActivityLog);
                });
                set((state) => ({
                  activityLogs: mergeTripActivityLogs(state.activityLogs, tripId, list, false),
                  activityHasMoreByTrip: { ...state.activityHasMoreByTrip, [tripId]: false },
                }));
              },
              (error) => {
                console.warn("Firestore snapshot listener error (activityLogs):", error);
              }
            );
          };

          if (activityIndexUnavailable) {
            attachFallback();
            return () => {
              cancelled = true;
              activeUnsub?.();
            };
          }

          const indexedQ = query(
            collection(db, 'activityLogs'),
            where('tripId', '==', tripId),
            orderBy('createdAt', 'desc'),
            limit(pageSize + 1)
          );
          activeUnsub = onSnapshot(
            indexedQ,
            (snapshot) => {
              const hasMore = snapshot.docs.length > pageSize;
              const pageDocs = hasMore ? snapshot.docs.slice(0, pageSize) : snapshot.docs;
              const list = pageDocs.map((docSnap) => docSnap.data() as ActivityLog);

              const hasExistingCursor = Boolean(activityCursors[tripId]);
              if (!hasExistingCursor) {
                activityCursors[tripId] = pageDocs[pageDocs.length - 1] ?? null;
              }

              set((state) => ({
                activityLogs: mergeTripActivityLogs(state.activityLogs, tripId, list, true),
                activityHasMoreByTrip: hasExistingCursor
                  ? state.activityHasMoreByTrip
                  : { ...state.activityHasMoreByTrip, [tripId]: hasMore },
              }));
            },
            (error) => {
              if (isMissingIndexError(error)) {
                activityIndexUnavailable = true;
                activeUnsub?.();
                attachFallback();
                return;
              }
              console.warn("Firestore snapshot listener error (activityLogs):", error);
            }
          );

          return () => {
            cancelled = true;
            activeUnsub?.();
          };
        }
        return () => {};
      },

      loadMoreActivityLogs: async (tripIds, pageSize = ACTIVITY_PAGE_SIZE) => {
        const uniqueIds = Array.from(new Set(tripIds.filter(Boolean)));
        if (uniqueIds.length === 0 || !USE_FIREBASE || !db || activityIndexUnavailable) return;

        const targets = uniqueIds.filter(
          (tid) => get().activityHasMoreByTrip[tid] && Boolean(activityCursors[tid])
        );
        if (targets.length === 0) return;

        set({ loadingMoreActivities: true });
        try {
          await Promise.all(
            targets.map(async (tid) => {
              const cursor = activityCursors[tid];
              if (!cursor) return;
              try {
                const nextQ = query(
                  collection(db, 'activityLogs'),
                  where('tripId', '==', tid),
                  orderBy('createdAt', 'desc'),
                  startAfter(cursor),
                  limit(pageSize + 1)
                );
                const snap = await getDocs(nextQ);
                const hasMore = snap.docs.length > pageSize;
                const pageDocs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
                const list = pageDocs.map((docSnap) => docSnap.data() as ActivityLog);
                if (pageDocs.length > 0) {
                  activityCursors[tid] = pageDocs[pageDocs.length - 1];
                }
                set((state) => ({
                  activityLogs: mergeTripActivityLogs(state.activityLogs, tid, list, true),
                  activityHasMoreByTrip: { ...state.activityHasMoreByTrip, [tid]: hasMore },
                }));
              } catch (err: any) {
                if (isMissingIndexError(err)) {
                  activityIndexUnavailable = true;
                  const fallbackSnap = await getDocs(
                    query(collection(db, 'activityLogs'), where('tripId', '==', tid))
                  );
                  const fallbackList = fallbackSnap.docs.map((d) => d.data() as ActivityLog);
                  set((state) => ({
                    activityLogs: mergeTripActivityLogs(state.activityLogs, tid, fallbackList, false),
                    activityHasMoreByTrip: { ...state.activityHasMoreByTrip, [tid]: false },
                  }));
                } else {
                  console.warn('Failed to load more activity logs:', err);
                }
              }
            })
          );
        } finally {
          set({ loadingMoreActivities: false });
        }
      },

      clearData: () => {
        Object.keys(activityCursors).forEach((k) => delete activityCursors[k]);
        set({
          expenses: [],
          personalExpenses: [],
          expenseVersions: [],
          activityLogs: [],
          activityHasMoreByTrip: {},
          loadingMoreActivities: false,
        });
      },
    }),
    {
      name: 'tripsync-expense-store',
      partialize: (state) => ({
        expenses: state.expenses,
        personalExpenses: state.personalExpenses,
        expenseVersions: state.expenseVersions,
        activityLogs: state.activityLogs,
      }),
    }
  )
);
