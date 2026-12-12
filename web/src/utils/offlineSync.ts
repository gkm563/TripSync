import {
  arrayUnion,
  deleteDoc,
  doc,
  runTransaction,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type {
  ActivityLog,
  Expense,
  ExpenseVersion,
  Notification,
  PersonalExpense,
  Trip,
  TripMemberInvitation,
  User,
} from '../types';
import { canUserVoteOnExpense, determineStatus, getRequiredMajority } from './approvalEngine';

export function mergeExpensesWithQueue(
  tripId: string,
  serverList: Expense[],
  queue: PendingSyncOperation[]
): Expense[] {
  const byId = new Map<string, Expense>(serverList.map((e) => [e.id, e]));

  for (const op of queue) {
    if (op.type === 'expense_add' && op.payload.expense.tripId === tripId) {
      byId.set(op.payload.expense.id, op.payload.expense);
    } else if (op.type === 'expense_edit' && op.payload.expense.tripId === tripId) {
      byId.set(op.payload.expense.id, op.payload.expense);
    } else if (op.type === 'expense_vote') {
      const existing = byId.get(op.payload.expenseId);
      if (existing) {
        const votes = { ...(existing.votes || {}), [op.payload.userId]: op.payload.vote };
        const rejectReasons = { ...(existing.rejectReasons || {}) };
        if (op.payload.vote === -1 && op.payload.rejectReason) {
          rejectReasons[op.payload.userId] = op.payload.rejectReason;
        } else {
          delete rejectReasons[op.payload.userId];
        }
        const status = determineStatus(
          votes,
          getRequiredMajority(op.payload.totalMembersCount),
          op.payload.totalMembersCount
        );
        byId.set(existing.id, {
          ...existing,
          votes,
          rejectReasons,
          status,
          updatedAt: op.payload.updatedAt,
        });
      }
    } else if (op.type === 'expense_force_approve') {
      const existing = byId.get(op.payload.expenseId);
      if (existing) {
        byId.set(existing.id, {
          ...existing,
          status: 'approved',
          updatedAt: op.payload.updatedAt,
          updatedBy: op.payload.userId,
        });
      }
    } else if (op.type === 'expense_delete') {
      byId.delete(op.payload.expenseId);
    }
  }

  return Array.from(byId.values());
}

export type PendingSyncOperation =
  | { id: string; queuedAt: string; type: 'expense_add'; payload: { expense: Expense } }
  | {
      id: string;
      queuedAt: string;
      type: 'expense_edit';
      payload: { expense: Expense; archivedVersion: ExpenseVersion };
    }
  | {
      id: string;
      queuedAt: string;
      type: 'expense_vote';
      payload: {
        expenseId: string;
        userId: string;
        vote: 1 | -1;
        rejectReason: string;
        totalMembersCount: number;
        updatedAt: string;
      };
    }
  | {
      id: string;
      queuedAt: string;
      type: 'expense_force_approve';
      payload: { expenseId: string; userId: string; updatedAt: string };
    }
  | { id: string; queuedAt: string; type: 'expense_delete'; payload: { expenseId: string } }
  | { id: string; queuedAt: string; type: 'personal_add'; payload: { item: PersonalExpense } }
  | { id: string; queuedAt: string; type: 'personal_delete'; payload: { id: string } }
  | { id: string; queuedAt: string; type: 'activity_log'; payload: { log: ActivityLog } }
  | { id: string; queuedAt: string; type: 'trip_create'; payload: { trip: Trip } }
  | {
      id: string;
      queuedAt: string;
      type: 'trip_invite';
      payload: { invitation: TripMemberInvitation };
    }
  | {
      id: string;
      queuedAt: string;
      type: 'trip_end_vote';
      payload: { tripId: string; userId: string; agree: boolean };
    }
  | { id: string; queuedAt: string; type: 'profile_update'; payload: { uid: string; fields: Partial<User> } }
  | { id: string; queuedAt: string; type: 'notification_add'; payload: { notification: Notification } }
  | {
      id: string;
      queuedAt: string;
      type: 'notification_mark_read';
      payload: { notificationId: string };
    };

export type PendingSyncOperationInput = PendingSyncOperation extends infer U
  ? U extends { id: string; queuedAt: string }
    ? Omit<U, 'id' | 'queuedAt'>
    : never
  : never;

export function isOfflineNetworkError(err: any): boolean {
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    code === 'aborted' ||
    code.includes('network-request-failed') ||
    msg.includes('client is offline') ||
    msg.includes('could not reach cloud firestore') ||
    msg.includes('network error') ||
    msg.includes('network request failed') ||
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    msg.includes('failed to fetch') ||
    msg.includes('unavailable')
  );
}

export function withWriteTimeout<T>(promise: Promise<T>, ms = 6500): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () =>
          reject(
            Object.assign(new Error('Write timed out while waiting for network.'), {
              code: 'unavailable',
            })
          ),
        ms
      )
    ),
  ]);
}

export function coalesceQueueOperation(
  existing: PendingSyncOperation[],
  nextOp: PendingSyncOperation
): PendingSyncOperation[] {
  if (nextOp.type === 'profile_update') {
    return [
      ...existing.filter((op) => !(op.type === 'profile_update' && op.payload.uid === nextOp.payload.uid)),
      nextOp,
    ];
  }
  if (nextOp.type === 'notification_mark_read') {
    const already = existing.some(
      (op) => op.type === 'notification_mark_read' && op.payload.notificationId === nextOp.payload.notificationId
    );
    return already ? existing : [...existing, nextOp];
  }
  if (nextOp.type === 'expense_delete') {
    const wasCreatedOffline = existing.some(
      (op) => op.type === 'expense_add' && op.payload.expense.id === nextOp.payload.expenseId
    );
    if (wasCreatedOffline) {
      return existing.filter(
        (op) =>
          !(
            (op.type === 'expense_add' && op.payload.expense.id === nextOp.payload.expenseId) ||
            (op.type === 'expense_edit' && op.payload.expense.id === nextOp.payload.expenseId) ||
            (op.type === 'expense_vote' && op.payload.expenseId === nextOp.payload.expenseId)
          )
      );
    }
  }
  if (nextOp.type === 'personal_delete') {
    const wasCreatedOffline = existing.some(
      (op) => op.type === 'personal_add' && op.payload.item.id === nextOp.payload.id
    );
    if (wasCreatedOffline) {
      return existing.filter(
        (op) => !(op.type === 'personal_add' && op.payload.item.id === nextOp.payload.id)
      );
    }
  }
  return [...existing, nextOp];
}

export async function replaySyncOperation(db: any, op: PendingSyncOperation): Promise<void> {
  switch (op.type) {
    case 'expense_add':
      await setDoc(doc(db, 'expenses', op.payload.expense.id), op.payload.expense);
      return;

    case 'expense_edit': {
      const batch = writeBatch(db);
      batch.set(doc(db, 'expenseVersions', op.payload.archivedVersion.id), op.payload.archivedVersion);
      batch.set(doc(db, 'expenses', op.payload.expense.id), op.payload.expense);
      await batch.commit();
      return;
    }

    case 'expense_vote': {
      const { expenseId, userId, vote, rejectReason, totalMembersCount, updatedAt } = op.payload;
      const expRef = doc(db, 'expenses', expenseId);
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(expRef);
        if (!snap.exists()) return;
        const latest = snap.data() as Expense;
        const tripSnap = await transaction.get(doc(db, 'trips', latest.tripId));
        const tripData = tripSnap.exists() ? (tripSnap.data() as Trip) : undefined;
        if (latest.status !== 'pending') return;
        if ((latest.updatedBy || latest.createdBy) === userId) return;
        if (latest.votes && latest.votes[userId] !== undefined) return;
        if (!canUserVoteOnExpense(latest, userId, tripData?.memberJoinedAt)) return;

        const votes = { ...(latest.votes || {}), [userId]: vote };
        const rejectReasons = { ...(latest.rejectReasons || {}) };
        if (vote === -1 && rejectReason) {
          rejectReasons[userId] = rejectReason;
        } else {
          delete rejectReasons[userId];
        }
        const status = determineStatus(votes, getRequiredMajority(totalMembersCount), totalMembersCount);
        transaction.set(expRef, {
          ...latest,
          votes,
          rejectReasons,
          status,
          updatedAt,
        });
      });
      return;
    }

    case 'expense_force_approve': {
      const { expenseId, userId, updatedAt } = op.payload;
      const expRef = doc(db, 'expenses', expenseId);
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(expRef);
        if (!snap.exists()) return;
        const latest = snap.data() as Expense;
        const tripSnap = await transaction.get(doc(db, 'trips', latest.tripId));
        const tripData = tripSnap.exists() ? (tripSnap.data() as Trip) : undefined;
        if (!canUserVoteOnExpense(latest, userId, tripData?.memberJoinedAt)) return;
        transaction.set(expRef, {
          ...latest,
          status: 'approved',
          updatedAt,
          updatedBy: userId,
        });
      });
      return;
    }

    case 'expense_delete':
      await deleteDoc(doc(db, 'expenses', op.payload.expenseId));
      return;

    case 'personal_add':
      await setDoc(doc(db, 'personalExpenses', op.payload.item.id), op.payload.item);
      return;

    case 'personal_delete':
      await deleteDoc(doc(db, 'personalExpenses', op.payload.id));
      return;

    case 'activity_log':
      await setDoc(doc(db, 'activityLogs', op.payload.log.id), op.payload.log);
      return;

    case 'trip_create':
      await setDoc(doc(db, 'trips', op.payload.trip.id), op.payload.trip);
      return;

    case 'trip_invite':
      await setDoc(doc(db, 'tripMembers', op.payload.invitation.id), op.payload.invitation);
      return;

    case 'trip_end_vote': {
      const { tripId, userId, agree } = op.payload;
      const tripRef = doc(db, 'trips', tripId);
      await runTransaction(db, async (transaction) => {
        const tripSnap = await transaction.get(tripRef);
        if (!tripSnap.exists()) return;
        const tripData = tripSnap.data() as Trip;
        const currentRequests = tripData.endRequests || [];
        if (agree) {
          if (currentRequests.includes(userId)) return;
          const updatedRequests = [...currentRequests, userId];
          const shouldComplete = updatedRequests.length === tripData.members.length;
          transaction.update(tripRef, {
            endRequests: arrayUnion(userId),
            status: shouldComplete ? 'completed' : 'active',
          });
        } else {
          const endRequests = currentRequests.filter((id) => id !== userId);
          transaction.update(tripRef, {
            endRequests,
            status: 'active',
          });
        }
      });
      return;
    }

    case 'profile_update':
      await setDoc(doc(db, 'users', op.payload.uid), op.payload.fields, { merge: true });
      return;

    case 'notification_add':
      await setDoc(doc(db, 'notifications', op.payload.notification.id), op.payload.notification);
      return;

    case 'notification_mark_read':
      await updateDoc(doc(db, 'notifications', op.payload.notificationId), { status: 'read' });
      return;
  }
}
