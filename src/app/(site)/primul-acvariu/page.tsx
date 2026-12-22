import type { Metadata } from 'next';
import Link from 'next/link';

import { Icon } from '@/components/icons';
import { Planner } from '@/components/Planner';
import { phoneHref } from '@/lib/format';
import { getSettings } from '@/lib/settings';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Primul acvariu: ce îți trebuie ca să începi',
  description:
    'Alege tipul și volumul acvariului și vezi ce filtru, încălzitor, iluminare și teste îți trebuie. Te ajutăm să le alegi la Aquanick Constanța.',
  alternates: { canonical: '/primul-acvariu/' },
};

export default async function PlannerPage() {
  const settings = await getSettings();
  return (
    <section className="page dark-page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Unde ești">
          <Link href="/">Acasă</Link> / <span>Primul acvariu</span>
        </nav>
        <div className="page-head">
          <h1>
            Primul tău acvariu: <em>ce îți trebuie</em>?
          </h1>
          <p className="lead">
            Alege tipul de acvariu și volumul. Îți arătăm de ce echipamente ai nevoie, iar în
            magazin le potrivim împreună, după pești și plante.
          </p>
        </div>
        <Planner />
        <div className="more">
          <Link className="btn btn-coral" href="/produse/filtre-si-pompe-de-aer-acvariu/">
            Vezi filtrele și pompele <Icon name="arrow" />
          </Link>
          <a className="btn btn-ghost" href={phoneHref(settings.phone)}>
            <Icon name="phone" /> Sună pentru sfaturi
          </a>
        </div>
      </div>
    </section>
  );
}
