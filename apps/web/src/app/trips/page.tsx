import { EmptyState } from '@travel/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import { redirect } from 'next/navigation';
import { CreateTripForm } from '../../components/trips/create-trip-form';
import { auth } from '../../server/identity/auth';
import { listTripsForUser } from '../../server/trips/store';

export const metadata: Metadata = {
  title: 'Trips',
};

export default async function TripsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/sign-in');
  }

  const trips = listTripsForUser(session.user.id);

  return (
    <div className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_.75fr] lg:items-end">
        <div>
          <p className="eyebrow text-[var(--travel-color-fern)]">Your journeys</p>
          <h1 className="editorial-title mt-4 max-w-3xl text-6xl sm:text-7xl">
            A beautiful place for plans in progress.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[var(--travel-color-ink-soft)]">
            Bring stays, places, notes and day-by-day ideas together—then keep shaping the journey
            as it gets closer.
          </p>
        </div>
        <div className="rounded-[1.1rem] bg-[#e8e3da] p-6 sm:p-8">
          <h2 className="font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
            Begin a new trip
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--travel-color-ink-soft)]">
            Give it a name. The details can unfold from there.
          </p>
          <div className="mt-5">
            <CreateTripForm />
          </div>
        </div>
      </div>

      <div className="mt-16">
        {trips.length === 0 ? (
          <EmptyState
            title="Your first journey starts here"
            description="Create a trip above, then collect places, stays and daily ideas as inspiration arrives."
            className="rounded-[1.1rem] border-black/15 bg-white px-7 py-10"
          />
        ) : (
          <ul className="grid gap-7 md:grid-cols-2">
            {trips.map((trip) => (
              <li key={trip.id}>
                <Link
                  href={`/trips/${trip.id}`}
                  className="group block overflow-hidden rounded-[1.1rem] bg-white no-underline shadow-[var(--travel-elevation-1)]"
                >
                  <span className="relative block aspect-[16/8] overflow-hidden">
                    <Image
                      src="https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=1200&q=82"
                      alt="South Island alpine lake"
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                    />
                  </span>
                  <span className="block p-6">
                    <span className="flex items-center justify-between gap-4">
                      <span className="font-[family-name:var(--travel-font-display)] text-3xl font-semibold text-[var(--travel-color-ink)]">
                        {trip.title}
                      </span>
                      <ArrowRight aria-hidden size={19} />
                    </span>
                    <span className="mt-4 flex flex-wrap gap-4 text-xs text-[var(--travel-color-ink-soft)]">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin aria-hidden size={14} />
                        Aotearoa
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays aria-hidden size={14} />
                        Updated {new Date(trip.updatedAt).toLocaleDateString('en-NZ')}
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
