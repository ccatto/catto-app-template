// app/[locale]/[...rest]/page.tsx
// Lowest-priority catch-all: any path not matched by a real route or a more
// specific catch-all lands here and triggers the branded not-found.tsx.
// Next.js only renders [locale]/not-found.tsx when notFound() is called — this
// is what calls it for genuinely unmatched URLs.
import { notFound } from 'next/navigation';

export default function CatchAllNotFound() {
  notFound();
}
