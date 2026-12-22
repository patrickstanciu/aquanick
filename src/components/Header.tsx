import Link from 'next/link';

import { phoneHref } from '@/lib/format';
import type { Settings } from '@/lib/types';
import { CartButton } from './cart';
import { Icon } from './icons';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';

export const NAV = [
  { href: '/produse/', label: 'Produse' },
  { href: '/produse/pesti-de-acvariu/', label: 'Pești' },
  { href: '/produse/plante-de-acvariu/', label: 'Plante' },
  { href: '/noutati/', label: 'Noutăți' },
  { href: '/primul-acvariu/', label: 'Primul acvariu' },
  { href: '/contact/', label: 'Contact' },
];

export function Header({ settings }: { settings: Settings }) {
  return (
    <>
      {settings.announcement.on && settings.announcement.text && (
        <div className="announce" role="status">
          {settings.announcement.text}
        </div>
      )}
      <div className="topbar">
        <div className="wrap">
          <div className="tb-l">
            <span>
              <Icon name="pin" />
              {settings.address}, {settings.area}
            </span>
            <a href={phoneHref(settings.phone)}>
              <Icon name="phone" />
              {settings.phone}
            </a>
            {settings.hours && (
              <span className="tb-hours">
                <Icon name="clock" />
                {settings.hours}
              </span>
            )}
          </div>
          {settings.instagram && (
            <a className="tb-r" href={settings.instagram} target="_blank" rel="noopener">
              Instagram @aquanick_petshop
            </a>
          )}
        </div>
      </div>
      <header className="hdr">
        <div className="wrap nav">
          <Logo />
          <nav className="menu" aria-label="Meniu principal">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="nav-r">
            <Link className="icon-btn" href="/produse/#cauta" aria-label="Caută în catalog">
              <Icon name="search" />
            </Link>
            <CartButton />
            <MobileMenu items={NAV} />
          </div>
        </div>
      </header>
    </>
  );
}
