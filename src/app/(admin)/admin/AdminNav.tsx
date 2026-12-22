'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { href: '/admin/', label: 'Prima pagină', exact: true },
  { href: '/admin/rezervari/', label: 'Rezervări' },
  { href: '/admin/produse/', label: 'Produse' },
  { href: '/admin/categorii/', label: 'Categorii' },
  { href: '/admin/noutati/', label: 'Noutăți' },
  { href: '/admin/setari/', label: 'Contact și anunț' },
];

export function AdminNav({ fresh }: { fresh: number }) {
  const path = usePathname();
  return (
    <nav className="adm-nav" aria-label="Panou">
      {ITEMS.map((i) => {
        const on = i.exact ? path === i.href : path.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            className={on ? 'on' : undefined}
            aria-current={on ? 'page' : undefined}
          >
            {i.label}
            {i.href === '/admin/rezervari/' && fresh > 0 && <span className="pill">{fresh}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
