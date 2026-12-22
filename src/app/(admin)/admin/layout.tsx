import type { Metadata } from 'next';
import Link from 'next/link';

import '../../globals.css';
import './admin.css';

import { serif, sans } from '@/app/fonts';
import { Logo } from '@/components/Logo';
import { isAdmin } from '@/lib/auth';
import { listReservations } from '@/lib/reservations';
import { logout } from './actions';
import { AdminNav } from './AdminNav';

export const metadata: Metadata = {
  title: 'Panou de administrare – Aquanick',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await isAdmin();
  const fresh = admin
    ? (await listReservations().catch(() => [])).filter((r) => r.status === 'noua').length
    : 0;
  return (
    <html lang="ro" className={`${serif.variable} ${sans.variable}`}>
      <body className="adm-body">
        {admin ? (
          <div className="adm">
            <aside className="adm-side">
              <Logo href="/admin/" inverted />
              <AdminNav fresh={fresh} />
              <div className="spacer" />
              <Link className="site" href="/" target="_blank">
                Vezi site-ul ↗
              </Link>
              <form action={logout}>
                <button type="submit">Ieșire</button>
              </form>
            </aside>
            <main className="adm-main">{children}</main>
          </div>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
