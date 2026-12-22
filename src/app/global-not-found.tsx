import type { Metadata } from 'next';
import Link from 'next/link';

import './globals.css';

import { serif, sans } from './fonts';

export const metadata: Metadata = {
  title: 'Pagina nu există – Aquanick',
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="ro" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <section className="hero nf">
          <div className="wrap">
            <span className="kicker">404</span>
            <h1>
              Pagina nu există <em>sau a fost mutată</em>.
            </h1>
            <p className="lead">
              Poate produsul nu mai e pe site sau adresa are o greșeală. Caută-l în catalog sau
              sună-ne.
            </p>
            <div className="hero-ctas">
              <Link className="btn btn-coral" href="/produse/">
                Vezi produsele
              </Link>
              <Link className="btn btn-ghost" href="/">
                Prima pagină
              </Link>
            </div>
          </div>
        </section>
      </body>
    </html>
  );
}
