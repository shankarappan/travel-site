import type { MapHook } from '@travel/api-contracts';
import { Map, MapPin } from 'lucide-react';

/**
 * Lightweight map orientation. The interactive map can lazy-mount here later.
 */
export function MapHookPanel({ map }: { map: MapHook }) {
  return (
    <section
      aria-label={`Map orientation for ${map.label}`}
      className="relative isolate min-h-[20rem] overflow-hidden rounded-[1.1rem] bg-[#dce5df] p-6 sm:p-8"
    >
      <Map
        aria-hidden
        className="absolute -bottom-8 -right-8 -z-10 h-72 w-72 text-[var(--travel-color-fern)]/10"
        strokeWidth={0.8}
      />
      <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--travel-color-fern)] text-white">
        <MapPin aria-hidden size={19} />
      </span>
      <p className="eyebrow mt-12 text-[var(--travel-color-fern)]">Find your bearings</p>
      <h2 className="mt-3 max-w-lg font-[family-name:var(--travel-font-display)] text-4xl font-semibold tracking-[-0.03em] text-[var(--travel-color-ink)]">
        {map.label}
      </h2>
      <p className="mt-3 max-w-md text-sm leading-6 text-[var(--travel-color-ink-soft)]">
        Use this as your starting point, then shape the route around the places and pace that suit
        you.
      </p>
      <button
        type="button"
        className="mt-8 inline-flex min-h-11 items-center gap-2 border-b border-[var(--travel-color-ink)] text-sm font-bold"
      >
        View map <MapPin aria-hidden size={16} />
      </button>
    </section>
  );
}
