'use server';

import { randomBytes } from 'node:crypto';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import { endSession, passwordMatches, requireAdmin, startSession } from '@/lib/auth';
import { getCatalog, saveCatalog } from '@/lib/catalog';
import { slugify } from '@/lib/format';
import { clearHits, clientIp, countHit, isLimited } from '@/lib/limit';
import { getPosts, savePosts } from '@/lib/posts';
import { getReservation, saveReservation } from '@/lib/reservations';
import { getSettings, saveSettings } from '@/lib/settings';
import { sniffImage } from '@/lib/sniff';
import { remove, setBytes } from '@/lib/store';
import type { Category, Post, Product, ReservationStatus, Settings, Variant } from '@/lib/types';

/** A trimmed form value, cut at `max`. */
function text(fd: FormData, key: string, max = 500) {
  const v = fd.get(key);
  return typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '';
}

/** „45”, „45,50”, „45.5” → 45.5; empty → null. */
function money(input: string): number | null {
  const v = input.replace(/\s|lei/gi, '').replace(',', '.');
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

/** Rebuilds every public page so changes show up right away. */
function refreshSite() {
  revalidatePath('/', 'layout');
}

/* ---------- login ---------- */

/** Wrong passwords: at most 8 per IP in 15 minutes. */
const LOGIN = { bucket: 'login', max: 8, windowMs: 15 * 60 * 1000 };

export async function login(fd: FormData) {
  const ip = clientIp(await headers());
  if (await isLimited(LOGIN.bucket, ip, LOGIN.max, LOGIN.windowMs))
    redirect('/admin/login/?e=multe');
  if (!passwordMatches(text(fd, 'password', 200))) {
    await countHit(LOGIN.bucket, ip, LOGIN.windowMs);
    redirect('/admin/login/?e=parola');
  }
  await clearHits(LOGIN.bucket, ip);
  await startSession();
  redirect('/admin/');
}

export async function logout() {
  await endSession();
  redirect('/admin/login/');
}

/* ---------- photos ---------- */

const MAX_PHOTO = 4 * 1024 * 1024;

/** Saves uploaded photos (already shrunk in the browser) and returns their public paths. */
async function storePhotos(files: FormDataEntryValue[], folder: string) {
  const out: string[] = [];
  for (const f of files) {
    if (!(f instanceof File) || !f.size || f.size > MAX_PHOTO) continue;
    const data = await f.arrayBuffer();
    const type = sniffImage(data);
    if (!type) continue;
    const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
    const key = `${folder}/${Date.now().toString(36)}-${randomBytes(4).toString('hex')}.${ext}`;
    await setBytes('media', key, data, type);
    out.push(`/media/${key}`);
  }
  return out;
}

/** Deletes uploaded photos that are no longer used. Imported photos in /img stay in the repo. */
async function dropPhotos(paths: string[]) {
  for (const p of paths)
    if (p.startsWith('/media/')) await remove('media', p.slice('/media/'.length)).catch(() => {});
}

/* ---------- products ---------- */

function parseVariants(raw: string): Variant[] {
  return raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 30)
    .map((l) => {
      const m = l.match(/^(.*?)\s*[=:|–-]\s*([\d.,]+)\s*(lei)?$/i);
      return m
        ? { name: m[1].trim().slice(0, 80), price: money(m[2]) }
        : { name: l.slice(0, 80), price: null };
    })
    .filter((v) => v.name);
}

export async function saveProduct(fd: FormData) {
  await requireAdmin();
  const catalog = await getCatalog();
  const id = text(fd, 'id', 120);
  const existing = id ? catalog.products.find((p) => p.id === id) : undefined;
  if (id && !existing) redirect('/admin/produse/?e=lipsa');

  const name = text(fd, 'name', 160);
  if (!name)
    redirect(existing ? `/admin/produse/${existing.id}/?e=nume` : '/admin/produse/nou/?e=nume');
  const category = text(fd, 'category', 120);
  if (!catalog.categories.some((c) => c.slug === category))
    redirect(
      existing ? `/admin/produse/${existing.id}/?e=categorie` : '/admin/produse/nou/?e=categorie',
    );

  // Photos: the kept ones in the order chosen in the form, then the new uploads.
  const kept = fd
    .getAll('keep')
    .filter((v): v is string => typeof v === 'string' && (existing?.images ?? []).includes(v));
  const uploaded = await storePhotos(fd.getAll('photos'), 'produse');
  const images = [...kept, ...uploaded].slice(0, 12);
  if (existing) await dropPhotos(existing.images.filter((p) => !images.includes(p)));

  const variants = parseVariants(text(fd, 'variants', 3000));
  const priced = variants.map((v) => v.price).filter((v): v is number => v != null);
  const price = priced.length ? Math.min(...priced) : money(text(fd, 'price', 20));

  // Slug: kept for existing products (old links keep working); new ones get one from the name.
  let slug = existing?.slug ?? slugify(name);
  if (!existing) {
    const base = slug || 'produs';
    let n = 1;
    while (catalog.products.some((p) => p.slug === slug)) slug = `${base}-${++n}`;
  }

  const product: Product = {
    id: existing?.id ?? slug,
    slug,
    name,
    category,
    price,
    variants,
    summary: text(fd, 'summary', 300),
    description: text(fd, 'description', 8000),
    images,
    inStock: fd.get('inStock') === '1',
    visible: fd.get('visible') === '1',
    featured: fd.get('featured') === '1',
    badge: text(fd, 'badge', 24),
    wooId: existing?.wooId,
    updatedAt: new Date().toISOString(),
  };

  const products = existing
    ? catalog.products.map((p) => (p.id === existing.id ? product : p))
    : [...catalog.products, product];
  await saveCatalog({ ...catalog, products });
  refreshSite();
  redirect(`/admin/produse/${product.id}/?ok=1`);
}

/** Quick toggles from the product list: stock, visibility, featured. */
export async function toggleProduct(fd: FormData) {
  await requireAdmin();
  const id = text(fd, 'id', 120);
  const field = text(fd, 'field', 20) as 'inStock' | 'visible' | 'featured';
  if (!['inStock', 'visible', 'featured'].includes(field)) return;
  const catalog = await getCatalog();
  const products = catalog.products.map((p) =>
    p.id === id ? { ...p, [field]: !p[field], updatedAt: new Date().toISOString() } : p,
  );
  await saveCatalog({ ...catalog, products });
  refreshSite();
  revalidatePath('/admin/produse/');
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = text(fd, 'id', 120);
  const catalog = await getCatalog();
  const p = catalog.products.find((x) => x.id === id);
  if (!p) redirect('/admin/produse/');
  await dropPhotos(p.images);
  await saveCatalog({ ...catalog, products: catalog.products.filter((x) => x.id !== id) });
  refreshSite();
  redirect('/admin/produse/?sters=1');
}

/* ---------- categories ---------- */

export async function saveCategory(fd: FormData) {
  await requireAdmin();
  const catalog = await getCatalog();
  const slug = text(fd, 'slug', 120);
  const existing = slug ? catalog.categories.find((c) => c.slug === slug) : undefined;
  const name = text(fd, 'name', 80);
  if (!name) redirect('/admin/categorii/?e=nume');
  let parent: string | null = text(fd, 'parent', 120) || null;
  // Only two levels: a parent must be a top-level category, and a category with children stays top-level.
  if (
    parent &&
    (!catalog.categories.some((c) => c.slug === parent && !c.parent) || parent === slug)
  )
    parent = null;
  if (existing && catalog.categories.some((c) => c.parent === existing.slug)) parent = null;
  const order = Math.max(0, Math.min(999, Math.floor(Number(text(fd, 'order', 5)) || 0)));
  const description = text(fd, 'description', 1500);

  let categories: Category[];
  if (existing) {
    categories = catalog.categories.map((c) =>
      c.slug === existing.slug ? { ...c, name, parent, order, description } : c,
    );
  } else {
    let newSlug = slugify(name) || 'categorie';
    const base = newSlug;
    let n = 1;
    while (catalog.categories.some((c) => c.slug === newSlug)) newSlug = `${base}-${++n}`;
    categories = [
      ...catalog.categories,
      { slug: newSlug, name, parent, order: order || 99, description, image: null },
    ];
  }
  await saveCatalog({ ...catalog, categories });
  refreshSite();
  redirect('/admin/categorii/?ok=1');
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  const slug = text(fd, 'slug', 120);
  const catalog = await getCatalog();
  if (
    catalog.products.some((p) => p.category === slug) ||
    catalog.categories.some((c) => c.parent === slug)
  )
    redirect('/admin/categorii/?e=folosita');
  await saveCatalog({ ...catalog, categories: catalog.categories.filter((c) => c.slug !== slug) });
  refreshSite();
  redirect('/admin/categorii/?ok=1');
}

/* ---------- reservations ---------- */

const STATUSES: ReservationStatus[] = ['noua', 'confirmata', 'ridicata', 'anulata'];

export async function updateReservation(fd: FormData) {
  await requireAdmin();
  const r = await getReservation(text(fd, 'id', 80));
  if (!r) redirect('/admin/rezervari/');
  const status = text(fd, 'status', 20) as ReservationStatus;
  await saveReservation({
    ...r,
    status: STATUSES.includes(status) ? status : r.status,
    note: text(fd, 'note', 2000),
  });
  revalidatePath('/admin/', 'layout');
  redirect(`/admin/rezervari/${r.id}/?ok=1`);
}

/* ---------- news ---------- */

export async function savePost(fd: FormData) {
  await requireAdmin();
  const posts = await getPosts();
  const id = text(fd, 'id', 80);
  const existing = id ? posts.find((p) => p.id === id) : undefined;
  const title = text(fd, 'title', 120);
  if (!title)
    redirect(existing ? `/admin/noutati/${existing.id}/?e=titlu` : '/admin/noutati/nou/?e=titlu');
  const [uploaded] = await storePhotos(fd.getAll('photo').slice(0, 1), 'noutati');
  const removeImage = fd.get('removeImage') === '1';
  let image = existing?.image ?? null;
  if (uploaded || removeImage) {
    if (image) await dropPhotos([image]);
    image = uploaded ?? null;
  }
  const date = /^\d{4}-\d{2}-\d{2}$/.test(text(fd, 'date', 10))
    ? text(fd, 'date', 10)
    : new Date().toISOString().slice(0, 10);
  const post: Post = {
    id: existing?.id ?? `${date}-${slugify(title).slice(0, 40)}-${randomBytes(2).toString('hex')}`,
    date,
    title,
    text: text(fd, 'text', 1200),
    image,
    productId: text(fd, 'productId', 120),
    visible: fd.get('visible') === '1',
  };
  await savePosts(
    existing ? posts.map((p) => (p.id === existing.id ? post : p)) : [post, ...posts],
  );
  refreshSite();
  redirect('/admin/noutati/?ok=1');
}

export async function deletePost(fd: FormData) {
  await requireAdmin();
  const id = text(fd, 'id', 80);
  const posts = await getPosts();
  const p = posts.find((x) => x.id === id);
  if (p?.image) await dropPhotos([p.image]);
  await savePosts(posts.filter((x) => x.id !== id));
  refreshSite();
  redirect('/admin/noutati/?sters=1');
}

/* ---------- settings ---------- */

export async function saveSettingsForm(fd: FormData) {
  await requireAdmin();
  const s = await getSettings();
  const url = (v: string) => (!v ? '' : /^https?:\/\//i.test(v) ? v : `https://${v}`);
  const next: Settings = {
    ...s,
    phone: text(fd, 'phone', 30) || s.phone,
    email: text(fd, 'email', 120),
    address: text(fd, 'address', 120) || s.address,
    area: text(fd, 'area', 120),
    hours: text(fd, 'hours', 160),
    instagram: url(text(fd, 'instagram', 200)),
    facebook: url(text(fd, 'facebook', 200)),
    holdHours: Math.max(
      1,
      Math.min(240, Math.floor(Number(text(fd, 'holdHours', 4)) || s.holdHours)),
    ),
    announcement: { on: fd.get('announceOn') === '1', text: text(fd, 'announceText', 200) },
  };
  await saveSettings(next);
  refreshSite();
  redirect('/admin/setari/?ok=1');
}
