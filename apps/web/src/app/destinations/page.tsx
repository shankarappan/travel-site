import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { catalogRepository } from '../../server/catalog/file-repository';

export const metadata: Metadata = {
  title: 'Destinations',
  description: 'Explore remarkable places across Aotearoa New Zealand.',
};

export default async function DestinationsIndexPage() {
  const destinations = await catalogRepository.listDestinations();

  return (
    <div className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-14 sm:px-7 sm:py-20 lg:px-10 lg:py-24">
      <p className="eyebrow text-[var(--travel-color-fern)]">Find your place</p>
      <h1 className="editorial-title mt-4 max-w-4xl text-6xl sm:text-7xl lg:text-8xl">
        From quiet coves to alpine horizons.
      </h1>
      <p className="mt-7 max-w-2xl text-base leading-7 text-[var(--travel-color-ink-soft)]">
        Travel north for warm water and long beaches, south for mountains and fiords, or stay awhile
        in the cities and landscapes between.
      </p>
      <ul className="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2">
        {destinations.map((destination, index) => (
          <li key={destination.slug} className={index % 2 ? 'sm:translate-y-16' : ''}>
            <Link href={`/destinations/${destination.slug}`} className="group block no-underline">
              <div
                className={`relative overflow-hidden rounded-[1.1rem] ${index % 3 === 0 ? 'aspect-[4/5]' : 'aspect-[5/4]'}`}
              >
                <Image
                  src={destination.hero.src}
                  alt={destination.hero.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-[var(--travel-ease)] group-hover:scale-[1.035]"
                />
              </div>
              <p className="eyebrow mt-5 text-[var(--travel-color-fern)]">{destination.region}</p>
              <h2 className="mt-2 font-[family-name:var(--travel-font-display)] text-4xl font-semibold tracking-[-0.03em] text-[var(--travel-color-ink)]">
                {destination.name}
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-6 text-[var(--travel-color-ink-soft)]">
                {destination.summary}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="h-12 sm:h-20" />
    </div>
  );
}
