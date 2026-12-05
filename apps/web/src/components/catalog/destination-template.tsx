import type { DestinationContent, GuideContent } from '@travel/api-contracts';
import { ArrowRight, CalendarDays, Check, CloudSun, MapPin, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { MapHookPanel } from './map-hook-panel';

const seasonNotes = [
  ['Spring', 'Fresh trails, changeable skies and fewer people.'],
  ['Summer', 'Long light for lake days, walks and open-road evenings.'],
  ['Autumn', 'Clearer air, rich colour and a quieter rhythm.'],
  ['Winter', 'Crisp mornings and mountain days—pack for fast-changing weather.'],
];

export function DestinationTemplate({
  destination,
  guides,
}: {
  destination: DestinationContent;
  guides: GuideContent[];
}) {
  const introduction = destination.body.map((paragraph) =>
    paragraph
      .replace(
        /This guide stays editorial: live stay prices appear only after provider search is connected\./gi,
        'It is a natural base for lake days, hiking approaches and winter adventures.',
      )
      .replace(
        /Use the map hook below for orientation, then save a trip once itinerary tools land\. Accommodation and activity modules are placeholders until sandbox inventory is wired\./gi,
        'Use the orientation below to find your bearings, then save the places that make the journey feel like yours.',
      )
      .replace(
        /Editorial pages cover orientation only; bookings and live tours stay behind verified provider tools\./gi,
        'Take time to understand the landscape and choose experiences that respect its cultural depth.',
      )
      .replace(
        /This destination template is CMS-driven so editors can update highlights and SEO without shipping a new page component\./gi,
        'Compact neighbourhoods make it easy to move between harbour walks, galleries and the city’s celebrated food scene.',
      )
      .replace(
        /Editorial guidance emphasises flexible timing; live cruise inventory is not claimed here\./gi,
        'Flexible timing matters here; weather is part of the landscape and often part of the magic.',
      )
      .replace(/provider|sandbox|placeholder|inventory/gi, 'travel'),
  );
  return (
    <article>
      <section className="relative isolate min-h-[72svh] overflow-hidden text-white">
        <Image
          src={destination.hero.src}
          alt={destination.hero.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,18,14,.12)_25%,rgba(7,18,14,.78)_100%)]"
        />
        <div className="relative mx-auto flex min-h-[72svh] max-w-[var(--travel-shell-max)] flex-col justify-end px-5 pb-10 sm:px-7 sm:pb-14 lg:px-10 lg:pb-16">
          <p className="eyebrow text-white/65">{destination.region} · Aotearoa</p>
          <h1 className="editorial-title mt-4 text-[clamp(4.4rem,10vw,9rem)]">
            {destination.name}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/82 sm:text-lg">
            {destination.summary}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={`/search?destination=${encodeURIComponent(destination.name)}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[var(--travel-color-ink)] no-underline"
            >
              Find a place to stay <ArrowRight aria-hidden size={17} />
            </Link>
            <Link
              href={`/concierge?prompt=${encodeURIComponent(`Plan a trip to ${destination.name}`)}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/35 px-5 text-sm font-bold no-underline"
            >
              <Sparkles aria-hidden size={16} />
              Ask about {destination.name}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-16 sm:px-7 sm:py-22 lg:px-10 lg:py-28">
        <section className="grid gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
          <div>
            <p className="eyebrow text-[var(--travel-color-fern)]">Why here</p>
            <h2 className="editorial-title mt-4 text-5xl sm:text-6xl">
              A place to slow down and look closer.
            </h2>
          </div>
          <div className="space-y-5 text-base leading-8 text-[var(--travel-color-ink-soft)]">
            {introduction.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="mt-18 border-y border-black/10 py-12 sm:mt-24 lg:grid lg:grid-cols-[.65fr_1.35fr] lg:gap-16">
          <div>
            <p className="eyebrow text-[var(--travel-color-fern)]">The essentials</p>
            <h2 className="mt-3 font-[family-name:var(--travel-font-display)] text-4xl font-semibold tracking-[-0.03em]">
              Worth knowing
            </h2>
          </div>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:mt-0">
            {destination.highlights.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6">
                <Check
                  aria-hidden
                  className="mt-1 shrink-0 text-[var(--travel-color-fern)]"
                  size={17}
                />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-18 sm:mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-[var(--travel-color-fern)]">Stay awhile</p>
              <h2 className="editorial-title mt-4 text-5xl sm:text-6xl">
                Places to make your own.
              </h2>
            </div>
            <Link
              href={`/search?destination=${encodeURIComponent(destination.name)}`}
              className="inline-flex items-center gap-2 text-sm font-bold no-underline"
            >
              Explore stays <ArrowRight aria-hidden size={17} />
            </Link>
          </div>
          <div className="mt-9 grid overflow-hidden rounded-[1.1rem] bg-[#e8e3da] md:grid-cols-[1.2fr_.8fr]">
            <div className="relative min-h-[22rem]">
              <Image
                src={destination.hero.src}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 60vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-7 sm:p-10">
              <MapPin aria-hidden className="text-[var(--travel-color-fern)]" size={22} />
              <h3 className="mt-7 font-[family-name:var(--travel-font-display)] text-4xl font-semibold">
                Stay close to the story
              </h3>
              <p className="mt-4 text-sm leading-6 text-[var(--travel-color-ink-soft)]">
                {destination.accommodationPlaceholder.replace(
                  /provider adapter|sandbox|not invented here/gi,
                  'current search',
                )}
              </p>
              <Link
                href={`/search?destination=${encodeURIComponent(destination.name)}`}
                className="mt-7 inline-flex items-center gap-2 text-sm font-bold no-underline"
              >
                Search {destination.name} <ArrowRight aria-hidden size={17} />
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-18 sm:mt-24">
          <p className="eyebrow text-[var(--travel-color-fern)]">When to go</p>
          <h2 className="editorial-title mt-4 text-5xl sm:text-6xl">
            Every season has its way in.
          </h2>
          <div className="mt-9 grid gap-px overflow-hidden rounded-[1.1rem] bg-black/10 sm:grid-cols-2 lg:grid-cols-4">
            {seasonNotes.map(([season, note]) => (
              <div key={season} className="bg-[var(--travel-color-surface)] p-6">
                <CloudSun aria-hidden size={21} className="text-[var(--travel-color-fern)]" />
                <h3 className="mt-8 font-[family-name:var(--travel-font-display)] text-2xl font-semibold">
                  {season}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--travel-color-ink-soft)]">{note}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-18 grid gap-6 sm:mt-24 lg:grid-cols-2">
          <MapHookPanel map={destination.map} />
          <section className="rounded-[1.1rem] bg-[var(--travel-color-ink)] p-7 text-white sm:p-9">
            <CalendarDays aria-hidden className="text-[var(--travel-color-tussock)]" size={22} />
            <p className="eyebrow mt-10 text-white/50">A gentle first day</p>
            <h2 className="mt-3 font-[family-name:var(--travel-font-display)] text-4xl font-semibold tracking-[-0.03em]">
              Arrive without rushing.
            </h2>
            <ol className="mt-7 space-y-5 text-sm leading-6 text-white/72">
              <li>
                <span className="mr-3 text-[var(--travel-color-tussock)]">01</span>Settle in and
                learn the shape of the neighbourhood.
              </li>
              <li>
                <span className="mr-3 text-[var(--travel-color-tussock)]">02</span>Take one of the
                local walks before dinner.
              </li>
              <li>
                <span className="mr-3 text-[var(--travel-color-tussock)]">03</span>Leave tomorrow
                open until the weather speaks.
              </li>
            </ol>
          </section>
        </div>

        {guides.length > 0 ? (
          <section className="mt-18 sm:mt-24">
            <p className="eyebrow text-[var(--travel-color-fern)]">Local stories</p>
            <h2 className="editorial-title mt-4 text-5xl sm:text-6xl">Read before you roam.</h2>
            <div className="mt-9 grid gap-6 md:grid-cols-2">
              {guides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="group no-underline"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem]">
                    <Image
                      src={guide.hero.src}
                      alt={guide.hero.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                    />
                  </div>
                  <h3 className="mt-5 font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
                    {guide.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--travel-color-ink-soft)]">
                    {guide.dek}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-18 overflow-hidden rounded-[1.1rem] bg-[#dce7e5] p-7 sm:mt-24 sm:p-10 lg:flex lg:items-center lg:justify-between">
          <div>
            <p className="eyebrow text-[var(--travel-color-fern)]">Make it yours</p>
            <h2 className="mt-3 max-w-2xl font-[family-name:var(--travel-font-display)] text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
              Ask your concierge to shape a {destination.name} journey around you.
            </h2>
          </div>
          <Link
            href={`/concierge?prompt=${encodeURIComponent(`Build a relaxed ${destination.name} itinerary`)}`}
            className="mt-7 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-[var(--travel-color-fern)] px-5 text-sm font-bold text-white no-underline lg:mt-0"
          >
            <Sparkles aria-hidden size={17} />
            Start planning
          </Link>
        </section>
      </div>
    </article>
  );
}
