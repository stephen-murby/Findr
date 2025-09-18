import './globals.css';

import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { getServerSession } from 'next-auth';

import { AppProviders } from '@/components/layout/providers';
import { authOptions } from '@/lib/auth';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Findr | Discover events around you',
  description: 'Find and share events with a map-first social experience.',
  manifest: '/manifest.json',
  themeColor: '#2563eb',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png'
  },
  openGraph: {
    title: 'Findr',
    description: 'Discover live music, craft fairs, sports and more.',
    url: 'https://findr.local',
    siteName: 'Findr',
    locale: 'en_GB',
    type: 'website'
  }
};

export const viewport: Viewport = {
  themeColor: '#2563eb'
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <AppProviders session={session}>
          <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
              <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
                <Link href="/" className="text-lg font-semibold text-primary">
                  Findr
                </Link>
                <nav className="flex items-center gap-4 text-sm text-slate-200">
                  <Link href="/events/new" className="rounded-full bg-primary px-4 py-2 font-medium text-white">
                    Create event
                  </Link>
                  <Link href="/profile" className="rounded-full border border-slate-700 px-4 py-2">
                    Profile
                  </Link>
                </nav>
              </div>
            </header>
            <main className="flex-1">{children}</main>
            <footer className="border-t border-slate-800 bg-slate-950/60 text-center text-xs text-slate-400">
              <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                <p>© {new Date().getFullYear()} Findr. Built for discovery.</p>
                <Link href="/offline" className="hover:text-primary">
                  Offline support
                </Link>
              </div>
            </footer>
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
