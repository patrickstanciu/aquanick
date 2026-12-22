import type { Metadata } from 'next';
import Link from 'next/link';

import { MapBlock } from '@/components/MapBlock';
import { getSettings } from '@/lib/settings';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Contact și program',
  description:
    'Aquanick, magazin de acvaristică: str. B.P. Hașdeu nr. 61, zona Dacia, Constanța. Telefon 0740 491 615.',
  alternates: { canonical: '/contact/' },
};

export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <section className="page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Unde ești">
          <Link href="/">Acasă</Link> / <span>Contact</span>
        </nav>
        <MapBlock settings={settings} heading="h1" />
      </div>
    </section>
  );
}
