// app/[locale]/error.tsx
// Runtime error boundary for the locale subtree. MUST be a client component.
// The layout (and global CSS) is still intact here, so we render the branded
// ErrorPageCatto. Never render error.message / stack in production.
'use client';

import { useTranslations } from 'next-intl';
import ErrorPageCatto from '@atomic-design/templates/ErrorPageCatto';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations('errors');

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <ErrorPageCatto
        iconType="server"
        title={t('somethingWrong')}
        description={t('tryAgainBody')}
        actionHref="/"
        actionLabel={t('goHome')}
      />
      <button
        type="button"
        onClick={() => reset()}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
      >
        {t('tryAgain')}
      </button>
    </div>
  );
}
