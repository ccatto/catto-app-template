/**
 * useViewportSegments - Detect dual-screen / foldable viewport segments
 *
 * On foldable and dual-screen devices (new foldable iPhone, Surface Duo, Galaxy
 * Fold, etc.) the browser reports the viewport as split into segments by the
 * hinge/fold. This hook tells a component whether the viewport is currently
 * spanning the fold and in which direction, so it can branch its layout (e.g.
 * render a two-pane master/detail view).
 *
 * Detection is progressive enhancement and SSR-safe:
 * - Server / no support  -> single segment, not spanning (the correct fallback).
 * - Uses the `horizontal-/vertical-viewport-segments` media queries via
 *   `matchMedia` as the primary signal (broad support), and the Viewport
 *   Segments API (`visualViewport.segments`) for the exact count when present.
 *
 * Prefer the CSS-first approach for layout (the `fold:` variant / `SplitLayoutCatto`
 * in this template). Reach for this hook only when layout decisions need to live in
 * JS (conditional rendering, data fetching per pane, etc.).
 *
 * Usage:
 *   const { isSpanning, orientation } = useViewportSegments();
 */
import { useEffect, useState } from 'react';

export type ViewportFoldOrientation = 'horizontal' | 'vertical' | 'none';

export interface ViewportSegmentsState {
  /** True when the viewport spans two or more segments (device is unfolded/spanned). */
  isSpanning: boolean;
  /** Which way the fold splits the viewport, or 'none' when single-segment. */
  orientation: ViewportFoldOrientation;
  /** Number of viewport segments (1 on normal screens). */
  segmentCount: number;
}

const SINGLE_SEGMENT: ViewportSegmentsState = {
  isSpanning: false,
  orientation: 'none',
  segmentCount: 1,
};

function readSegments(): ViewportSegmentsState {
  // SSR / non-browser: always report the single-segment fallback.
  if (typeof window === 'undefined') return SINGLE_SEGMENT;

  const horizontal = window.matchMedia?.(
    '(horizontal-viewport-segments: 2)',
  ).matches;
  const vertical = window.matchMedia?.(
    '(vertical-viewport-segments: 2)',
  ).matches;

  // Exact count from the Viewport Segments API when the engine exposes it.
  const segments = (
    window.visualViewport as (VisualViewport & { segments?: DOMRect[] }) | null
  )?.segments;
  const segmentCount = segments?.length ?? (horizontal || vertical ? 2 : 1);

  if (horizontal) return { isSpanning: true, orientation: 'horizontal', segmentCount };
  if (vertical) return { isSpanning: true, orientation: 'vertical', segmentCount };
  return { ...SINGLE_SEGMENT, segmentCount };
}

export function useViewportSegments(): ViewportSegmentsState {
  // Start from the SSR-safe fallback so server and first client render match.
  const [state, setState] = useState<ViewportSegmentsState>(SINGLE_SEGMENT);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const update = () => setState(readSegments());
    update();

    // Both media queries + viewport resize cover the ways a fold state changes
    // (device unfold, window span across the hinge, orientation change).
    const horizontalMq = window.matchMedia('(horizontal-viewport-segments: 2)');
    const verticalMq = window.matchMedia('(vertical-viewport-segments: 2)');
    horizontalMq.addEventListener('change', update);
    verticalMq.addEventListener('change', update);
    window.visualViewport?.addEventListener('resize', update);

    return () => {
      horizontalMq.removeEventListener('change', update);
      verticalMq.removeEventListener('change', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  return state;
}

export default useViewportSegments;
