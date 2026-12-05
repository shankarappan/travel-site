import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { TripEditor } from '../../../components/trips/trip-editor';
import { auth } from '../../../server/identity/auth';
import { getTripForUser } from '../../../server/trips/store';
import { TripNotFoundError, TripOwnershipError } from '@travel/domain';

type PageProps = { params: Promise<{ tripId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const session = await auth();
  if (!session?.user?.id) {
    return { title: 'Trip' };
  }
  const { tripId } = await params;
  try {
    const trip = getTripForUser(tripId, session.user.id);
    return { title: trip.title };
  } catch {
    return { title: 'Trip' };
  }
}

export default async function TripDetailPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/sign-in');
  }

  const { tripId } = await params;
  try {
    const trip = getTripForUser(tripId, session.user.id);
    return (
      <div className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-20">
        <p className="mb-4 text-sm">
          <a
            href="/trips"
            className="font-semibold text-[var(--travel-color-fern)] underline-offset-2 hover:underline"
          >
            All trips
          </a>
        </p>
        <p className="eyebrow text-[var(--travel-color-fern)]">Your itinerary</p>
        <h1 className="editorial-title mt-4 text-6xl sm:text-7xl">{trip.title}</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-[var(--travel-color-ink-soft)]">
          A day-by-day place for the moments, stays and notes that will shape your journey.
        </p>
        <div className="mt-12">
          <TripEditor
            initialTrip={{
              id: trip.id,
              title: trip.title,
              updatedAt: trip.updatedAt,
              days: trip.days.map((day) => ({
                id: day.id,
                label: day.label,
                sortOrder: day.sortOrder,
                items: day.items.map((item) => ({ ...item })),
              })),
            }}
          />
        </div>
      </div>
    );
  } catch (error) {
    if (error instanceof TripOwnershipError || error instanceof TripNotFoundError) {
      notFound();
    }
    throw error;
  }
}
