import type { GuideContent } from '@travel/api-contracts';
import { ArrowLeft, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

function customerCopy(paragraph: string) {
  return paragraph
    .replace(/ — without treating placeholder modules as live inventory\./gi, '.')
    .replace(
      /Keep evening cultural experiences optional until ticketing integrations are live — this guide stays editorial\./gi,
      'Keep the evening open for a cultural experience, or simply follow the lake light a little longer.',
    );
}

export function GuideTemplate({ guide }: { guide: GuideContent }) {
  return (
    <article>
      <section className="relative isolate min-h-[68svh] overflow-hidden text-white">
        <Image
          src={guide.hero.src}
          alt={guide.hero.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,18,14,.15),rgba(7,18,14,.8))]"
        />
        <div className="relative mx-auto flex min-h-[68svh] max-w-[var(--travel-shell-max)] flex-col justify-end px-5 pb-10 sm:px-7 sm:pb-14 lg:px-10 lg:pb-16">
          <Link
            href={`/destinations/${guide.destinationSlug}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-white/75 no-underline"
          >
            <ArrowLeft aria-hidden size={17} />
            Back to destination
          </Link>
          <p className="eyebrow mt-8 text-white/55">Field notes · Aotearoa</p>
          <h1 className="editorial-title mt-4 max-w-5xl text-[clamp(3.6rem,8vw,7.5rem)]">
            {guide.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/78 sm:text-lg">{guide.dek}</p>
        </div>
      </section>
      <div className="mx-auto grid max-w-[var(--travel-shell-max)] gap-10 px-5 py-14 sm:px-7 sm:py-20 lg:grid-cols-[1fr_18rem] lg:px-10 lg:py-24">
        <div className="max-w-3xl space-y-7 font-[family-name:var(--travel-font-display)] text-2xl leading-[1.45] text-[var(--travel-color-ink-soft)] sm:text-3xl">
          {guide.body.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{customerCopy(paragraph)}</p>
          ))}
        </div>
        <aside className="h-fit rounded-[1.1rem] bg-[#dce7e5] p-6">
          <Sparkles aria-hidden className="text-[var(--travel-color-fern)]" size={20} />
          <h2 className="mt-6 font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
            Make this journey yours
          </h2>
          <p className="mt-3 text-sm leading-6 text-[var(--travel-color-ink-soft)]">
            Ask the concierge to adapt this guide to your dates, pace and travel companions.
          </p>
          <Link
            href={`/concierge?prompt=${encodeURIComponent(`Adapt ${guide.title} for my trip`)}`}
            className="mt-5 inline-flex min-h-11 items-center text-sm font-bold no-underline"
          >
            Plan with the concierge →
          </Link>
        </aside>
      </div>
    </article>
  );
}
