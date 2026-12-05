'use client';

import { Button } from '@travel/ui';
import { CalendarDays, MapPin, Search, Users, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export function HomeSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [destination, setDestination] = useState('Queenstown');
  const [checkIn, setCheckIn] = useState('2026-12-01');
  const [checkOut, setCheckOut] = useState('2026-12-03');
  const [adults, setAdults] = useState('2');

  function submit(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams({ destination, checkIn, checkOut, adults });
    router.push(`/search?${params.toString()}`);
  }

  const fields = (
    <>
      <label className="flex min-w-0 flex-1 items-center gap-3 border-b border-black/10 px-1 py-4 lg:border-b-0 lg:border-r lg:px-5 lg:py-0">
        <MapPin aria-hidden className="shrink-0 text-[var(--travel-color-fern)]" size={19} />
        <span className="min-w-0">
          <span className="block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[var(--travel-color-ink-soft)]">
            Where
          </span>
          <input
            aria-label="Destination"
            className="mt-0.5 w-full bg-transparent text-sm font-semibold outline-none"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
          />
        </span>
      </label>
      <label className="flex flex-1 items-center gap-3 border-b border-black/10 px-1 py-4 lg:border-b-0 lg:border-r lg:px-5 lg:py-0">
        <CalendarDays aria-hidden className="shrink-0 text-[var(--travel-color-fern)]" size={19} />
        <span>
          <span className="block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[var(--travel-color-ink-soft)]">
            Arrive
          </span>
          <input
            aria-label="Check-in"
            type="date"
            className="mt-0.5 w-full bg-transparent text-sm font-semibold outline-none"
            value={checkIn}
            onChange={(event) => setCheckIn(event.target.value)}
          />
        </span>
      </label>
      <label className="flex flex-1 items-center gap-3 border-b border-black/10 px-1 py-4 lg:border-b-0 lg:border-r lg:px-5 lg:py-0">
        <CalendarDays aria-hidden className="shrink-0 text-[var(--travel-color-fern)]" size={19} />
        <span>
          <span className="block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[var(--travel-color-ink-soft)]">
            Depart
          </span>
          <input
            aria-label="Check-out"
            type="date"
            className="mt-0.5 w-full bg-transparent text-sm font-semibold outline-none"
            value={checkOut}
            onChange={(event) => setCheckOut(event.target.value)}
          />
        </span>
      </label>
      <label className="flex flex-1 items-center gap-3 px-1 py-4 lg:px-5 lg:py-0">
        <Users aria-hidden className="shrink-0 text-[var(--travel-color-fern)]" size={19} />
        <span>
          <span className="block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[var(--travel-color-ink-soft)]">
            Travellers
          </span>
          <select
            aria-label="Travellers"
            className="mt-0.5 bg-transparent text-sm font-semibold outline-none"
            value={adults}
            onChange={(event) => setAdults(event.target.value)}
          >
            <option value="1">1 traveller</option>
            <option value="2">2 travellers</option>
            <option value="3">3 travellers</option>
            <option value="4">4 travellers</option>
            <option value="5">5 travellers</option>
            <option value="6">6 travellers</option>
          </select>
        </span>
      </label>
    </>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-14 w-full items-center justify-between rounded-2xl bg-white px-4 text-left text-[var(--travel-color-ink)] shadow-[var(--travel-elevation-2)] lg:hidden"
      >
        <span className="flex items-center gap-3">
          <Search aria-hidden size={19} />
          <span>
            <span className="block text-sm font-bold">Where would you like to go?</span>
            <span className="block text-xs text-[var(--travel-color-ink-soft)]">
              Destination · Dates · Travellers
            </span>
          </span>
        </span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--travel-color-fern)] text-white">
          <Search aria-hidden size={17} />
        </span>
      </button>

      <form
        onSubmit={submit}
        className="hidden min-h-[5.2rem] items-center rounded-[1.25rem] bg-white p-2 text-[var(--travel-color-ink)] shadow-[var(--travel-elevation-2)] lg:flex"
      >
        {fields}
        <Button type="submit" className="h-16 shrink-0 rounded-2xl px-7">
          <Search aria-hidden size={18} />
          Explore stays
        </Button>
      </form>

      {open ? (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-[var(--travel-color-surface)] px-5 pb-8 pt-5 text-[var(--travel-color-ink)] lg:hidden">
          <div className="flex items-center justify-between">
            <p className="font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
              Plan your stay
            </p>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-black/15"
              onClick={() => setOpen(false)}
              aria-label="Close search"
            >
              <X aria-hidden size={20} />
            </button>
          </div>
          <p className="mt-2 text-sm leading-6 text-[var(--travel-color-ink-soft)]">
            Choose the shape of your journey. You can refine everything on the next screen.
          </p>
          <form
            onSubmit={submit}
            className="mt-8 rounded-2xl bg-white p-5 shadow-[var(--travel-elevation-1)]"
          >
            {fields}
            <Button type="submit" className="mt-6 h-13 w-full">
              <Search aria-hidden size={18} />
              Find places to stay
            </Button>
          </form>
        </div>
      ) : null}
    </>
  );
}
