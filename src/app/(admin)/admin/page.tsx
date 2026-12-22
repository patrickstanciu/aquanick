import Link from 'next/link';

import { requireAdmin } from '@/lib/auth';
import { getCatalog } from '@/lib/catalog';
import { dateTime, lei } from '@/lib/format';
import { STATUS_LABEL } from '@/lib/labels';
import { listReservations } from '@/lib/reservations';

export default async function Dashboard() {
  await requireAdmin();
  const [catalog, reservations] = await Promise.all([getCatalog(), listReservations()]);
  const fresh = reservations.filter((r) => r.status === 'noua');
  const visible = catalog.products.filter((p) => p.visible);
  const out = visible.filter((p) => !p.inStock).length;
  const noPhoto = visible.filter((p) => !p.images.length).length;

  return (
    <>
      <h1>Bună ziua!</h1>
      <p className="sub">
        Rezervările noi apar aici și pe e-mail. Produsele, prețurile și noutățile le schimbați din
        meniul din stânga; site-ul se actualizează imediat după salvare.
      </p>
      <div className="kpis">
        <Link className={`kpi${fresh.length ? ' hot' : ''}`} href="/admin/rezervari/">
          <b>{fresh.length}</b>
          <span>rezervări noi</span>
        </Link>
        <Link className="kpi" href="/admin/produse/">
          <b>{visible.length}</b>
          <span>produse pe site</span>
        </Link>
        <Link className="kpi" href="/admin/produse/?stoc=nu">
          <b>{out}</b>
          <span>fără stoc</span>
        </Link>
        <Link className="kpi" href="/admin/produse/?poza=nu">
          <b>{noPhoto}</b>
          <span>fără poză</span>
        </Link>
      </div>

      <div className="title-row">
        <h2>Ultimele rezervări</h2>
        <Link className="btn btn-brand btn-sm" href="/admin/produse/nou/">
          + Produs nou
        </Link>
      </div>
      {reservations.length ? (
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Când</th>
                <th>Client</th>
                <th>Produse</th>
                <th className="n">Total</th>
                <th>Stare</th>
              </tr>
            </thead>
            <tbody>
              {reservations.slice(0, 8).map((r) => (
                <tr key={r.id}>
                  <td>{dateTime(r.createdAt)}</td>
                  <td>
                    <Link href={`/admin/rezervari/${r.id}/`}>{r.name}</Link>
                    <small>{r.phone}</small>
                  </td>
                  <td>{r.lines.reduce((s, l) => s + l.qty, 0)} buc.</td>
                  <td className="n">
                    {lei(r.lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0))}
                  </td>
                  <td>
                    <span className={`st ${r.status}`}>{STATUS_LABEL[r.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="panel muted">
          Încă nu există rezervări. Când un client trimite o listă de pe site, o vedeți aici și
          primiți un e-mail.
        </p>
      )}
    </>
  );
}
