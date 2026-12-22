import { randomBytes } from 'node:crypto';

import { getCatalog } from '@/lib/catalog';
import { clientIp, countHit, isLimited } from '@/lib/limit';
import { emailShop } from '@/lib/notify';
import { saveReservation } from '@/lib/reservations';
import type { Reservation, ReservationLine } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** At most 6 reservations per IP per hour. */
const LIMIT = { bucket: 'rezervare', max: 6, windowMs: 60 * 60 * 1000 };

function str(v: unknown, max: number) {
  return typeof v === 'string' ? v.replace(/\r\n?/g, '\n').trim().slice(0, max) : '';
}

export async function POST(request: Request) {
  const ip = clientIp(request.headers);
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Cerere invalidă.' }, { status: 400 });
  }
  // Honeypot: bots fill the hidden field; answer as if it worked.
  if (str(body.website, 200)) return Response.json({ ok: true, code: '' });

  const name = str(body.name, 80);
  const phone = str(body.phone, 20);
  const email = str(body.email, 120);
  const message = str(body.message, 600);
  if (name.length < 2 || phone.replace(/\D/g, '').length < 9) {
    return Response.json({ ok: false, error: 'Completează numele și telefonul.' }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { ok: false, error: 'Adresa de e-mail nu pare corectă.' },
      { status: 400 },
    );
  }
  if (await isLimited(LIMIT.bucket, ip, LIMIT.max, LIMIT.windowMs)) {
    return Response.json(
      { ok: false, error: 'Ai trimis prea multe rezervări într-o oră.' },
      { status: 429 },
    );
  }

  // Names and prices come from the catalog, never from the browser.
  const catalog = await getCatalog();
  const raw = Array.isArray(body.lines) ? body.lines.slice(0, 60) : [];
  const lines: ReservationLine[] = [];
  for (const item of raw as Record<string, unknown>[]) {
    const p = catalog.products.find((x) => x.id === item?.productId && x.visible);
    const qty = Math.min(99, Math.max(1, Math.floor(Number(item?.qty) || 0)));
    if (!p || !qty) continue;
    const variantName = str(item.variant, 120);
    const variant = p.variants.find((v) => v.name === variantName);
    if (p.variants.length && !variant) continue;
    lines.push({
      productId: p.id,
      name: p.name,
      variant: variant?.name ?? '',
      qty,
      price: variant ? variant.price : p.price,
    });
  }
  if (!lines.length)
    return Response.json(
      { ok: false, error: 'Produsele din listă nu mai sunt disponibile.' },
      { status: 400 },
    );

  const now = new Date();
  const code = randomBytes(3).toString('hex').toUpperCase();
  const r: Reservation = {
    id: `${now
      .toISOString()
      .replace(/[-:.TZ]/g, '')
      .slice(0, 14)}-${code}`,
    createdAt: now.toISOString(),
    status: 'noua',
    name,
    phone,
    email,
    message,
    lines,
    note: '',
  };
  await saveReservation(r);
  await countHit(LIMIT.bucket, ip, LIMIT.windowMs);
  await emailShop(r);
  return Response.json({ ok: true, code });
}
