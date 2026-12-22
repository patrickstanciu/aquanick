import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth';
import { bySiblingOrder, getCatalog } from '@/lib/catalog';
import { deleteProduct } from '../../actions';
import { Submit } from '../../Submit';
import { ProductForm } from '../ProductForm';

const ERRORS: Record<string, string> = {
  nume: 'Scrie numele produsului.',
  categorie: 'Alege o categorie.',
};

export default async function EditProduct({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; e?: string }>;
}) {
  await requireAdmin();
  const [{ id }, sp, catalog] = await Promise.all([params, searchParams, getCatalog()]);
  const isNew = id === 'nou';
  const product = isNew ? null : (catalog.products.find((p) => p.id === id) ?? null);
  if (!isNew && !product) notFound();
  const categories = catalog.categories
    .filter((c) => !c.parent)
    .sort(bySiblingOrder)
    .map((top) => ({
      top,
      children: catalog.categories.filter((c) => c.parent === top.slug).sort(bySiblingOrder),
    }));

  return (
    <>
      <p className="muted">
        <Link href="/admin/produse/">← Produse</Link>
      </p>
      <h1>{product ? product.name : 'Produs nou'}</h1>
      <p className="sub">
        {product
          ? `Ultima modificare: ${new Date(product.updatedAt).toLocaleString('ro-RO', { timeZone: 'Europe/Bucharest' })}`
          : 'Completează numele, categoria și prețul. Restul se poate adăuga oricând.'}
      </p>
      {sp.ok && <p className="flash">Salvat. Modificarea apare pe site în câteva secunde.</p>}
      {sp.e && ERRORS[sp.e] && <p className="flash bad">{ERRORS[sp.e]}</p>}
      <ProductForm key={product?.updatedAt ?? 'nou'} product={product} categories={categories} />
      {product && (
        <form action={deleteProduct} className="panel" style={{ marginTop: 30 }}>
          <input type="hidden" name="id" value={product.id} />
          <h2 style={{ marginTop: 0 }}>Șterge produsul</h2>
          <p className="muted">
            Dacă produsul doar lipsește temporar, debifează „În stoc” sau „Vizibil pe site” în loc
            să-l ștergi. Ștergerea nu se poate anula.
          </p>
          <label className="checks" style={{ marginBottom: 12 }}>
            <span style={{ display: 'flex', gap: 10 }}>
              <input type="checkbox" required /> Da, vreau să șterg definitiv acest produs
            </span>
          </label>
          <Submit className="btn btn-danger btn-sm" busy="Se șterge…">
            Șterge definitiv
          </Submit>
        </form>
      )}
    </>
  );
}
