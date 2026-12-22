import Image from 'next/image';
import Link from 'next/link';

import { requireAdmin } from '@/lib/auth';
import { shortDate } from '@/lib/format';
import { getPosts } from '@/lib/posts';

export default async function PostsAdmin({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; sters?: string }>;
}) {
  await requireAdmin();
  const [sp, posts] = await Promise.all([searchParams, getPosts()]);
  const list = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <div className="title-row">
        <h1>Noutăți</h1>
        <Link className="btn btn-brand btn-sm" href="/admin/noutati/nou/">
          + Noutate nouă
        </Link>
      </div>
      <p className="sub">
        Stoc nou, specii rare, oferte. Ultimele trei apar pe prima pagină, iar toate apar pe pagina
        „Noutăți”.
      </p>
      {sp.ok && <p className="flash">Salvat.</p>}
      {sp.sters && <p className="flash">Noutatea a fost ștearsă.</p>}
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th aria-label="Poză" />
              <th>Titlu</th>
              <th>Data</th>
              <th>Pe site</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className={p.visible ? undefined : 'off'}>
                <td>
                  {p.image ? (
                    <Image className="thumb" src={p.image} alt="" width={44} height={44} />
                  ) : null}
                </td>
                <td>
                  <Link href={`/admin/noutati/${p.id}/`}>{p.title}</Link>
                  <small>{p.text.slice(0, 90)}…</small>
                </td>
                <td>{shortDate(p.date)}</td>
                <td>{p.visible ? 'Vizibilă' : 'Ascunsă'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
