// lib/utils.ts

import { RequestStatus } from '@prisma/client';

/**
 * OVERDUE LOGIC: Check if a request is overdue
 */
export function isRequestOverdue(
  scheduledDate: Date | null,
  status: RequestStatus
): boolean {
  if (!scheduledDate || status === RequestStatus.REPAIRED) {
    return false;
  }
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const scheduled = new Date(scheduledDate);
  scheduled.setHours(0, 0, 0, 0);
  
  return scheduled < today;
}
