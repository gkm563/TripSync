import { canMemberViewItem, getMembersPresentAt } from './membershipWindow';

/**
 * Returns the majority threshold required for approval.
 * Majority formula: floor(totalMembers / 2) + 1
 */
export function getRequiredMajority(membersCount: number): number {
  if (membersCount <= 0) return 1;
  return Math.floor(membersCount / 2) + 1;
}

/**
 * Calculates the net score of the votes map.
 * Approve (+1), Reject (-1)
 */
export function calculateNetScore(votes: Record<string, number>): number {
  return Object.values(votes).reduce((sum, val) => sum + val, 0);
}

/**
 * Determines the status of an expense from its votes map.
 * - Rejected immediately when ANY eligible voter votes -1 (blocks remaining approvals until creator fixes & resubmits).
 * - Approved when approveCount >= requiredMajority with zero rejections.
 */
export function determineStatus(
  votes: Record<string, number>,
  requiredMajority: number,
  _totalVoters?: number
): 'approved' | 'rejected' | 'pending' {
  const approveCount = Object.values(votes).filter((v) => v === 1).length;
  const rejectCount = Object.values(votes).filter((v) => v === -1).length;

  if (rejectCount > 0) return 'rejected';
  if (approveCount >= requiredMajority) return 'approved';
  return 'pending';
}

/**
 * Returns the UIDs of trip members eligible to vote on an expense.
 * Strictly only members involved in the spend (`participants`) can vote.
 * Payers or creators who are not in `participants` cannot vote.
 */
export function getEligibleVoters(
  tripMembers: string[],
  participants?: string[],
  _paidBy?: Record<string, number>,
  _createdBy?: string,
  _updatedBy?: string,
  memberJoinedAt?: Record<string, string>,
  expenseCreatedAt?: any
): string[] {
  if (!Array.isArray(tripMembers) || tripMembers.length === 0) return [];
  const scopedMembers = getMembersPresentAt(tripMembers, memberJoinedAt, expenseCreatedAt);
  if (scopedMembers.length === 0) return [];

  if (!Array.isArray(participants) || participants.length === 0) {
    return scopedMembers;
  }

  return scopedMembers.filter((uid) => participants.includes(uid));
}

/**
 * Checks whether a specific user is eligible to vote (approve/reject/resolve) on an expense.
 * Strictly only involved split participants (present when the spend was created) can vote.
 */
export function canUserVoteOnExpense(
  expense: {
    participants?: string[];
    paidBy?: Record<string, number>;
    createdBy?: string;
    updatedBy?: string;
    createdAt?: any;
    updatedAt?: any;
  },
  userId: string,
  memberJoinedAt?: Record<string, string>
): boolean {
  if (!userId) return false;
  if (memberJoinedAt && !canMemberViewItem({ memberJoinedAt }, userId, expense.createdAt || expense.updatedAt)) {
    return false;
  }
  if (!Array.isArray(expense.participants) || expense.participants.length === 0) {
    return true;
  }
  return expense.participants.includes(userId);
}

/**
 * Checks whether a specific user shares the cost of an expense.
 */
export function isUserSplittingExpense(
  userId: string,
  tripMembers: string[],
  participants?: string[]
): boolean {
  if (!participants || participants.length === 0) {
    return tripMembers.includes(userId);
  }
  return participants.includes(userId);
}
