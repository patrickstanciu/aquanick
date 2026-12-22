import Link from 'next/link';

import { phoneHref } from '@/lib/format';
import type { Category, Settings } from '@/lib/types';
import { Logo } from './Logo';

export function Footer({ settings, categories }: { settings: Settings; categories: Category[] }) {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ft">
          <div>
            <Logo inverted />
            <p>
              Singurul magazin dedicat exclusiv acvaristicii din Constanța. Pești, creveți, plante,
              hrană și echipamente.
            </p>
          </div>
          <div>
            <h2>Produse</h2>
            {categories.slice(0, 6).map((c) => (
              <Link key={c.slug} href={`/produse/${c.slug}/`}>
                {c.name}
              </Link>
            ))}
            <Link href="/produse/">Toate produsele</Link>
          </div>
          <div>
            <h2>Aquanick</h2>
            <Link href="/noutati/">Noutăți</Link>
            <Link href="/primul-acvariu/">Primul acvariu</Link>
            <Link href="/rezervare/">Lista de rezervare</Link>
            <Link href="/contact/">Contact</Link>
            <Link href="/confidentialitate/">Confidențialitate</Link>
          </div>
          <div>
            <h2>Contact</h2>
            <a href={phoneHref(settings.phone)}>{settings.phone}</a>
            {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
            <Link href="/contact/">
              {settings.address}, {settings.area}
            </Link>
            {settings.hours && <span>{settings.hours}</span>}
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noopener">
                Instagram
              </a>
            )}
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noopener">
                Facebook
              </a>
            )}
          </div>
        </div>
        <div className="fb">
          <span>© {new Date().getFullYear()} Aquanick · ELNIK FAN S.R.L. · CUI RO12796208</span>
          <span>
            Site realizat de{' '}
            <a href="https://technestlabs.ro" target="_blank" rel="noopener">
              Technest Labs
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
