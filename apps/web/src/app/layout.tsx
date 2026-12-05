import { Manrope } from 'next/font/google';
import type { Metadata, Viewport } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import { PwaRegister } from '../components/pwa-register';
import { SiteShell } from '../components/site-shell';
import { auth } from '../server/identity/auth';
import { flightSandboxEnabled, publicFlightPreview } from '../server/flights/config';
import './globals.css';

export const dynamic = 'force-dynamic';

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Atiora Trials',
    template: '%s · Atiora Trials',
  },
  description: 'Extraordinary stays, unforgettable places and journeys shaped around you.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'Atiora Trials',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/atiora-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/atiora-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/atiora-192.png', sizes: '192x192', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b2e26',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = publicFlightPreview() ? null : await auth();
  const fontVars = {
    '--travel-font-display': 'var(--font-body), system-ui, sans-serif',
    '--travel-font-body': 'var(--font-body), system-ui, sans-serif',
  } as CSSProperties;

  return (
    <html lang="en-NZ" className={body.variable}>
      <body style={fontVars}>
        <PwaRegister />
        <SiteShell
          signedIn={Boolean(session?.user)}
          showFlightTrial={flightSandboxEnabled()}
          preview={publicFlightPreview()}
        >
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
