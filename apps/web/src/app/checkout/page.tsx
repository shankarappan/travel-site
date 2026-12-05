import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CheckoutClient } from '../../components/checkout/checkout-client';

export const metadata: Metadata = {
  title: 'Checkout',
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-20">
      <p className="eyebrow text-[var(--travel-color-fern)]">Review your stay</p>
      <h1 className="editorial-title mt-4 text-6xl sm:text-7xl">
        Everything clear before you continue.
      </h1>
      <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--travel-color-ink-soft)]">
        We’ll confirm the latest total and cancellation conditions before any payment step.
      </p>
      <div className="mt-10 rounded-[1.1rem] bg-white p-6 shadow-[var(--travel-elevation-1)] sm:p-8">
        <Suspense fallback={<p>Loading checkout…</p>}>
          <CheckoutClient />
        </Suspense>
      </div>
    </div>
  );
}
