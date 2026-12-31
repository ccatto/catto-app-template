/**
 * Impersonation client actions
 *
 * Wraps the Better Auth admin client (impersonateUser / stopImpersonating) with
 * cache-clear + full reload + expired-session recovery, via
 * `createImpersonationActions` from @ccatto/react-auth. Only works when the
 * server has ENABLE_IMPERSONATION on (the admin plugin registered).
 */
'use client';

import { createImpersonationActions } from '@ccatto/react-auth';
import { authClient } from './auth-client-better';

export const impersonation = createImpersonationActions({ authClient });
