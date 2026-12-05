'use client';

import { Button } from '@travel/ui';
import { CircleUserRound, Menu, Search, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const links = [
  { href: '/destinations', label: 'Discover' },
  { href: '/search', label: 'Stays' },
  { href: '/trips', label: 'Trips' },
  { href: '/concierge', label: 'Concierge' },
];

export function SiteShell({
  children,
  signedIn,
  showFlightTrial,
  preview,
}: {
  children: ReactNode;
  signedIn: boolean;
  showFlightTrial: boolean;
  preview: boolean;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const onHero = pathname === '/';
  const navigation = showFlightTrial ? [{ href: '/flights', label: 'Flights' }, ...links] : links;

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  return (
    <div className="travel-ui flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <header
        className={`z-50 w-full border-b transition-colors ${
          onHero
            ? 'absolute border-white/20 bg-[linear-gradient(180deg,rgba(10,20,16,.5),transparent)] text-white'
            : 'sticky top-0 border-black/10 bg-[rgba(245,241,233,.94)] text-[var(--travel-color-ink)] backdrop-blur-xl'
        }`}
      >
        <div className="mx-auto flex min-h-[var(--travel-nav-height)] max-w-[var(--travel-shell-max)] items-center justify-between px-5 sm:px-7 lg:px-10">
          <Link
            href="/"
            className={`inline-flex min-h-11 items-center rounded-lg ${onHero ? 'bg-[#faf8f2] px-3' : ''}`}
            aria-label="Atiora Trials home"
          >
            <Image
              src="/atiora-wordmark.png"
              alt=""
              width={600}
              height={108}
              unoptimized
              className="h-auto w-36 sm:w-44"
            />
          </Link>

          <nav aria-label="Primary" className="hidden items-center lg:flex">
            <ul className="flex items-center gap-7">
              {navigation.map((item) => {
                const current = pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={current ? 'page' : undefined}
                      className={`relative py-3 text-[0.78rem] font-semibold tracking-[0.06em] no-underline transition-opacity hover:opacity-65 ${current ? 'after:absolute after:inset-x-0 after:bottom-1 after:h-px after:bg-current' : ''}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center gap-1.5 lg:flex">
            <Button
              asChild
              variant="ghost"
              className={onHero ? 'text-white hover:bg-white/10' : ''}
            >
              <Link href="/search" aria-label="Search stays">
                <Search aria-hidden size={17} />
                Search
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className={onHero ? 'text-white hover:bg-white/10' : ''}
            >
              <Link href={signedIn ? '/account' : '/sign-in'}>
                <CircleUserRound aria-hidden size={18} />
                {signedIn ? 'Account' : 'Sign in'}
              </Link>
            </Button>
            <Button
              asChild
              className={onHero ? 'bg-white hover:bg-white/90' : ''}
              style={onHero ? { color: 'var(--travel-color-ink)' } : undefined}
            >
              <Link href="/trips">Plan a trip</Link>
            </Button>
          </div>

          <button
            type="button"
            ref={menuButton}
            className={`grid h-11 w-11 place-items-center rounded-full border lg:hidden ${onHero ? 'border-white/35 bg-black/10' : 'border-black/15 bg-white/50'}`}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}
          </button>
        </div>
      </header>

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="fixed inset-0 z-40 overflow-y-auto bg-[var(--travel-color-ink)] px-6 pb-8 pt-28 text-white lg:hidden"
        >
          <nav aria-label="Primary mobile">
            <ul className="divide-y divide-white/15">
              {navigation.map((item, index) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex items-baseline justify-between py-5 font-[family-name:var(--travel-font-display)] text-4xl font-medium no-underline"
                  >
                    {item.label}
                    <span className="font-[family-name:var(--travel-font-body)] text-xs text-white/45">
                      0{index + 1}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-10 grid gap-3">
            <Button
              asChild
              className="bg-white hover:bg-white/90"
              style={{ color: 'var(--travel-color-ink)' }}
            >
              <Link href="/trips">Start planning</Link>
            </Button>
            <Button
              asChild
              variant="secondary"
              className="border-white/25 bg-transparent text-white"
            >
              <Link href={signedIn ? '/account' : '/sign-in'}>
                {signedIn ? 'Your account' : 'Sign in'}
              </Link>
            </Button>
          </div>
        </div>
      ) : null}

      <main id="main-content" className="flex-1">
        {preview && (
          <p
            className={`bg-[#d5f4e9] px-5 py-3 text-center text-sm font-semibold text-[#123b39] ${onHero ? 'pt-24' : ''}`}
          >
            Public sandbox · Use synthetic details. No real bookings or payments.
          </p>
        )}
        {children}
      </main>

      <footer className="bg-[var(--travel-color-ink)] text-white">
        <div className="mx-auto max-w-[var(--travel-shell-max)] px-5 py-14 sm:px-7 lg:px-10 lg:py-18">
          <div className="grid gap-10 border-b border-white/15 pb-12 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <span className="inline-flex rounded-lg bg-[#faf8f2] px-4 py-3">
                <Image
                  src="/atiora-wordmark.png"
                  alt="Atiora Trials"
                  width={600}
                  height={108}
                  unoptimized
                  className="h-auto w-44"
                />
              </span>
              <p className="mt-4 max-w-sm text-sm leading-6 text-white/65">
                New Zealand journeys shaped around how you want to travel—beautifully, thoughtfully
                and at your own pace.
              </p>
            </div>
            <div>
              <p className="eyebrow text-white/45">Explore</p>
              <div className="mt-4 grid gap-2 text-sm text-white/75">
                <Link href="/destinations">Destinations</Link>
                <Link href="/search">Places to stay</Link>
                {showFlightTrial && <Link href="/flights">Domestic flight trial</Link>}
                <Link href="/concierge">Travel concierge</Link>
              </div>
            </div>
            <div>
              <p className="eyebrow text-white/45">Your journey</p>
              <div className="mt-4 grid gap-2 text-sm text-white/75">
                <Link href="/trips">Saved trips</Link>
                <Link href="/account/preferences">Communication preferences</Link>
                <Link href={signedIn ? '/account' : '/sign-in'}>
                  {signedIn ? 'Account' : 'Sign in'}
                </Link>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-7 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Atiora Trials</p>
            <p>Made for journeys across Aotearoa New Zealand.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
