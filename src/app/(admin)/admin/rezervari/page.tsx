import Link from 'next/link';

import { requireAdmin } from '@/lib/auth';
import { dateTime, lei } from '@/lib/format';
import { STATUS_LABEL } from '@/lib/labels';
import { listReservations } from '@/lib/reservations';
import type { ReservationStatus } from '@/lib/types';

export default async function ReservationsAdmin({
  searchParams,
}: {
  searchParams: Promise<{ stare?: string }>;
}) {
  await requireAdmin();
  const [{ stare }, all] = await Promise.all([searchParams, listReservations()]);
  const list = stare ? all.filter((r) => r.status === stare) : all;
  const tabs: (ReservationStatus | '')[] = ['', 'noua', 'confirmata', 'ridicata', 'anulata'];

  return (
    <>
      <h1>Rezervări</h1>
      <p className="sub">
        Sună clientul, confirmă stocul și schimbă starea rezervării. Când clientul ridică produsele,
        marchează rezervarea „Ridicată”.
      </p>
      <nav className="filters" aria-label="Stare">
        {tabs.map((t) => (
          <Link
            key={t}
            className={`tg${(stare ?? '') === t ? ' yes' : ''}`}
            href={t ? `?stare=${t}` : '?'}
          >
            {t ? STATUS_LABEL[t] : 'Toate'} (
            {t ? all.filter((r) => r.status === t).length : all.length})
          </Link>
        ))}
      </nav>
      {list.length ? (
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
              {list.map((r) => (
                <tr key={r.id}>
                  <td>{dateTime(r.createdAt)}</td>
                  <td>
                    <Link href={`/admin/rezervari/${r.id}/`}>{r.name}</Link>
                    <small>{r.phone}</small>
                  </td>
                  <td>
                    {r.lines
                      .slice(0, 2)
                      .map((l) => `${l.qty} × ${l.name}`)
                      .join(', ')}
                    {r.lines.length > 2 && <small>+ încă {r.lines.length - 2}</small>}
                  </td>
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
        <p className="panel muted">Nicio rezervare aici.</p>
      )}
    </>
  );
}
