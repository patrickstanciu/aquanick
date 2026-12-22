import Image from 'next/image';
import Link from 'next/link';

import { requireAdmin } from '@/lib/auth';
import { bySiblingOrder, categoryFamily, getCatalog } from '@/lib/catalog';
import { priceLabel } from '@/lib/format';
import { toggleProduct } from '../actions';

const PER_PAGE = 50;

type Search = {
  q?: string;
  cat?: string;
  stoc?: string;
  poza?: string;
  vizibil?: string;
  p?: string;
  sters?: string;
};

function norm(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function Toggle({
  id,
  field,
  on,
  yes,
  no,
}: {
  id: string;
  field: string;
  on: boolean;
  yes: string;
  no: string;
}) {
  return (
    <form action={toggleProduct}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <button className={`tg${on ? ' yes' : ''}`} type="submit" title="Apasă ca să schimbi">
        {on ? yes : no}
      </button>
    </form>
  );
}

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const sp = await searchParams;
  const catalog = await getCatalog();
  const catName = Object.fromEntries(catalog.categories.map((c) => [c.slug, c.name]));
  const words = norm(sp.q ?? '')
    .split(/\s+/)
    .filter(Boolean);
  const family = sp.cat ? categoryFamily(catalog, sp.cat) : null;

  const list = catalog.products
    .filter((p) => !family || family.has(p.category))
    .filter((p) => !words.length || words.every((w) => norm(p.name).includes(w)))
    .filter((p) => (sp.stoc === 'nu' ? !p.inStock : true))
    .filter((p) => (sp.poza === 'nu' ? !p.images.length : true))
    .filter((p) => (sp.vizibil === 'nu' ? !p.visible : true))
    .sort((a, b) => a.name.localeCompare(b.name, 'ro'));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.p) || 1));
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const tops = catalog.categories.filter((c) => !c.parent).sort(bySiblingOrder);
  const qs = (n: number) => {
    const u = new URLSearchParams(
      Object.entries({ ...sp, p: String(n) }).filter(([k, v]) => v && k !== 'sters') as [
        string,
        string,
      ][],
    );
    return `?${u}`;
  };

  return (
    <>
      <div className="title-row">
        <h1>Produse</h1>
        <Link className="btn btn-brand btn-sm" href="/admin/produse/nou/">
          + Produs nou
        </Link>
      </div>
      <p className="sub">
        Apasă pe un produs ca să-i schimbi prețul, pozele sau descrierea. Butoanele din tabel
        schimbă direct stocul, vizibilitatea și „recomandat”.
      </p>
      {sp.sters && <p className="flash">Produsul a fost șters.</p>}
      <form className="filters" method="get">
        <input
          type="search"
          name="q"
          defaultValue={sp.q}
          placeholder="Caută după nume…"
          aria-label="Caută"
        />
        <select name="cat" defaultValue={sp.cat ?? ''} aria-label="Categorie">
          <option value="">Toate categoriile</option>
          {tops.map((t) => [
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>,
            ...catalog.categories
              .filter((c) => c.parent === t.slug)
              .sort(bySiblingOrder)
              .map((c) => (
                <option key={c.slug} value={c.slug}>
                  {'   '}– {c.name}
                </option>
              )),
          ])}
        </select>
        <select name="stoc" defaultValue={sp.stoc ?? ''} aria-label="Stoc">
          <option value="">Orice stoc</option>
          <option value="nu">Doar fără stoc</option>
        </select>
        <select name="poza" defaultValue={sp.poza ?? ''} aria-label="Poze">
          <option value="">Cu sau fără poză</option>
          <option value="nu">Doar fără poză</option>
        </select>
        <select name="vizibil" defaultValue={sp.vizibil ?? ''} aria-label="Vizibilitate">
          <option value="">Vizibile și ascunse</option>
          <option value="nu">Doar ascunse</option>
        </select>
        <button className="btn btn-line btn-sm" type="submit">
          Filtrează
        </button>
        {(sp.q || sp.cat || sp.stoc || sp.poza || sp.vizibil) && (
          <Link className="muted" href="/admin/produse/">
            Șterge filtrele
          </Link>
        )}
      </form>
      <p className="muted">{list.length} produse</p>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th aria-label="Poză" />
              <th>Produs</th>
              <th className="n">Preț</th>
              <th>Stoc</th>
              <th>Pe site</th>
              <th>Recomandat</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className={p.visible ? undefined : 'off'}>
                <td>
                  {p.images[0] ? (
                    <Image className="thumb" src={p.images[0]} alt="" width={44} height={44} />
                  ) : (
                    <span className="thumb" />
                  )}
                </td>
                <td>
                  <Link href={`/admin/produse/${p.id}/`}>{p.name}</Link>
                  <small>{catName[p.category] ?? p.category}</small>
                </td>
                <td className="n">{priceLabel(p) ?? '—'}</td>
                <td>
                  <Toggle id={p.id} field="inStock" on={p.inStock} yes="În stoc" no="Epuizat" />
                </td>
                <td>
                  <Toggle id={p.id} field="visible" on={p.visible} yes="Vizibil" no="Ascuns" />
                </td>
                <td>
                  <Toggle id={p.id} field="featured" on={p.featured} yes="Da" no="Nu" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav className="pager" aria-label="Pagini">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
            n === page ? (
              <span key={n} className="on">
                {n}
              </span>
            ) : (
              <Link key={n} href={qs(n)}>
                {n}
              </Link>
            ),
          )}
        </nav>
      )}
    </>
  );
}
