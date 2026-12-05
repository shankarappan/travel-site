import { Button } from '@travel/ui';
import { ArrowRight, ArrowUpRight, Check, Heart, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { HomeSearch } from '../components/home-search';
import { NewsletterSignup } from '../components/newsletter-signup';
import { catalogRepository } from '../server/catalog/file-repository';

const feelings = [
  {
    label: 'Romantic escapes',
    detail: 'Quiet lodges, lake light and long dinners',
    image:
      'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1200&q=82',
  },
  {
    label: 'Wild horizons',
    detail: 'Fiords, alpine trails and open roads',
    image:
      'https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=1200&q=82',
  },
  {
    label: 'Food & wine',
    detail: 'Cellar doors, kaimoana and local tables',
    image:
      'https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1200&q=82',
  },
];

const stays = [
  {
    name: 'Lakeview Lodge',
    place: 'Queenstown, Otago',
    note: 'A calm base above Lake Wakatipu',
    href: '/search?destination=Queenstown',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
  },
  {
    name: 'Fern Retreat',
    place: 'Rotorua, Bay of Plenty',
    note: 'Garden quiet near geothermal landscapes',
    href: '/search?destination=Rotorua',
    image:
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1400&q=82',
  },
  {
    name: 'Fiord Cabin',
    place: 'Te Anau, Southland',
    note: 'Rainforest stillness at Fiordland’s edge',
    href: '/search?destination=Fiordland',
    image:
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=82',
  },
];

const stories = [
  {
    title: 'Seven unforgettable days through the South Island',
    meta: 'The slow road south',
    image:
      'https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=1400&q=82',
    href: '/guides/queenstown-first-timer',
  },
  {
    title: 'New Zealand’s most beautiful scenic drives',
    meta: 'Road trip journal',
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=82',
    href: '/destinations/fiordland',
  },
  {
    title: 'A geothermal day, planned at an easy pace',
    meta: 'Rotorua field notes',
    image:
      'https://images.unsplash.com/photo-1589802829985-817e51171b92?auto=format&fit=crop&w=1400&q=82',
    href: '/guides/rotorua-geothermal-day',
  },
];

export default async function HomePage() {
  const destinations = await catalogRepository.listDestinations();
  return (
    <>
      <section className="relative isolate min-h-[min(920px,100svh)] overflow-hidden text-white">
        <Image
          src="https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=2400&q=88"
          alt="Lake Wakatipu and the Southern Alps beneath drifting cloud"
          fill
          priority
          sizes="100vw"
          className="travel-animate-reveal object-cover object-[58%_center]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,18,14,.72)_0%,rgba(7,18,14,.24)_58%,rgba(7,18,14,.12)_100%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,18,14,.08)_45%,rgba(7,18,14,.64)_100%)]"
        />
        <div className="relative mx-auto flex min-h-[min(920px,100svh)] max-w-[var(--travel-shell-max)] flex-col justify-end px-5 pb-8 pt-32 sm:px-7 sm:pb-12 lg:px-10 lg:pb-14">
          <div className="travel-drift-in max-w-3xl">
            <p className="eyebrow mb-5 text-white/75">Begin somewhere extraordinary</p>
            <h1 className="editorial-title text-balance text-[clamp(3.4rem,7vw,6.8rem)]">
              New Zealand,
              <br />
              planned around you.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/82 sm:text-lg">
              Extraordinary stays, unforgettable places and journeys shaped around the way you want
              to travel.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                asChild
                className="bg-white hover:bg-white/90"
                style={{ color: 'var(--travel-color-ink)' }}
              >
                <Link href="/destinations">
                  Explore Aotearoa <ArrowRight aria-hidden size={17} />
                </Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                className="border-white/35 bg-transparent text-white hover:border-white hover:bg-white/10"
              >
                <Link href="/concierge">
                  <Sparkles aria-hidden size={16} />
                  Ask the concierge
                </Link>
              </Button>
            </div>
          </div>
          <div className="mt-9">
            <HomeSearch />
          </div>
          <p className="mt-4 text-[0.68rem] uppercase tracking-[0.18em] text-white/55">
            Queenstown · Lake Wakatipu · Otago
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-18 sm:px-7 sm:py-24 lg:px-10 lg:py-30">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-[var(--travel-color-fern)]">Explore Aotearoa</p>
            <h2 className="editorial-title mt-4 max-w-2xl text-5xl sm:text-6xl">
              Places that stay with you.
            </h2>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-sm font-bold no-underline"
          >
            All destinations <ArrowUpRight aria-hidden size={17} />
          </Link>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-12 md:grid-rows-2">
          {destinations.map((destination, index) => (
            <Link
              key={destination.slug}
              href={`/destinations/${destination.slug}`}
              className={`group relative min-h-[22rem] overflow-hidden rounded-[1.1rem] text-white no-underline ${index === 0 ? 'md:col-span-7 md:row-span-2 md:min-h-[42rem]' : index === 1 ? 'md:col-span-5 md:min-h-[20.5rem]' : 'md:col-span-5 md:min-h-[20.5rem]'}`}
            >
              <Image
                src={destination.hero.src}
                alt={destination.hero.alt}
                fill
                sizes={
                  index === 0 ? '(max-width: 768px) 100vw, 58vw' : '(max-width: 768px) 100vw, 42vw'
                }
                className="object-cover transition-transform duration-700 ease-[var(--travel-ease)] group-hover:scale-[1.035]"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(8,20,15,.78)_100%)]"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="eyebrow text-white/65">{destination.region}</p>
                <h3 className="mt-2 font-[family-name:var(--travel-font-display)] text-4xl font-medium tracking-[-0.03em]">
                  {destination.name}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-white/75">
                  {destination.summary}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#e7e3da] py-18 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[var(--travel-shell-max)] px-5 sm:px-7 lg:px-10">
          <div className="max-w-2xl">
            <p className="eyebrow text-[var(--travel-color-fern)]">Travel by feeling</p>
            <h2 className="editorial-title mt-4 text-5xl sm:text-6xl">What are you longing for?</h2>
            <p className="mt-5 max-w-xl leading-7 text-[var(--travel-color-ink-soft)]">
              Start with the mood, not the map. We’ll help shape the places and pace around it.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {feelings.map((feeling, index) => (
              <Link
                key={feeling.label}
                href="/concierge"
                className={`group no-underline ${index === 1 ? 'md:translate-y-10' : ''}`}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.1rem]">
                  <Image
                    src={feeling.image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
                <h3 className="mt-5 font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
                  {feeling.label}
                </h3>
                <p className="mt-1 text-sm leading-6 text-[var(--travel-color-ink-soft)]">
                  {feeling.detail}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-18 sm:px-7 sm:py-24 lg:px-10 lg:py-30">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-[var(--travel-color-fern)]">Featured stays</p>
            <h2 className="editorial-title mt-4 text-5xl sm:text-6xl">Rest beautifully.</h2>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 text-sm font-bold no-underline"
          >
            Search all stays <ArrowUpRight aria-hidden size={17} />
          </Link>
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-3">
          {stays.map((stay) => (
            <article key={stay.name} className="group">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.1rem]">
                <Link href={stay.href} className="block h-full no-underline">
                  <Image
                    src={stay.image}
                    alt={`${stay.name} accommodation inspiration`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                  />
                </Link>
                <button
                  type="button"
                  aria-label={`Save ${stay.name}`}
                  className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-[var(--travel-color-ink)] shadow-sm"
                >
                  <Heart aria-hidden size={19} />
                </button>
              </div>
              <Link href={stay.href} className="block no-underline">
                <p className="eyebrow mt-5 text-[var(--travel-color-fern)]">{stay.place}</p>
                <h3 className="mt-2 font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
                  {stay.name}
                </h3>
                <p className="mt-1 text-sm text-[var(--travel-color-ink-soft)]">{stay.note}</p>
              </Link>
            </article>
          ))}
        </div>
        <p className="mt-7 text-xs text-[var(--travel-color-ink-soft)]">
          Search to see available dates, clear totals and cancellation conditions before you choose.
        </p>
      </section>

      <section className="bg-[var(--travel-color-ink)] py-18 text-white sm:py-24 lg:py-28">
        <div className="mx-auto grid max-w-[var(--travel-shell-max)] gap-12 px-5 sm:px-7 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:px-10">
          <div>
            <p className="eyebrow text-[var(--travel-color-tussock)]">
              A more thoughtful way to plan
            </p>
            <h2 className="editorial-title mt-4 text-5xl sm:text-6xl">
              Your personal New Zealand travel concierge.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/68">
              Tell us the shape of the journey—the people, the pace, the feeling. Your concierge
              turns it into useful places, stays and a plan you can keep refining.
            </p>
            <Button
              asChild
              className="mt-8 bg-[var(--travel-color-tussock)] text-[var(--travel-color-ink)] hover:bg-[#d2b47d]"
            >
              <Link href="/concierge">
                Start a conversation <ArrowRight aria-hidden size={17} />
              </Link>
            </Button>
          </div>
          <div className="relative overflow-hidden rounded-[1.4rem] bg-[#20332c] p-5 shadow-[0_30px_80px_rgba(0,0,0,.2)] sm:p-8">
            <div className="flex items-center gap-3 border-b border-white/12 pb-5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--travel-color-tussock)] text-[var(--travel-color-ink)]">
                <Sparkles aria-hidden size={18} />
              </span>
              <div>
                <p className="font-bold">Aotearoa concierge</p>
                <p className="text-xs text-white/50">Ready when inspiration strikes</p>
              </div>
            </div>
            <div className="mt-7 rounded-2xl bg-white p-5 text-[var(--travel-color-ink)]">
              <p className="text-sm leading-6">
                “We have one week and two children. Where should we go without rushing?”
              </p>
            </div>
            <div className="mt-4 ml-7 rounded-2xl rounded-tl-sm bg-white/8 p-5">
              <p className="text-sm leading-6 text-white/80">
                Let’s keep the driving light and give each place room to breathe. I’d begin with
                Rotorua, then take the slower road south…
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="relative h-28 overflow-hidden rounded-xl">
                  <Image
                    src="https://images.unsplash.com/photo-1589802829985-817e51171b92?auto=format&fit=crop&w=800&q=80"
                    alt="Geothermal steam in Rotorua"
                    fill
                    sizes="240px"
                    className="object-cover"
                  />
                </div>
                <div className="relative h-28 overflow-hidden rounded-xl">
                  <Image
                    src="https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=800&q=80"
                    alt="New Zealand waterfront"
                    fill
                    sizes="240px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
            <div className="mt-5 flex gap-2 overflow-hidden">
              <span className="shrink-0 rounded-full border border-white/20 px-3 py-2 text-xs text-white/65">
                10-day honeymoon
              </span>
              <span className="shrink-0 rounded-full border border-white/20 px-3 py-2 text-xs text-white/65">
                Relaxed road trip
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-18 sm:px-7 sm:py-24 lg:px-10 lg:py-30">
        <p className="eyebrow text-[var(--travel-color-fern)]">Stories for the road</p>
        <h2 className="editorial-title mt-4 max-w-2xl text-5xl sm:text-6xl">
          Journeys worth reading before you leave.
        </h2>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_.7fr]">
          {stories.map((story, index) => (
            <Link
              key={story.title}
              href={story.href}
              className={`group no-underline ${index === 0 ? 'lg:row-span-2' : ''}`}
            >
              <div
                className={`relative overflow-hidden rounded-[1.1rem] ${index === 0 ? 'aspect-[4/3] lg:h-[38rem]' : 'aspect-[16/9]'}`}
              >
                <Image
                  src={story.image}
                  alt=""
                  fill
                  sizes={
                    index === 0
                      ? '(max-width: 1024px) 100vw, 65vw'
                      : '(max-width: 1024px) 100vw, 35vw'
                  }
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                />
              </div>
              <p className="eyebrow mt-4 text-[var(--travel-color-fern)]">{story.meta}</p>
              <h3
                className={`mt-2 font-[family-name:var(--travel-font-display)] font-semibold leading-tight ${index === 0 ? 'text-4xl' : 'text-3xl'}`}
              >
                {story.title}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-black/10 bg-[#ece7de]">
        <div className="mx-auto grid max-w-[var(--travel-shell-max)] gap-10 px-5 py-14 sm:px-7 md:grid-cols-3 lg:px-10">
          {[
            ['Traveller-first planning', 'Shape the trip around your pace, people and priorities.'],
            ['Clear stay details', 'See cancellation terms and total pricing before you commit.'],
            ['One place for the journey', 'Keep ideas, accommodation and daily plans together.'],
          ].map(([title, text]) => (
            <div key={title} className="flex gap-4">
              <Check
                aria-hidden
                className="mt-1 shrink-0 text-[var(--travel-color-fern)]"
                size={20}
              />
              <div>
                <h3 className="font-[family-name:var(--travel-font-display)] text-2xl font-semibold">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--travel-color-ink-soft)]">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-[var(--travel-color-glacier)] px-5 py-18 text-white sm:px-7 sm:py-24 lg:px-10 lg:py-28">
        <Image
          src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=2200&q=82"
          alt="Fiordland cliffs reflected in deep water"
          fill
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[rgba(10,26,21,.72)]" />
        <div className="mx-auto max-w-[var(--travel-shell-max)]">
          <p className="eyebrow text-white/65">Notes from Aotearoa</p>
          <h2 className="editorial-title mt-4 max-w-3xl text-5xl sm:text-6xl">
            Seasonal ideas, useful guides and places worth the detour.
          </h2>
          <NewsletterSignup />
        </div>
      </section>
    </>
  );
}
