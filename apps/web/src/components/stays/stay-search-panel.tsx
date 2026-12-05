'use client';

import { Button, EmptyState, ErrorState, Skeleton } from '@travel/ui';
import {
  CalendarDays,
  Check,
  ChevronDown,
  Heart,
  List,
  Map,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

type Offer = {
  offerId: string;
  propertyName: string;
  destination: string;
  roomName: string;
  total: { amountMinor: number; currency: string };
  taxesAndFees: { amountMinor: number; currency: string };
  cancellationSummary: string;
  expiresAt: string;
  checkIn: string;
  checkOut: string;
  nights: number;
};

const propertyImages: Record<string, string> = {
  'Lakeview Lodge':
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=84',
  'Fern Retreat':
    'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=84',
  'Harbour House':
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=84',
  'Fiord Cabin':
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=84',
};

function money(amountMinor: number, currency: string) {
  return new Intl.NumberFormat('en-NZ', { style: 'currency', currency }).format(amountMinor / 100);
}

export function StaySearchPanel() {
  const router = useRouter();
  const params = useSearchParams();
  const [destination, setDestination] = useState(params.get('destination') ?? 'Queenstown');
  const [checkIn, setCheckIn] = useState(params.get('checkIn') ?? '2026-12-01');
  const [checkOut, setCheckOut] = useState(params.get('checkOut') ?? '2026-12-03');
  const [adults, setAdults] = useState(params.get('adults') ?? '2');
  const [sort, setSort] = useState<'price' | 'name'>('price');
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [view, setView] = useState<'list' | 'map'>('list');

  async function runSearch(next = { destination, checkIn, checkOut, adults }) {
    setLoading(true);
    setError(null);
    const query = new URLSearchParams({
      destination: next.destination,
      checkIn: next.checkIn,
      checkOut: next.checkOut,
      adults: next.adults,
      children: '0',
      currency: 'NZD',
    });
    router.replace(`/search?${query.toString()}`);
    try {
      const response = await fetch(`/api/stays/search?${query.toString()}`);
      const data = (await response.json()) as {
        offers?: Offer[];
        partialError?: string | null;
        error?: string;
      };
      if (!response.ok && !data.offers) {
        setError(data.error ?? data.partialError ?? 'Search failed');
        setOffers([]);
        return;
      }
      setOffers(data.offers ?? []);
      if (data.partialError)
        setError('Some stays could not be loaded. The available results are shown below.');
    } catch {
      setError('We could not reach stay search. Please try again.');
      setOffers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void runSearch({
      destination: params.get('destination') ?? 'Queenstown',
      checkIn: params.get('checkIn') ?? '2026-12-01',
      checkOut: params.get('checkOut') ?? '2026-12-03',
      adults: params.get('adults') ?? '2',
    });
  }, []);
  function submit(event: FormEvent) {
    event.preventDefault();
    void runSearch();
    setFiltersOpen(false);
  }
  const sorted = [...offers].sort((a, b) =>
    sort === 'price'
      ? a.total.amountMinor - b.total.amountMinor
      : a.propertyName.localeCompare(b.propertyName),
  );

  const searchFields = (
    <>
      <label className="search-field">
        <MapPin aria-hidden size={18} />
        <span>
          <span className="search-label">Destination</span>
          <input value={destination} onChange={(event) => setDestination(event.target.value)} />
        </span>
      </label>
      <label className="search-field">
        <CalendarDays aria-hidden size={18} />
        <span>
          <span className="search-label">Check-in</span>
          <input type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} />
        </span>
      </label>
      <label className="search-field">
        <CalendarDays aria-hidden size={18} />
        <span>
          <span className="search-label">Check-out</span>
          <input
            type="date"
            value={checkOut}
            onChange={(event) => setCheckOut(event.target.value)}
          />
        </span>
      </label>
      <label className="search-field">
        <Users aria-hidden size={18} />
        <span>
          <span className="search-label">Travellers</span>
          <select value={adults} onChange={(event) => setAdults(event.target.value)}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'adult' : 'adults'}
              </option>
            ))}
          </select>
        </span>
      </label>
    </>
  );

  return (
    <div>
      <form
        onSubmit={submit}
        className="hidden min-h-24 items-stretch rounded-[1.1rem] bg-white p-2 shadow-[var(--travel-elevation-2)] lg:flex"
      >
        {searchFields}
        <Button type="submit" className="m-1 shrink-0 rounded-2xl px-7" disabled={loading}>
          <Search aria-hidden size={18} />
          {loading ? 'Searching…' : 'Search'}
        </Button>
      </form>
      <button
        type="button"
        onClick={() => setFiltersOpen(true)}
        className="flex w-full items-center justify-between rounded-2xl bg-white p-4 text-left shadow-[var(--travel-elevation-1)] lg:hidden"
      >
        <span>
          <span className="block text-sm font-bold">{destination}</span>
          <span className="mt-1 block text-xs text-[var(--travel-color-ink-soft)]">
            {checkIn} — {checkOut} · {adults} travellers
          </span>
        </span>
        <SlidersHorizontal aria-hidden size={20} />
      </button>
      {filtersOpen ? (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-[var(--travel-color-surface)] px-5 py-5 lg:hidden">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--travel-font-display)] text-4xl font-semibold">
              Search stays
            </h2>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="grid h-11 w-11 place-items-center rounded-full border border-black/15"
              aria-label="Close filters"
            >
              <X aria-hidden size={20} />
            </button>
          </div>
          <form onSubmit={submit} className="mt-8 rounded-2xl bg-white p-5 shadow-sm">
            {searchFields}
            <Button type="submit" className="mt-6 w-full" disabled={loading}>
              <Search aria-hidden size={18} />
              Show stays
            </Button>
          </form>
        </div>
      ) : null}

      <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
        <div>
          <p className="font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
            {loading
              ? 'Finding the right places…'
              : `${sorted.length} ${sorted.length === 1 ? 'stay' : 'stays'} in ${destination}`}
          </p>
          <p className="mt-1 text-xs text-[var(--travel-color-ink-soft)]">
            Clear totals and cancellation conditions, shown before you continue.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="relative">
            <span className="sr-only">Sort results</span>
            <select
              className="min-h-11 appearance-none rounded-xl border border-black/15 bg-transparent py-2 pl-4 pr-9 text-sm font-semibold"
              value={sort}
              onChange={(event) => setSort(event.target.value as 'price' | 'name')}
            >
              <option value="price">Lowest price</option>
              <option value="name">Property name</option>
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-3 top-3.5"
              size={15}
            />
          </label>
          <div className="flex rounded-xl border border-black/15 p-1">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`grid h-9 w-9 place-items-center rounded-lg ${view === 'list' ? 'bg-[var(--travel-color-ink)] text-white' : ''}`}
              aria-label="List view"
            >
              <List aria-hidden size={17} />
            </button>
            <button
              type="button"
              onClick={() => setView('map')}
              className={`grid h-9 w-9 place-items-center rounded-lg ${view === 'map' ? 'bg-[var(--travel-color-ink)] text-white' : ''}`}
              aria-label="Map view"
            >
              <Map aria-hidden size={17} />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-5">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : null}
      {error ? (
        <div className="mt-6">
          <ErrorState message={error} onRetry={() => void runSearch()} />
        </div>
      ) : null}
      {!loading && !error && sorted.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No stays found" description="Try another destination or date range." />
        </div>
      ) : null}

      {view === 'map' ? (
        <div className="mt-8 grid min-h-[32rem] place-items-center rounded-[1.1rem] bg-[#dce5df] text-center">
          <div className="max-w-sm px-6">
            <MapPin aria-hidden className="mx-auto text-[var(--travel-color-fern)]" size={30} />
            <h2 className="mt-5 font-[family-name:var(--travel-font-display)] text-4xl font-semibold">
              Map your possibilities
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--travel-color-ink-soft)]">
              Map exploration is ready for a verified map service. Your search stays preserved while
              you switch views.
            </p>
          </div>
        </div>
      ) : (
        <ul className="mt-7 space-y-8">
          {sorted.map((offer) => {
            const expired = Date.parse(offer.expiresAt) < Date.now();
            const isSaved = saved.includes(offer.offerId);
            return (
              <li key={offer.offerId}>
                <article className="grid overflow-hidden rounded-[1.1rem] bg-white shadow-[var(--travel-elevation-1)] md:grid-cols-[.9fr_1.1fr] lg:grid-cols-[.75fr_1.25fr]">
                  <div className="relative min-h-[18rem]">
                    <Image
                      src={propertyImages[offer.propertyName] ?? propertyImages['Lakeview Lodge']!}
                      alt={`${offer.propertyName} accommodation`}
                      fill
                      sizes="(max-width: 768px) 100vw, 40vw"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setSaved((current) =>
                          isSaved
                            ? current.filter((id) => id !== offer.offerId)
                            : [...current, offer.offerId],
                        )
                      }
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved
                          ? `Remove ${offer.propertyName} from saved stays`
                          : `Save ${offer.propertyName}`
                      }
                      className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/92 shadow-sm"
                    >
                      <Heart aria-hidden size={19} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="flex flex-col p-6 sm:p-8">
                    <p className="eyebrow text-[var(--travel-color-fern)]">{offer.destination}</p>
                    <h2 className="mt-2 font-[family-name:var(--travel-font-display)] text-4xl font-semibold tracking-[-0.03em]">
                      {offer.propertyName}
                    </h2>
                    <p className="mt-2 text-sm text-[var(--travel-color-ink-soft)]">
                      {offer.roomName} · {offer.nights} nights
                    </p>
                    <div className="mt-6 flex items-start gap-2 text-sm text-[var(--travel-color-ink-soft)]">
                      <Check
                        aria-hidden
                        className="mt-0.5 shrink-0 text-[var(--travel-color-fern)]"
                        size={17}
                      />
                      <p>{offer.cancellationSummary}</p>
                    </div>
                    <div className="mt-auto flex flex-col gap-5 border-t border-black/10 pt-6 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
                          {money(offer.total.amountMinor, offer.total.currency)}
                        </p>
                        <p className="text-xs text-[var(--travel-color-ink-soft)]">
                          total for {offer.nights} nights · taxes and fees included
                        </p>
                      </div>
                      <Button
                        disabled={expired}
                        onClick={() =>
                          router.push(
                            `/stays/${offer.propertyName.toLowerCase().replaceAll(' ', '-')}?offerId=${encodeURIComponent(offer.offerId)}`,
                          )
                        }
                      >
                        {expired ? 'Refresh dates' : 'View stay'}
                        <span aria-hidden>→</span>
                      </Button>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
