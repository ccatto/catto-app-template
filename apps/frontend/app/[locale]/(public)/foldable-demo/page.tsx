'use client';

/**
 * Foldable layout demo — a self-contained reference for dual-screen / foldable
 * devices (new foldable iPhone, Surface Duo, Galaxy Fold).
 *
 * It wires `SplitLayoutCatto` (pure-CSS fold-aware layout) together with the
 * `useViewportSegments` hook (JS fold detection) so you can see the behavior in a
 * Surface Duo profile in Chrome DevTools or on a real device. Forks can copy this
 * pattern into real screens or delete the route.
 */
import { CardCatto } from '@ccatto/ui';
import { useViewportSegments } from '@lib/hooks/useViewportSegments';
import SplitLayoutCatto from '@atomic-design/templates/SplitLayoutCatto';
import { useTranslations } from 'next-intl';

export default function FoldableDemoPage() {
  const t = useTranslations('foldableDemo');
  const { isSpanning, orientation, segmentCount } = useViewportSegments();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 safe-x">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50">
        {t('title')}
      </h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">{t('description')}</p>

      <p
        className="mt-4 rounded-lg bg-catto-surface-muted px-4 py-3 text-sm text-catto-surface-muted-foreground"
        role="status"
      >
        {isSpanning
          ? t('statusSpanning', { orientation, count: segmentCount })
          : t('statusSingle')}
      </p>

      <SplitLayoutCatto
        className="mt-6 gap-6"
        primary={
          <CardCatto width="full" bodyPadding="lg">
            <h2 className="mb-3 text-xl font-semibold text-gray-900 dark:text-gray-50">
              {t('listTitle')}
            </h2>
            <ul className="flex flex-col gap-2 text-gray-700 dark:text-gray-300">
              {[1, 2, 3, 4, 5].map((n) => (
                <li
                  key={n}
                  className="rounded-md border border-catto-card-border px-3 py-2"
                >
                  Item {n}
                </li>
              ))}
            </ul>
          </CardCatto>
        }
        secondary={
          <CardCatto width="full" bodyPadding="lg">
            <h2 className="mb-3 text-xl font-semibold text-gray-900 dark:text-gray-50">
              {t('detailTitle')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">{t('detailBody')}</p>
          </CardCatto>
        }
      />
    </div>
  );
}
