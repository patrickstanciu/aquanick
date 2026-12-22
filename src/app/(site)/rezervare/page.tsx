import type { Metadata } from 'next';
import Link from 'next/link';

import { ReservationForm } from '@/components/ReservationForm';
import { getSettings } from '@/lib/settings';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Lista de rezervare',
  robots: { index: false, follow: true },
  alternates: { canonical: '/rezervare/' },
};

export default async function ReservationPage() {
  const settings = await getSettings();
  return (
    <section className="page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Unde ești">
          <Link href="/">Acasă</Link> / <span>Rezervare</span>
        </nav>
        <div className="page-head">
          <h1>
            Lista de <em>rezervare</em>
          </h1>
          <p className="lead">
            Trimite lista și te sunăm să confirmăm stocul. Plătești și ridici produsele din magazin,
            de pe {settings.address}.
          </p>
        </div>
        <ReservationForm holdHours={settings.holdHours} phone={settings.phone} />
      </div>
    </section>
  );
}
