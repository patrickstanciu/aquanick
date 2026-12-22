import 'server-only';

import { cache } from 'react';

import seed from '@/content/catalog.seed.json';
import { getJSON, setJSON } from './store';
import type { Catalog, Category, Product } from './types';

const KEY = 'catalog.json';
const seedCatalog = seed as unknown as Catalog & { importedAt: string };

let warned = false;

/**
 * The catalog: the products imported from the old WooCommerce shop until the first save in the
 * admin panel, then the version kept in Netlify Blobs.
 *
 * Read errors are thrown at runtime (a page rebuilt during a Blobs hiccup must not quietly fall
 * back to the old import and hide the shop's changes for an hour). Only during the build, when
 * Blobs may be unreachable, the seed is used.
 */
export const getCatalog = cache(async (): Promise<Catalog> => {
  try {
    const stored = await getJSON<Catalog>('content', KEY);
    return stored ?? { categories: seedCatalog.categories, products: seedCatalog.products };
  } catch (err) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw err;
    if (!warned)
      console.warn('catalog: Blobs unavailable during the build, using the seed:', String(err));
    warned = true;
    return { categories: seedCatalog.categories, products: seedCatalog.products };
  }
});

export async function saveCatalog(catalog: Catalog) {
  await setJSON('content', KEY, catalog);
}

/* ---------- helpers (pure, usable with any catalog) ---------- */

export function bySiblingOrder(a: Category, b: Category) {
  return a.order - b.order || a.name.localeCompare(b.name, 'ro');
}

export function topCategories(c: Catalog) {
  return c.categories.filter((x) => !x.parent).sort(bySiblingOrder);
}

export function childrenOf(c: Catalog, slug: string) {
  return c.categories.filter((x) => x.parent === slug).sort(bySiblingOrder);
}

export function findCategory(c: Catalog, slug: string) {
  return c.categories.find((x) => x.slug === slug) ?? null;
}

/** The category and its subcategories. */
export function categoryFamily(c: Catalog, slug: string) {
  return new Set([slug, ...c.categories.filter((x) => x.parent === slug).map((x) => x.slug)]);
}

export function visibleProducts(c: Catalog) {
  return c.products.filter((p) => p.visible);
}

export function productsIn(c: Catalog, slug: string) {
  const family = categoryFamily(c, slug);
  return visibleProducts(c).filter((p) => family.has(p.category));
}

export function findProduct(c: Catalog, slug: string): Product | null {
  return c.products.find((p) => p.slug === slug) ?? null;
}

/** Number of visible products per category, including subcategories for a parent. */
export function counts(c: Catalog) {
  const out = new Map<string, number>();
  for (const p of visibleProducts(c)) {
    out.set(p.category, (out.get(p.category) ?? 0) + 1);
    const parent = findCategory(c, p.category)?.parent;
    if (parent) out.set(parent, (out.get(parent) ?? 0) + 1);
  }
  return out;
}

/** The breadcrumb trail of a category: [parent, category] or [category]. */
export function trail(c: Catalog, slug: string): Category[] {
  const cat = findCategory(c, slug);
  if (!cat) return [];
  const parent = cat.parent ? findCategory(c, cat.parent) : null;
  return parent ? [parent, cat] : [cat];
}
