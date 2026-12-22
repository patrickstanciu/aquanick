import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const COOKIE = 'aq_admin';
const MAX_AGE = 60 * 60 * 24 * 14; // 14 days

function secret() {
  const s = process.env.ADMIN_SECRET;
  if (!s || s.length < 16)
    throw new Error('ADMIN_SECRET is missing or too short (min. 16 characters).');
  return s;
}

/** The session is bound to the current password: changing ADMIN_PASSWORD logs out every device. */
function sign(value: string) {
  return createHmac('sha256', secret())
    .update(`${value}:${process.env.ADMIN_PASSWORD ?? ''}`)
    .digest('base64url');
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = createHmac('sha256', 'pw').update(input).digest();
  const b = createHmac('sha256', 'pw').update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function startSession() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [exp, sig] = value.split('.');
  if (!exp || !sig) return false;
  try {
    if (!same(sig, sign(exp))) return false;
  } catch {
    return false;
  }
  return Number(exp) > Date.now() / 1000;
}

/** Use at the top of every admin page and action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login/');
}
