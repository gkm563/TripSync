import type { ActivityLog, Expense, Trip, User } from '../types';

export interface PastTripCompanion {
  user: User;
  sharedTripsCount: number;
  lastTripName: string;
}

export function getPastTripCompanions(
  trips: Trip[],
  currentTrip: Trip | undefined | null,
  currentUserId: string | undefined,
  usersList: User[]
): PastTripCompanion[] {
  if (!currentUserId) return [];
  const currentMembers = new Set(currentTrip?.members || []);
  const companionMap = new Map<string, { count: number; lastTripName: string }>();

  trips.forEach((t) => {
    if (!t.members.includes(currentUserId)) return;
    t.members.forEach((uid) => {
      if (uid === currentUserId || currentMembers.has(uid)) return;
      const existing = companionMap.get(uid);
      if (existing) {
        existing.count += 1;
      } else {
        companionMap.set(uid, { count: 1, lastTripName: t.name });
      }
    });
  });

  const userById = new Map(usersList.map((u) => [u.uid, u]));
  const companions: PastTripCompanion[] = [];
  companionMap.forEach((meta, uid) => {
    const matched = userById.get(uid);
    if (matched && matched.email) {
      companions.push({
        user: matched,
        sharedTripsCount: meta.count,
        lastTripName: meta.lastTripName,
      });
    }
  });

  companions.sort((a, b) =>
    b.sharedTripsCount !== a.sharedTripsCount
      ? b.sharedTripsCount - a.sharedTripsCount
      : a.user.name.localeCompare(b.user.name)
  );
  return companions;
}

export function toTimestampMs(value: any): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value === 'string') {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value === 'object') {
    if (typeof value.toMillis === 'function') {
      const ms = value.toMillis();
      return Number.isFinite(ms) ? ms : null;
    }
    if (typeof value.seconds === 'number') {
      return value.seconds * 1000;
    }
  }
  return null;
}

export function getMemberJoinedAtMs(
  trip: Pick<Trip, 'memberJoinedAt'> | undefined | null,
  userId?: string
): number | null {
  if (!trip?.memberJoinedAt || !userId) return null;
  return toTimestampMs(trip.memberJoinedAt[userId]);
}

export function canMemberViewItem(
  trip: Pick<Trip, 'memberJoinedAt'> | undefined | null,
  userId: string | undefined,
  itemTimestamp: any
): boolean {
  const joinedAtMs = getMemberJoinedAtMs(trip, userId);
  if (joinedAtMs === null) return true;
  const itemMs = toTimestampMs(itemTimestamp);
  if (itemMs === null) return false;
  return itemMs >= joinedAtMs;
}

export function getMembersPresentAt(
  members: string[],
  memberJoinedAt: Record<string, string> | undefined,
  itemTimestamp: any
): string[] {
  if (!memberJoinedAt) return members;
  const itemMs = toTimestampMs(itemTimestamp);
  if (itemMs === null) return members;
  return members.filter((uid) => {
    const joinedMs = toTimestampMs(memberJoinedAt[uid]);
    return joinedMs === null || joinedMs <= itemMs;
  });
}

export function filterVisibleExpenses(
  expenses: Expense[],
  trip: Pick<Trip, 'id' | 'memberJoinedAt'> | undefined | null,
  userId?: string
): Expense[] {
  if (!trip) return [];
  return expenses.filter(
    (e) => e.tripId === trip.id && canMemberViewItem(trip, userId, e.createdAt || e.updatedAt)
  );
}

export function filterVisibleActivityLogs(
  logs: ActivityLog[],
  trip: Pick<Trip, 'id' | 'memberJoinedAt'> | undefined | null,
  userId?: string
): ActivityLog[] {
  if (!trip) return [];
  return logs.filter(
    (l) => l.tripId === trip.id && canMemberViewItem(trip, userId, l.createdAt)
  );
}
