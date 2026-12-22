import type { Metadata, Viewport } from 'next';

import '../globals.css';

import { serif, sans } from '@/app/fonts';
import { CartDrawer, CartProvider } from '@/components/cart';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { getCatalog, topCategories } from '@/lib/catalog';
import { getSettings } from '@/lib/settings';
import { INDEXABLE, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Aquanick – magazin de acvaristică în Constanța',
    template: '%s | Aquanick Constanța',
  },
  description:
    'Aquanick, singurul magazin dedicat exclusiv acvaristicii din Constanța: peste 100 de specii de pești, creveți, plante naturale, hrană, tratamente și echipamente. Str. B.P. Hașdeu nr. 61, zona Dacia.',
  applicationName: SITE_NAME,
  openGraph: {
    siteName: SITE_NAME,
    locale: 'ro_RO',
    type: 'website',
    images: ['/img/site/carasi-ryukin-oranda.jpg'],
  },
  robots: INDEXABLE ? undefined : { index: false, follow: false },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = { themeColor: '#06161f' };

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, catalog] = await Promise.all([getSettings(), getCatalog()]);
  return (
    <html lang="ro" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <a className="skip" href="#continut">
          Sari la conținut
        </a>
        <CartProvider>
          <Header settings={settings} />
          <main id="continut">{children}</main>
          <Footer settings={settings} categories={topCategories(catalog)} />
          <CartDrawer holdHours={settings.holdHours} />
        </CartProvider>
      </body>
    </html>
  );
}
