import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth';
import { dateTime, lei, phoneHref } from '@/lib/format';
import { STATUS_LABEL } from '@/lib/labels';
import { getReservation } from '@/lib/reservations';
import type { ReservationStatus } from '@/lib/types';
import { updateReservation } from '../../actions';
import { Submit } from '../../Submit';

export default async function ReservationDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string }>;
}) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const r = await getReservation(id);
  if (!r) notFound();
  const total = r.lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0);
  const unknown = r.lines.some((l) => l.price == null);

  return (
    <>
      <p className="muted">
        <Link href="/admin/rezervari/">← Rezervări</Link>
      </p>
      <div className="title-row">
        <h1>{r.name}</h1>
        <span className={`st ${r.status}`}>{STATUS_LABEL[r.status]}</span>
      </div>
      <p className="sub">
        Trimisă {dateTime(r.createdAt)} · cod {r.id.split('-').pop()}
      </p>
      {sp.ok && <p className="flash">Salvat.</p>}
      <div className="form-grid">
        <div>
          <div className="tbl-wrap">
            <table className="tbl lines-tbl">
              <thead>
                <tr>
                  <th>Produs</th>
                  <th className="n">Buc.</th>
                  <th className="n">Preț</th>
                  <th className="n">Total</th>
                </tr>
              </thead>
              <tbody>
                {r.lines.map((l, i) => (
                  <tr key={i}>
                    <td>
                      <Link href={`/admin/produse/${l.productId}/`}>{l.name}</Link>
                      {l.variant && <small>{l.variant}</small>}
                    </td>
                    <td className="n">{l.qty}</td>
                    <td className="n">{l.price != null ? lei(l.price) : 'în magazin'}</td>
                    <td className="n">{l.price != null ? lei(l.price * l.qty) : '—'}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={3}>
                    <b>Total</b>
                    {unknown && <small>plus produsele cu preț în magazin</small>}
                  </td>
                  <td className="n">
                    <b>{lei(total)}</b>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
            Prețurile sunt cele de pe site din momentul rezervării.
          </p>
        </div>
        <div>
          <div className="panel">
            <p style={{ margin: '0 0 6px' }}>
              <b>Telefon:</b> <a href={phoneHref(r.phone)}>{r.phone}</a>
            </p>
            {r.email && (
              <p style={{ margin: '0 0 6px' }}>
                <b>E-mail:</b> <a href={`mailto:${r.email}`}>{r.email}</a>
              </p>
            )}
            {r.message && (
              <p style={{ margin: '10px 0 0' }}>
                <b>Mesaj:</b> {r.message}
              </p>
            )}
            <a className="btn btn-brand btn-sm" href={phoneHref(r.phone)} style={{ marginTop: 14 }}>
              Sună clientul
            </a>
          </div>
          <form action={updateReservation} className="panel">
            <input type="hidden" name="id" value={r.id} />
            <label className="fld">
              Stare
              <select name="status" defaultValue={r.status}>
                {(Object.keys(STATUS_LABEL) as ReservationStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </label>
            <label className="fld">
              Notițe interne
              <textarea
                name="note"
                rows={4}
                defaultValue={r.note}
                placeholder="ex. vine sâmbătă dimineață; neonii mai vin marți"
              />
            </label>
            <Submit className="btn btn-brand" busy="Se salvează…">
              Salvează
            </Submit>
          </form>
        </div>
      </div>
    </>
  );
}
