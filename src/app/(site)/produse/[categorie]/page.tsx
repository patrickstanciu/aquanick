import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { CatalogBrowser } from '@/components/CatalogBrowser';
import { toCard } from '@/components/ProductCard';
import { childrenOf, counts, findCategory, getCatalog, productsIn, trail } from '@/lib/catalog';
import { blocks } from '@/lib/format';

export const revalidate = 3600;
// New categories added from the panel are rendered on first visit.
export const dynamicParams = true;

type Props = { params: Promise<{ categorie: string }> };

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.categories.map((c) => ({ categorie: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categorie } = await params;
  const catalog = await getCatalog();
  const cat = findCategory(catalog, categorie);
  if (!cat) return {};
  const n = productsIn(catalog, cat.slug).length;
  return {
    title: `${cat.name} – Constanța`,
    description: `${cat.name} la Aquanick Constanța: ${n} produse cu prețuri. Rezervi online și ridici din magazinul de pe str. B.P. Hașdeu nr. 61.`,
    alternates: { canonical: `/produse/${cat.slug}/` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { categorie } = await params;
  const catalog = await getCatalog();
  const cat = findCategory(catalog, categorie);
  if (!cat) notFound();
  const n = counts(catalog);
  const path = trail(catalog, cat.slug);
  const parent = cat.parent ? findCategory(catalog, cat.parent) : null;
  // Chips: the subcategories of the top category this page belongs to.
  const top = parent ?? cat;
  const subs = childrenOf(catalog, top.slug);
  const chips = subs.length
    ? [
        {
          href: `/produse/${top.slug}/`,
          label: `Toate (${top.name.toLowerCase()})`,
          count: n.get(top.slug) ?? 0,
        },
        ...subs.map((s) => ({
          href: `/produse/${s.slug}/`,
          label: s.name,
          count: n.get(s.slug) ?? 0,
        })),
      ]
    : [];
  const products = productsIn(catalog, cat.slug);

  return (
    <section className="page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Unde ești">
          <Link href="/">Acasă</Link> / <Link href="/produse/">Produse</Link>
          {path.map((c, i) => (
            <span key={c.slug}>
              {' / '}
              {i === path.length - 1 ? (
                <span>{c.name}</span>
              ) : (
                <Link href={`/produse/${c.slug}/`}>{c.name}</Link>
              )}
            </span>
          ))}
        </nav>
        <div className="page-head">
          <h1>{cat.name}</h1>
          {cat.description ? (
            blocks(cat.description).map((b, i) =>
              b.kind === 'p' ? (
                <p key={i} className="lead">
                  {b.text}
                </p>
              ) : null,
            )
          ) : (
            <p className="lead">
              {products.length} produse în magazinul din Constanța. Rezervi online, plătești și
              ridici din magazin.
            </p>
          )}
        </div>
        <CatalogBrowser
          products={products.map(toCard)}
          chips={chips.filter((c) => c.count > 0)}
          activeChip={`/produse/${cat.slug}/`}
          categoryNames={Object.fromEntries(catalog.categories.map((c) => [c.slug, c.name]))}
        />
      </div>
    </section>
  );
}
