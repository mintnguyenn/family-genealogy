import type { CustomEventRecord } from '@/utils/eventHelpers'

/** Only the creator of an event or an admin may change it. */
export function canEditCustomEvent(
  event: Pick<CustomEventRecord, 'created_by'>,
  userId: string | null | undefined,
  isAdmin: boolean
): boolean {
  if (isAdmin) return true
  return Boolean(userId) && event.created_by === userId
}
