/**
 * ImpersonationBannerClient
 *
 * Client wrapper around @ccatto/ui's ImpersonationBannerCatto that wires Exit to
 * `stopImpersonating`. The locale layout decides whether to render it (server-side
 * via getImpersonationContext) and passes the target user's display name.
 */
'use client';

import { ImpersonationBannerCatto } from '@ccatto/ui';
import { impersonation } from '../../../lib/impersonation-actions';

export default function ImpersonationBannerClient({
  userName,
}: {
  userName: string;
}) {
  return (
    <ImpersonationBannerCatto
      userName={userName}
      // Offset clears the fixed app header; tune to your HeaderCatto height.
      offset={64}
      onExit={() => {
        void impersonation.stopImpersonating();
      }}
    />
  );
}
