import { Button } from '@travel/ui';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  Check,
  Heart,
  MapPin,
  Sparkles,
  Users,
  Wifi,
} from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

const stays = {
  'lakeview-lodge': {
    name: 'Lakeview Lodge',
    place: 'Queenstown, Otago',
    description:
      'A quiet, light-filled base above Lake Wakatipu, made for slow mornings and alpine days.',
    images: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=84',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=84',
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=84',
    ],
  },
  'fern-retreat': {
    name: 'Fern Retreat',
    place: 'Rotorua, Bay of Plenty',
    description:
      'A garden retreat with warm natural textures, close to forest walks and Rotorua’s geothermal landscapes.',
    images: [
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=84',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=84',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=84',
    ],
  },
  'harbour-house': {
    name: 'Harbour House',
    place: 'Wellington',
    description:
      'A composed city stay with the waterfront, galleries and Wellington’s favourite tables within easy reach.',
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=84',
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=84',
      'https://images.unsplash.com/photo-1600566753051-f0b89df2dd90?auto=format&fit=crop&w=1200&q=84',
    ],
  },
  'fiord-cabin': {
    name: 'Fiord Cabin',
    place: 'Te Anau, Southland',
    description:
      'A secluded cabin at the edge of Fiordland, where rainforest mornings open into long days on the road to Milford.',
    images: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=84',
      'https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1200&q=84',
      'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=84',
    ],
  },
} as const;

type StaySlug = keyof typeof stays;
type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ offerId?: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const stay = stays[slug as StaySlug];
  return { title: stay?.name ?? 'Stay', description: stay?.description };
}

export default async function StayPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { offerId } = await searchParams;
  const stay = stays[slug as StaySlug];
  if (!stay) notFound();
  const destination = stay.place.split(',')[0] ?? stay.place;
  const checkoutHref = offerId
    ? `/checkout?offerId=${encodeURIComponent(offerId)}`
    : `/search?destination=${encodeURIComponent(destination)}`;
  const benefits = [
    { Icon: BedDouble, text: 'A restful room with considered details' },
    { Icon: MapPin, text: 'A beautiful base for exploring' },
    { Icon: Users, text: 'Comfortable for couples and small families' },
    { Icon: Car, text: 'Easy access for the next day’s journey' },
  ];
  const amenities = [
    { Icon: Wifi, label: 'Wi-Fi' },
    { Icon: Bath, label: 'Private bathroom' },
    { Icon: Car, label: 'Parking' },
    { Icon: Check, label: 'Flexible cancellation on selected stays' },
  ];

  return (
    <article>
      <div className="mx-auto max-w-[var(--travel-shell-max)] px-5 pt-8 sm:px-7 lg:px-10">
        <Link
          href="/search"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-bold no-underline"
        >
          <ArrowLeft aria-hidden size={17} />
          Back to stays
        </Link>
        <div className="mt-5 grid gap-3 overflow-hidden rounded-[1.1rem] md:grid-cols-[1.45fr_.55fr] md:grid-rows-2">
          <div className="relative min-h-[28rem] md:row-span-2">
            <Image
              src={stay.images[0]}
              alt={`${stay.name} exterior and landscape`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 72vw"
              className="object-cover"
            />
          </div>
          {stay.images.slice(1).map((image, index) => (
            <div key={image} className="relative hidden min-h-[13.5rem] md:block">
              <Image
                src={image}
                alt={`${stay.name} detail ${index + 1}`}
                fill
                sizes="28vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-[var(--travel-shell-max)] gap-12 px-5 py-12 sm:px-7 lg:grid-cols-[1fr_22rem] lg:px-10 lg:py-18">
        <div>
          <p className="eyebrow text-[var(--travel-color-fern)]">{stay.place}</p>
          <div className="mt-3 flex items-start justify-between gap-4">
            <h1 className="editorial-title text-6xl sm:text-7xl">{stay.name}</h1>
            <button
              type="button"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-black/15"
              aria-label={`Save ${stay.name}`}
            >
              <Heart aria-hidden size={19} />
            </button>
          </div>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--travel-color-ink-soft)]">
            {stay.description}
          </p>

          <section className="mt-12 border-y border-black/10 py-8">
            <h2 className="font-[family-name:var(--travel-font-display)] text-4xl font-semibold">
              What makes it special
            </h2>
            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              {benefits.map(({ Icon, text }) => (
                <div key={text} className="flex gap-3">
                  <Icon aria-hidden className="mt-1 text-[var(--travel-color-fern)]" size={19} />
                  <p className="text-sm leading-6">{text}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="mt-12">
            <h2 className="font-[family-name:var(--travel-font-display)] text-4xl font-semibold">
              Amenities
            </h2>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {amenities.map(({ Icon, label }) => (
                <div key={label} className="flex items-center gap-3 text-sm">
                  <Icon aria-hidden size={18} className="text-[var(--travel-color-fern)]" />
                  {label}
                </div>
              ))}
            </div>
          </section>
          <section className="mt-12 rounded-[1.1rem] bg-[#dce7e5] p-7">
            <Sparkles aria-hidden className="text-[var(--travel-color-fern)]" size={21} />
            <h2 className="mt-6 font-[family-name:var(--travel-font-display)] text-4xl font-semibold">
              Ask about this stay
            </h2>
            <p className="mt-3 text-sm leading-6 text-[var(--travel-color-ink-soft)]">
              Would this suit a family with young children? Do we need a car? What can we do nearby?
            </p>
            <Link
              href={`/concierge?prompt=${encodeURIComponent(`Would ${stay.name} suit our trip?`)}`}
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold no-underline"
            >
              Ask your concierge <span aria-hidden>→</span>
            </Link>
          </section>
        </div>

        <aside className="h-fit rounded-[1.1rem] bg-white p-6 shadow-[var(--travel-elevation-2)] lg:sticky lg:top-28">
          <p className="eyebrow text-[var(--travel-color-fern)]">Your stay</p>
          <h2 className="mt-3 font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
            Choose with confidence
          </h2>
          <div className="mt-6 space-y-3 border-y border-black/10 py-5 text-sm">
            <p className="flex justify-between gap-4">
              <span className="text-[var(--travel-color-ink-soft)]">Dates</span>
              <span>From your search</span>
            </p>
            <p className="flex justify-between gap-4">
              <span className="text-[var(--travel-color-ink-soft)]">Guests</span>
              <span>Your party</span>
            </p>
          </div>
          <p className="mt-5 text-xs leading-5 text-[var(--travel-color-ink-soft)]">
            Final price and cancellation conditions are confirmed before checkout.
          </p>
          <Button asChild className="mt-6 w-full">
            <Link href={checkoutHref}>{offerId ? 'Review your stay' : 'Check dates'}</Link>
          </Button>
        </aside>
      </div>
    </article>
  );
}
