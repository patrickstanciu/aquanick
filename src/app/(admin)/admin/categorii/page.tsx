import Link from 'next/link';

import { requireAdmin } from '@/lib/auth';
import { bySiblingOrder, counts, getCatalog } from '@/lib/catalog';
import type { Category } from '@/lib/types';
import { deleteCategory, saveCategory } from '../actions';
import { Submit } from '../Submit';

const ERRORS: Record<string, string> = {
  nume: 'Scrie numele categoriei.',
  folosita:
    'Categoria are produse sau subcategorii. Mută-le întâi în altă categorie, apoi o poți șterge.',
};

function Row({ c, tops, count }: { c: Category; tops: Category[]; count: number }) {
  return (
    <div className={`catrow${c.parent ? ' child' : ''}`}>
      <form action={saveCategory} id={`f-${c.slug}`} style={{ display: 'contents' }}>
        <input type="hidden" name="slug" value={c.slug} />
        <label className="fld">
          {c.parent ? 'Subcategorie' : 'Categorie principală'} ·{' '}
          <Link href={`/admin/produse/?cat=${c.slug}`}>{count} produse</Link>
          <input name="name" defaultValue={c.name} required maxLength={80} />
        </label>
        <label className="fld">
          Face parte din
          <select name="parent" defaultValue={c.parent ?? ''}>
            <option value="">— (principală)</option>
            {tops
              .filter((t) => t.slug !== c.slug)
              .map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
          </select>
        </label>
        <label className="fld">
          Ordine
          <input name="order" type="number" min={0} max={999} defaultValue={c.order} />
        </label>
        <Submit className="btn btn-line btn-sm" busy="…">
          Salvează
        </Submit>
        <details>
          <summary>Descriere pe pagina categoriei și ștergere</summary>
          <label className="fld" style={{ marginTop: 8 }}>
            Descriere <span className="muted">(opțional, apare sub titlu)</span>
            <textarea
              name="description"
              rows={3}
              defaultValue={c.description}
              maxLength={1500}
              form={`f-${c.slug}`}
            />
          </label>
        </details>
      </form>
      {count === 0 && (
        <form action={deleteCategory} style={{ gridColumn: '1 / -1' }}>
          <input type="hidden" name="slug" value={c.slug} />
          <Submit className="btn btn-danger btn-sm" busy="Se șterge…">
            Șterge categoria goală
          </Submit>
        </form>
      )}
    </div>
  );
}

export default async function CategoriesAdmin({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; e?: string }>;
}) {
  await requireAdmin();
  const [sp, catalog] = await Promise.all([searchParams, getCatalog()]);
  const n = counts(catalog);
  const all = new Map<string, number>();
  for (const p of catalog.products) all.set(p.category, (all.get(p.category) ?? 0) + 1);
  const tops = catalog.categories.filter((c) => !c.parent).sort(bySiblingOrder);

  return (
    <>
      <h1>Categorii</h1>
      <p className="sub">
        Ordinea e cea din meniu și de pe prima pagină (numărul mai mic apare primul). Adresa unei
        categorii nu se schimbă când îi schimbi numele, ca linkurile vechi să meargă în continuare.
      </p>
      {sp.ok && <p className="flash">Salvat.</p>}
      {sp.e && ERRORS[sp.e] && <p className="flash bad">{ERRORS[sp.e]}</p>}

      <div className="panel">
        <h2 style={{ marginTop: 0 }}>Categorie nouă</h2>
        <form action={saveCategory} className="cols3">
          <label className="fld">
            Nume
            <input name="name" required maxLength={80} />
          </label>
          <label className="fld">
            Face parte din
            <select name="parent" defaultValue="">
              <option value="">— (principală)</option>
              {tops.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <div className="fld">
            &nbsp;
            <Submit className="btn btn-brand" busy="Se adaugă…">
              Adaugă
            </Submit>
          </div>
        </form>
      </div>

      <div className="panel">
        {tops.map((t) => (
          <div key={t.slug}>
            <Row c={t} tops={tops} count={all.get(t.slug) ?? 0} />
            {catalog.categories
              .filter((c) => c.parent === t.slug)
              .sort(bySiblingOrder)
              .map((c) => (
                <Row key={c.slug} c={c} tops={tops} count={all.get(c.slug) ?? 0} />
              ))}
            <p className="muted" style={{ fontSize: 13, margin: '6px 0 14px' }}>
              Total pe site în „{t.name}”: {n.get(t.slug) ?? 0} produse
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
