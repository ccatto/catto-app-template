/**
 * Platform Admin - Users (example)
 *
 * A minimal admin user list demonstrating "View as user" impersonation. Gated to
 * platform admins. The per-row button starts impersonation (only effective when
 * ENABLE_IMPERSONATION is on); platform/super admins cannot be impersonated, so
 * they show no button.
 */
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { prisma } from '@ccatto-app/database';
import { getEnrichedSession } from '../../../../lib/auth-better';
import AdminViewAsButton from '../../../components/Impersonation/AdminViewAsButton';

export const dynamic = 'force-dynamic';

const IMPERSONATOR_ROLES = ['platform_admin', 'super_admin'];

export default async function AdminUsersPage() {
  const session = await getEnrichedSession(await headers());
  if (!session || !IMPERSONATOR_ROLES.includes(session.user.role)) {
    notFound();
  }

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true },
    orderBy: { email: 'asc' },
    take: 50,
  });

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-1 text-xl font-semibold text-theme-text">
        Platform Admin · Users
      </h1>
      <p className="mb-6 text-sm text-theme-text-muted">
        Example admin list. &ldquo;View as user&rdquo; starts an impersonation
        session (only when <code>ENABLE_IMPERSONATION</code> is on). Platform and
        super admins cannot be impersonated.
      </p>

      <ul className="divide-y divide-theme-border rounded-lg border border-theme-border">
        {users.map((u) => {
          const isAdmin = IMPERSONATOR_ROLES.includes(u.role ?? 'user');
          return (
            <li
              key={u.id}
              className="flex items-center justify-between gap-3 p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-theme-text">
                  {u.name ?? u.email}
                </p>
                <p className="truncate text-xs text-theme-text-muted">
                  {u.email} · {u.role ?? 'user'}
                </p>
              </div>
              {isAdmin ? (
                <span className="shrink-0 text-xs text-theme-text-muted">
                  admin
                </span>
              ) : (
                <AdminViewAsButton userId={u.id} userName={u.name ?? u.email} />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
