/**
 * AdminViewAsButton
 *
 * Client wrapper around @ccatto/ui's ViewAsUserButtonCatto that starts
 * impersonation on confirm. Drop it into an admin user list row.
 */
'use client';

import { ViewAsUserButtonCatto } from '@ccatto/ui';
import { impersonation } from '../../../lib/impersonation-actions';

export default function AdminViewAsButton({
  userId,
  userName,
}: {
  userId: string;
  userName: string;
}) {
  return (
    <ViewAsUserButtonCatto
      userName={userName}
      requireReason
      onConfirm={(reason) => {
        void impersonation.impersonateUser({ userId, reason });
      }}
    />
  );
}
