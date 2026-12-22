import type { MetadataRoute } from 'next';

import { getCatalog } from '@/lib/catalog';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  const pages = [
    '/',
    '/produse/',
    '/noutati/',
    '/primul-acvariu/',
    '/contact/',
    '/confidentialitate/',
  ];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}` })),
    ...catalog.categories.map((c) => ({ url: `${SITE_URL}/produse/${c.slug}/` })),
    ...catalog.products
      .filter((p) => p.visible)
      .map((p) => ({ url: `${SITE_URL}/produs/${p.slug}/`, lastModified: p.updatedAt })),
  ];
}
