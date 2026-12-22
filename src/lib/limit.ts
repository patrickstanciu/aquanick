import 'server-only';

import { createHash } from 'node:crypto';

import { getJSON, setJSON } from './store';

/**
 * Rate limits kept in Netlify Blobs, so they hold across all function instances
 * (an in-memory Map is empty on every new instance). IPs are stored only as a salted hash.
 * Approximate under heavy concurrency, which is fine for slowing down abuse.
 */
function bucketKey(bucket: string, ip: string) {
  const salt = process.env.ADMIN_SECRET ?? 'aquanick';
  return `${bucket}/${createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32)}.json`;
}

async function recent(bucket: string, ip: string, windowMs: number) {
  const now = Date.now();
  const hits = (await getJSON<number[]>('limits', bucketKey(bucket, ip)).catch(() => null)) ?? [];
  return hits.filter((t) => now - t < windowMs);
}

/** True when this IP already made `max` attempts in the window. Doesn't count the current one. */
export async function isLimited(bucket: string, ip: string, max: number, windowMs: number) {
  return (await recent(bucket, ip, windowMs)).length >= max;
}

/** Counts one attempt. Errors are ignored: a storage hiccup must not block real users. */
export async function countHit(bucket: string, ip: string, windowMs: number) {
  const hits = await recent(bucket, ip, windowMs);
  hits.push(Date.now());
  await setJSON('limits', bucketKey(bucket, ip), hits.slice(-50)).catch(() => {});
}

export async function clearHits(bucket: string, ip: string) {
  await setJSON('limits', bucketKey(bucket, ip), []).catch(() => {});
}

export function clientIp(headers: Headers) {
  return (
    headers.get('x-nf-client-connection-ip') ??
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    '?'
  );
}
