'use client';

import { ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';

export function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    try {
      const response = await fetch('/api/marketing/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, campaign: 'homepage-editorial' }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setMessage(
          response.status === 401
            ? 'Sign in and choose email inspiration in your preferences to subscribe.'
            : (data.error ?? 'We could not save that yet.'),
        );
        return;
      }
      setMessage('Welcome. Your first Aotearoa note will arrive soon.');
      setEmail('');
    } catch {
      setMessage('We could not connect. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 max-w-xl">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex min-h-14 items-center border-b border-white/45">
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          className="min-w-0 flex-1 bg-transparent py-3 text-base text-white outline-none placeholder:text-white/55"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button
          type="submit"
          disabled={pending}
          className="flex h-11 items-center gap-2 px-3 text-sm font-bold disabled:opacity-50"
        >
          {pending ? 'Joining…' : 'Join us'}
          <ArrowRight aria-hidden size={17} />
        </button>
      </div>
      <p className="mt-3 text-xs leading-5 text-white/60">
        Inspiration only when you choose it. Unsubscribe any time.
      </p>
      {message ? (
        <p role="status" className="mt-3 text-sm text-white/85">
          {message}
        </p>
      ) : null}
    </form>
  );
}
