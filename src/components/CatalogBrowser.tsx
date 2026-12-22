'use client';

import Link from 'next/link';
import { useDeferredValue, useMemo, useState } from 'react';

import { Icon } from './icons';
import { ProductCard, type CardProduct } from './ProductCard';

type Sort = 'nume' | 'pret-asc' | 'pret-desc';
const PAGE = 24;

function norm(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function CatalogBrowser({
  products,
  chips,
  activeChip,
  categoryNames,
  autoFocus = false,
}: {
  products: CardProduct[];
  /** Links shown as filter chips: top categories on /produse/, subcategories on a category page. */
  chips: { href: string; label: string; count: number }[];
  activeChip?: string;
  categoryNames: Record<string, string>;
  autoFocus?: boolean;
}) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('nume');
  const [onlyStock, setOnlyStock] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const dq = useDeferredValue(q);

  const list = useMemo(() => {
    const words = norm(dq).split(/\s+/).filter(Boolean);
    const out = products.filter(
      (p) =>
        (!onlyStock || p.inStock) &&
        words.every((w) =>
          norm(
            `${p.name} ${categoryNames[p.category] ?? ''} ${p.variants.map((v) => v.name).join(' ')}`,
          ).includes(w),
        ),
    );
    if (sort === 'pret-asc') out.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    else if (sort === 'pret-desc') out.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    else out.sort((a, b) => a.name.localeCompare(b.name, 'ro'));
    return out;
  }, [products, dq, sort, onlyStock, categoryNames]);

  return (
    <div className="catalog">
      {chips.length > 0 && (
        <nav className="tabs" aria-label="Categorii">
          {chips.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className={c.href === activeChip ? 'on' : undefined}
              aria-current={c.href === activeChip ? 'page' : undefined}
            >
              {c.label}
              <small>{c.count}</small>
            </Link>
          ))}
        </nav>
      )}
      <div className="toolbar" id="cauta">
        <label className="search">
          <Icon name="search" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setShown(PAGE);
            }}
            placeholder="Caută: neon, filtru, JBL, Ludwigia…"
            aria-label="Caută în catalog"
            autoFocus={autoFocus}
          />
        </label>
        <div className="tool-r">
          <label className="check">
            <input
              type="checkbox"
              checked={onlyStock}
              onChange={(e) => setOnlyStock(e.target.checked)}
            />{' '}
            Doar în stoc
          </label>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Ordonează"
          >
            <option value="nume">Alfabetic</option>
            <option value="pret-asc">Preț crescător</option>
            <option value="pret-desc">Preț descrescător</option>
          </select>
        </div>
      </div>
      <p className="found" aria-live="polite">
        {list.length} {list.length === 1 ? 'produs' : 'produse'}
        {dq ? ` pentru „${dq}”` : ''}
      </p>
      {list.length ? (
        <div className="grid">
          {list.slice(0, shown).map((p, i) => (
            <ProductCard
              key={p.id}
              p={p}
              categoryName={categoryNames[p.category]}
              priority={i < 4}
            />
          ))}
        </div>
      ) : (
        <p className="empty">
          Nu am găsit nimic{dq ? ` pentru „${dq}”` : ''}. Sună-ne: poate e în acvariile din magazin
          și n-a ajuns încă pe site.
        </p>
      )}
      {shown < list.length && (
        <div className="more">
          <button
            className="btn btn-line"
            type="button"
            onClick={() => setShown((s) => s + PAGE * 2)}
          >
            Arată mai multe ({list.length - shown})
          </button>
        </div>
      )}
    </div>
  );
}
