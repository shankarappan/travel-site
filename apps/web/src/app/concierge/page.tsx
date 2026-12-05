import type { Metadata } from 'next';
import { ConciergeChat } from '../../components/concierge/concierge-chat';

export const metadata: Metadata = {
  title: 'Travel concierge',
  description: 'Shape a New Zealand journey around your people, pace and priorities.',
};

export default function ConciergePage() {
  return (
    <div className="bg-[var(--travel-color-ink)] text-white">
      <div className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-20">
        <p className="eyebrow text-[var(--travel-color-tussock)]">Your journey, in conversation</p>
        <h1 className="editorial-title mt-4 max-w-4xl text-5xl sm:text-7xl">
          A personal New Zealand travel concierge.
        </h1>
        <p className="mt-6 mb-10 max-w-2xl text-base leading-7 text-white/65">
          Start with a dream, a date or a practical question. Your concierge will help turn it into
          a thoughtful trip you can keep refining.
        </p>
        <ConciergeChat />
      </div>
    </div>
  );
}
