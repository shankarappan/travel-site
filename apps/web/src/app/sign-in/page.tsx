import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SignInForm } from '../../components/sign-in-form';
import { auth } from '../../server/identity/auth';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Sign in',
};

export default async function SignInPage() {
  const session = await auth();
  if (session?.user) {
    redirect('/account');
  }

  const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  const appleEnabled = Boolean(process.env.AUTH_APPLE_ID && process.env.AUTH_APPLE_SECRET);

  return (
    <div className="mx-auto grid max-w-[var(--travel-shell-max)] gap-10 px-5 py-12 sm:px-7 sm:py-16 lg:grid-cols-[1fr_.8fr] lg:px-10 lg:py-20">
      <div>
        <p className="eyebrow text-[var(--travel-color-fern)]">Welcome back</p>
        <h1 className="editorial-title mt-4 max-w-2xl text-6xl sm:text-7xl">
          Your journeys are waiting.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-[var(--travel-color-ink-soft)]">
          Sign in to return to saved trips, thoughtful recommendations and the plans you have
          already begun.
        </p>
      </div>
      <div className="rounded-[1.1rem] bg-white p-6 shadow-[var(--travel-elevation-1)] sm:p-8">
        <h2 className="font-[family-name:var(--travel-font-display)] text-3xl font-semibold">
          Continue your journey
        </h2>
        <div className="mt-6">
          <Suspense fallback={<p>Loading sign-in…</p>}>
            <SignInForm googleEnabled={googleEnabled} appleEnabled={appleEnabled} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
