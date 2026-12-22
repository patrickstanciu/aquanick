import Image from 'next/image';
import Link from 'next/link';

import { priceLabel } from '@/lib/format';
import type { Product } from '@/lib/types';
import { AddToCart } from './cart';
import { Icon } from './icons';

/** The fields a card needs; also what the client-side catalog receives (no descriptions). */
export type CardProduct = Pick<
  Product,
  'id' | 'slug' | 'name' | 'category' | 'price' | 'variants' | 'summary' | 'inStock' | 'badge'
> & {
  image: string | null;
};

export function toCard(p: Product): CardProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    price: p.price,
    variants: p.variants,
    summary: p.summary,
    inStock: p.inStock,
    badge: p.badge,
    image: p.images[0] ?? null,
  };
}

export function ProductCard({
  p,
  categoryName,
  priority = false,
}: {
  p: CardProduct;
  categoryName?: string;
  priority?: boolean;
}) {
  const price = priceLabel(p);
  return (
    <article className="p">
      <Link className="p-img" href={`/produs/${p.slug}/`} tabIndex={-1} aria-hidden="true">
        {p.image ? (
          <Image
            src={p.image}
            alt=""
            fill
            sizes="(max-width: 600px) 50vw, (max-width: 1100px) 33vw, 290px"
            priority={priority}
          />
        ) : (
          <span className="ph">
            <Icon name="fish" />
          </span>
        )}
        {p.badge && <span className="badge">{p.badge}</span>}
        {!p.inStock && <span className="badge out">Stoc epuizat</span>}
      </Link>
      <div className="p-body">
        {categoryName && <span className="lat">{categoryName}</span>}
        <h3>
          <Link href={`/produs/${p.slug}/`}>{p.name}</Link>
        </h3>
        <div className="p-foot">
          {price ? (
            <span className="price">{price}</span>
          ) : (
            <span className="price ask">Preț în magazin</span>
          )}
          {p.inStock && <AddToCart product={p} />}
        </div>
      </div>
    </article>
  );
}
