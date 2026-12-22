// Imports the products, categories and photos from the old WooCommerce shop (aquanick.ro)
// through its public Store API, into src/content/catalog.seed.json and public/img/.
//
//   npm run import:woo            # products + photos (photos already downloaded are skipped)
//   npm run import:woo -- --fresh # downloads every photo again
//
// The seed is what the site shows until the first save in the admin panel; after that the
// catalog lives in Netlify Blobs and this file is only the starting point.

import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const BASE = 'https://aquanick.ro/wp-json/wc/store/v1';
const ROOT = path.resolve(import.meta.dirname, '..');
const IMG_DIR = path.join(ROOT, 'public/img/produse');
const CAT_DIR = path.join(ROOT, 'public/img/categorii');
const OUT = path.join(ROOT, 'src/content/catalog.seed.json');
const FRESH = process.argv.includes('--fresh');

const UA = { 'User-Agent': 'aquanick-site-import/1.0' };

async function json(url) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: UA });
    if (res.ok) return res.json();
    if (attempt >= 3) throw new Error(`${res.status} ${url}`);
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}

const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '„',
  deg: '°',
  times: '×',
  bdquo: '„',
};
function decode(s) {
  return (
    s
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
      // Romanian: cedilla ş/ţ → comma-below ș/ț
      .replace(/ş/g, 'ș')
      .replace(/Ş/g, 'Ș')
      .replace(/ţ/g, 'ț')
      .replace(/Ţ/g, 'Ț')
  );
}

/** WooCommerce HTML → plain text: paragraphs separated by a blank line, list items as "- ". */
function htmlToText(html) {
  if (!html) return '';
  let t = html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<\/(p|div|h\d|ul|ol|tr|table)>/gi, '\n\n')
    .replace(/<\/t[dh]>/gi, ' ')
    .replace(/<[^>]+>/g, '');
  t = decode(t)
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return t;
}

const CAT_NAMES = {
  'pesti-de-acvariu': 'Pești de acvariu',
  'plante-de-acvariu': 'Plante de acvariu',
  'hrana-pesti-de-acvariu': 'Hrană pentru pești',
  'filtre-si-pompe-de-aer-acvariu': 'Filtrare și pompe',
  'accesorii-pentru-acvariu': 'Accesorii acvariu',
  fertilizare: 'Fertilizare',
  'tratare-apa': 'Tratarea apei',
  medicamente: 'Medicamente',
  'incalzire-racire-apa-acvariu': 'Încălzire și răcire',
  'ingrijire-apa-acvariu': 'Bacterii și condiționatori',
  'suport-lampi-cablu-sus': 'Suporturi și cabluri pentru lămpi',
  'furtunuri-robineti-ventuze': 'Furtunuri, robineți și ventuze',
};
// Top-level order on the site.
const TOP_ORDER = [
  'pesti-de-acvariu',
  'plante-de-acvariu',
  'hrana-pesti-de-acvariu',
  'filtre-si-pompe-de-aer-acvariu',
  'tratare-apa',
  'fertilizare',
  'accesorii-pentru-acvariu',
  'incalzire-racire-apa-acvariu',
  'medicamente',
];

function slugify(s) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function saveImage(url, file, max) {
  if (!FRESH && (await exists(file))) return true;
  try {
    const res = await fetch(url, { headers: UA });
    if (!res.ok) throw new Error(String(res.status));
    const buf = Buffer.from(await res.arrayBuffer());
    await sharp(buf)
      .rotate()
      .resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(file);
    return true;
  } catch (err) {
    console.warn('  photo failed:', url, String(err));
    return false;
  }
}

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) await fn(items[i++]);
    }),
  );
}

async function main() {
  await mkdir(IMG_DIR, { recursive: true });
  await mkdir(CAT_DIR, { recursive: true });

  console.log('Categories…');
  const rawCats = await json(`${BASE}/products/categories?per_page=100`);
  const byId = new Map(rawCats.map((c) => [c.id, c]));
  const categories = rawCats.map((c) => {
    const parent = c.parent ? (byId.get(c.parent)?.slug ?? null) : null;
    const top = !parent;
    return {
      slug: c.slug,
      name: CAT_NAMES[c.slug] ?? decode(c.name),
      parent,
      order: top ? TOP_ORDER.indexOf(c.slug) + 1 || 99 : 0,
      description: htmlToText(c.description ?? ''),
      image: null,
      _img: c.image?.src ?? null,
    };
  });
  // Subcategories: alphabetical inside their parent.
  for (const p of categories.filter((c) => !c.parent)) {
    categories
      .filter((c) => c.parent === p.slug)
      .sort((a, b) => a.name.localeCompare(b.name, 'ro'))
      .forEach((c, i) => (c.order = i + 1));
  }
  await pool(
    categories.filter((c) => c._img),
    4,
    async (c) => {
      const file = path.join(CAT_DIR, `${c.slug}.jpg`);
      if (await saveImage(c._img, file, 900)) c.image = `/img/categorii/${c.slug}.jpg`;
    },
  );
  categories.forEach((c) => delete c._img);

  console.log('Products…');
  const raw = [];
  for (let page = 1; ; page++) {
    const batch = await json(`${BASE}/products?per_page=100&page=${page}`);
    raw.push(...batch);
    if (batch.length < 100) break;
  }
  console.log(`  ${raw.length} products`);

  const used = new Set();
  const products = [];
  for (const p of raw) {
    let slug = p.slug || slugify(decode(p.name));
    while (used.has(slug)) slug += '-2';
    used.add(slug);
    const minor = p.prices.currency_minor_unit ?? 2;
    const toLei = (v) => (v === '' || v == null ? null : Number(v) / 10 ** minor);

    let variants = [];
    if (p.type === 'variable' && p.variations?.length) {
      for (const v of p.variations) {
        const vd = await json(`${BASE}/products/${v.id}`).catch(() => null);
        const label = v.attributes.map((a) => decode(a.value)).join(' / ');
        variants.push({
          name: label.replace(/-/g, ' '),
          price: vd ? toLei(vd.prices.price) : null,
        });
      }
      // Some variations come without attribute values; then the terms of the product's only
      // attribute are matched to the variations from the cheapest up (e.g. 2–3 cm, 3–5 cm).
      const terms =
        p.attributes?.length === 1 ? p.attributes[0].terms.map((t) => decode(t.name)) : [];
      if (variants.every((v) => !v.name) && terms.length === variants.length) {
        variants.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        variants.forEach((v, i) => (v.name = terms[i]));
      }
    }

    products.push({
      id: slug,
      slug,
      name: decode(p.name).replace(/\s+/g, ' ').trim(),
      category: p.categories[0]?.slug ?? 'altele',
      price: variants.length
        ? Math.min(...variants.map((v) => v.price ?? Infinity))
        : toLei(p.prices.price),
      variants,
      summary: htmlToText(p.short_description),
      description: htmlToText(p.description),
      images: [],
      _imgs: p.images.map((i) => i.src),
      inStock: p.is_in_stock,
      visible: true,
      featured: false,
      badge: '',
      wooId: p.id,
      updatedAt: new Date().toISOString(),
    });
  }

  console.log('Photos…');
  let done = 0;
  await pool(products, 6, async (p) => {
    const out = [];
    for (const [i, src] of p._imgs.entries()) {
      const name = i === 0 ? `${p.slug}.jpg` : `${p.slug}-${i + 1}.jpg`;
      if (await saveImage(src, path.join(IMG_DIR, name), 1000)) out.push(`/img/produse/${name}`);
    }
    p.images = out;
    delete p._imgs;
    if (++done % 50 === 0) console.log(`  ${done}/${products.length}`);
  });

  products.sort((a, b) => a.name.localeCompare(b.name, 'ro'));
  await writeFile(
    OUT,
    JSON.stringify({ importedAt: new Date().toISOString(), categories, products }, null, 1) + '\n',
  );
  console.log(
    `Done: ${categories.length} categories, ${products.length} products → ${path.relative(ROOT, OUT)}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
