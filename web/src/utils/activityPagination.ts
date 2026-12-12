import type { ActivityLog } from '../types';

export const ACTIVITY_PAGE_SIZE = 10;

export function isMissingIndexError(err: any): boolean {
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  return code === 'failed-precondition' || msg.includes('requires an index');
}

export function mergeTripActivityLogs(
  existing: ActivityLog[],
  tripId: string,
  incoming: ActivityLog[],
  preserveOlderForTrip = true
): ActivityLog[] {
  const incomingIds = new Set(incoming.map((l) => l.id));
  const preserved = existing.filter(
    (l) => l.tripId !== tripId || (preserveOlderForTrip && !incomingIds.has(l.id))
  );
  return [...preserved, ...incoming].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
