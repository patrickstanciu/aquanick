import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AddToCart } from '@/components/cart';
import { Icon } from '@/components/icons';
import { ProductCard, toCard } from '@/components/ProductCard';
import { ProductGallery } from '@/components/ProductGallery';
import { findProduct, getCatalog, productsIn, trail } from '@/lib/catalog';
import { blocks, lei, phoneHref, priceLabel } from '@/lib/format';
import { getSettings } from '@/lib/settings';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.products.filter((p) => p.visible).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = findProduct(await getCatalog(), slug);
  if (!p || !p.visible) return {};
  const price = priceLabel(p);
  const desc = (p.summary || p.description.split('\n')[0] || '').slice(0, 140);
  return {
    title: p.name,
    description:
      `${desc}${desc ? ' ' : ''}${price ? `Preț: ${price}. ` : ''}Rezervi online, ridici din Aquanick Constanța.`.trim(),
    alternates: { canonical: `/produs/${p.slug}/` },
    openGraph: p.images[0] ? { images: [p.images[0]] } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()]);
  const p = findProduct(catalog, slug);
  if (!p || !p.visible) notFound();
  const path = trail(catalog, p.category);
  const price = priceLabel(p);
  const related = productsIn(catalog, p.category)
    .filter((x) => x.id !== p.id && x.inStock)
    .slice(0, 4);
  const catName = Object.fromEntries(catalog.categories.map((c) => [c.slug, c.name]));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.summary || p.description.slice(0, 300),
    image: p.images.map((src) => `${SITE_URL}${src}`),
    category: path.map((c) => c.name).join(' > '),
    ...(p.price != null && {
      offers: {
        '@type': 'Offer',
        price: p.price,
        priceCurrency: 'RON',
        availability: p.inStock
          ? 'https://schema.org/InStoreOnly'
          : 'https://schema.org/OutOfStock',
        url: `${SITE_URL}/produs/${p.slug}/`,
      },
    }),
  };

  return (
    <section className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="wrap">
        <nav className="crumbs" aria-label="Unde ești">
          <Link href="/">Acasă</Link> / <Link href="/produse/">Produse</Link>
          {path.map((c) => (
            <span key={c.slug}>
              {' / '}
              <Link href={`/produse/${c.slug}/`}>{c.name}</Link>
            </span>
          ))}
        </nav>
        <div className="prod">
          <ProductGallery images={p.images} name={p.name} />
          <div className="prod-info">
            {p.badge && <span className="badge inline">{p.badge}</span>}
            <h1>{p.name}</h1>
            {p.summary && <p className="lead">{p.summary}</p>}
            <div className="prod-price">
              {price ? <b>{price}</b> : <b className="ask">Preț în magazin</b>}
              <span className={p.inStock ? 'stock in' : 'stock out'}>
                {p.inStock ? 'În stoc' : 'Stoc epuizat'}
              </span>
            </div>
            {p.variants.length > 0 && (
              <ul className="variants">
                {p.variants.map((v) => (
                  <li key={v.name}>
                    <span>{v.name}</span>
                    <b>{v.price != null ? lei(v.price) : 'în magazin'}</b>
                  </li>
                ))}
              </ul>
            )}
            {p.inStock ? (
              <AddToCart product={toCard(p)} withQty />
            ) : (
              <a className="btn btn-brand" href={phoneHref(settings.phone)}>
                <Icon name="phone" /> Întreabă când revine
              </a>
            )}
            <ul className="how">
              <li>
                <Icon name="bag" /> Rezervi online, fără plată
              </li>
              <li>
                <Icon name="phone" /> Te sunăm să confirmăm stocul
              </li>
              <li>
                <Icon name="pin" /> Plătești și ridici din {settings.address}
              </li>
            </ul>
            {p.description && (
              <div className="prod-desc">
                <h2>Descriere</h2>
                {blocks(p.description).map((b, i) =>
                  b.kind === 'p' ? (
                    <p key={i}>{b.text}</p>
                  ) : (
                    <ul key={i}>
                      {b.items.map((it, j) => (
                        <li key={j}>{it}</li>
                      ))}
                    </ul>
                  ),
                )}
              </div>
            )}
          </div>
        </div>
        {related.length > 0 && (
          <div className="related">
            <h2>Din aceeași categorie</h2>
            <div className="grid">
              {related.map((x) => (
                <ProductCard key={x.id} p={toCard(x)} categoryName={catName[x.category]} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
