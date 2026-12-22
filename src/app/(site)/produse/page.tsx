import type { Metadata } from 'next';

import Link from 'next/link';

import { CatalogBrowser } from '@/components/CatalogBrowser';
import { toCard } from '@/components/ProductCard';
import { counts, getCatalog, topCategories, visibleProducts } from '@/lib/catalog';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Produse pentru acvariu',
  description:
    'Toate produsele Aquanick: pești de acvariu, plante, hrană, filtre, tratarea apei, fertilizare și accesorii. Rezervi online și ridici din magazinul din Constanța.',
  alternates: { canonical: '/produse/' },
};

export default async function ProductsPage() {
  const catalog = await getCatalog();
  const n = counts(catalog);
  const products = visibleProducts(catalog);
  return (
    <section className="page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Unde ești">
          <Link href="/">Acasă</Link> / <span>Produse</span>
        </nav>
        <div className="page-head">
          <h1>
            Produse <em>pentru acvariu</em>
          </h1>
          <p className="lead">
            Rezervi online și ridici din magazinul din Constanța. Nu plătești nimic până nu vii la
            noi.
          </p>
        </div>
        <CatalogBrowser
          products={products.map(toCard)}
          chips={[
            { href: '/produse/', label: 'Toate', count: products.length },
            ...topCategories(catalog).map((c) => ({
              href: `/produse/${c.slug}/`,
              label: c.name,
              count: n.get(c.slug) ?? 0,
            })),
          ]}
          activeChip="/produse/"
          categoryNames={Object.fromEntries(catalog.categories.map((c) => [c.slug, c.name]))}
        />
      </div>
    </section>
  );
}
