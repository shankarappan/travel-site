import type { Metadata } from 'next';
import { Suspense } from 'react';
import { StaySearchPanel } from '../../components/stays/stay-search-panel';

export const metadata: Metadata = {
  title: 'Search stays',
  description: 'Find thoughtful places to stay across New Zealand.',
};

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-20">
      <p className="eyebrow text-[var(--travel-color-fern)]">Places to stay</p>
      <h1 className="editorial-title mt-4 max-w-3xl text-6xl sm:text-7xl">
        Find somewhere worth waking up.
      </h1>
      <p className="mt-6 mb-10 max-w-2xl text-base leading-7 text-[var(--travel-color-ink-soft)]">
        Thoughtful bases for New Zealand journeys, with clear totals and cancellation details before
        you choose.
      </p>
      <Suspense fallback={<p>Loading search…</p>}>
        <StaySearchPanel />
      </Suspense>
    </div>
  );
}
