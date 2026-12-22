/** Public URL, used for canonical links, the sitemap and e-mails. */
export const SITE_URL = (process.env.SITE_URL ?? 'https://aquanick.ro').replace(/\/$/, '');

export const SITE_NAME = 'Aquanick';

/** Until launch the site must not be indexed: set SITE_INDEXABLE=1 on the production deploy. */
export const INDEXABLE = process.env.SITE_INDEXABLE === '1';
