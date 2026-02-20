import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/Providers';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://spiritfoot.netlify.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'SpiritFoot — Scores en direct',
    template: '%s | SpiritFoot',
  },
  description:
    'Scores en direct, résultats et classements des championnats européens. Premier League, La Liga, Serie A, Bundesliga, Ligue 1 et plus.',
  keywords: [
    'football',
    'scores en direct',
    'résultats football',
    'Premier League',
    'La Liga',
    'Serie A',
    'Bundesliga',
    'Ligue 1',
    'Champions League',
    'classement football',
  ],
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: SITE_URL,
    siteName: 'SpiritFoot',
    title: 'SpiritFoot — Scores en direct',
    description: 'Scores en direct, résultats et classements des championnats européens.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'SpiritFoot' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SpiritFoot — Scores en direct',
    description: 'Scores en direct, résultats et classements des championnats européens.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="dark" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1" id="main-content">
              {children}
            </main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
