'use client';

/**
 * SplitLayoutCatto - Fold-aware two-pane layout primitive
 *
 * Renders a single column on normal screens and splits into two panes on
 * dual-screen / foldable devices (new foldable iPhone, Surface Duo, Galaxy Fold),
 * with the gap landing on the hinge so no content sits under the fold.
 *
 * The fold behavior is pure CSS (the `.catto-split` class in app/ui/global.css),
 * so it works even without JavaScript and degrades gracefully to one column where
 * viewport segments aren't supported. For JS-driven branching, use the
 * `useViewportSegments` hook instead.
 *
 * This is a local template primitive. If a second app ends up needing the exact
 * same layout, promote it to `@ccatto/ui` (tracked in docs/BACKLOG.md).
 *
 * Usage:
 *   <SplitLayoutCatto
 *     primary={<ReviewList />}
 *     secondary={<ReviewDetail />}
 *   />
 */
import { ReactNode } from 'react';
import cn from 'clsx';

type Props = {
  /** Main pane. On a horizontal fold this sits on the left segment. */
  primary: ReactNode;
  /** Secondary pane. On a horizontal fold this sits on the right segment. */
  secondary: ReactNode;
  /** Swap which pane maps to which segment. Default: false. */
  reverse?: boolean;
  /** Extra classes for the wrapper (e.g. gap-6, padding). */
  className?: string;
  /** Extra classes applied to each pane wrapper. */
  paneClassName?: string;
};

export default function SplitLayoutCatto({
  primary,
  secondary,
  reverse = false,
  className,
  paneClassName,
}: Props) {
  return (
    <div className={cn('catto-split', className)}>
      <section className={cn(paneClassName, reverse && 'catto-split-order-2')}>
        {primary}
      </section>
      <section className={cn(paneClassName, reverse && 'catto-split-order-1')}>
        {secondary}
      </section>
    </div>
  );
}
