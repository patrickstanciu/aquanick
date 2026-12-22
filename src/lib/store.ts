import 'server-only';

import { promises as fs } from 'node:fs';
import path from 'node:path';

import { getStore, type Store } from '@netlify/blobs';

import { plainFetch } from './fetch';

/**
 * Small key-value storage for content the admin panel changes (catalog, news, settings),
 * and reservations.
 *
 * On Netlify it uses Netlify Blobs. Locally (`npm run dev`), where Blobs is not available,
 * it falls back to files in `.data/`, so the admin panel can be tried without an account.
 */

export type StoreName = 'content' | 'media' | 'requests' | 'limits';

const LOCAL_DIR = path.join(process.cwd(), '.data');

const blobsFetch = plainFetch(8000);

function netlify(name: StoreName): Store | null {
  try {
    return getStore({ name, consistency: 'strong', fetch: blobsFetch });
  } catch {
    if (process.env.NETLIFY && process.env.CONTEXT) {
      // Running on Netlify but Blobs is unavailable: fail loudly instead of writing to a read-only disk.
      throw new Error('Netlify Blobs is not available in this environment.');
    }
    return null;
  }
}

function localPath(name: StoreName, key: string) {
  const safe = key.replace(/\.\./g, '').replace(/^\/+/, '');
  return path.join(LOCAL_DIR, name, safe);
}

export async function getJSON<T>(name: StoreName, key: string): Promise<T | null> {
  const store = netlify(name);
  if (store) return ((await store.get(key, { type: 'json' })) as T | null) ?? null;
  try {
    return JSON.parse(await fs.readFile(localPath(name, key), 'utf8')) as T;
  } catch {
    return null;
  }
}

export async function setJSON(name: StoreName, key: string, value: unknown) {
  const store = netlify(name);
  if (store) return void (await store.setJSON(key, value));
  const file = localPath(name, key);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2));
}

export async function getBytes(
  name: StoreName,
  key: string,
): Promise<{ data: ArrayBuffer; type: string } | null> {
  const store = netlify(name);
  if (store) {
    const res = await store.getWithMetadata(key, { type: 'arrayBuffer' });
    if (!res) return null;
    return { data: res.data, type: String(res.metadata?.type ?? 'application/octet-stream') };
  }
  try {
    const buf = await fs.readFile(localPath(name, key));
    const meta = JSON.parse(
      await fs.readFile(localPath(name, key) + '.meta', 'utf8').catch(() => '{}'),
    );
    return {
      data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer,
      type: meta.type ?? 'application/octet-stream',
    };
  } catch {
    return null;
  }
}

export async function setBytes(name: StoreName, key: string, data: ArrayBuffer, type: string) {
  const store = netlify(name);
  if (store) return void (await store.set(key, data, { metadata: { type } }));
  const file = localPath(name, key);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, Buffer.from(data));
  await fs.writeFile(file + '.meta', JSON.stringify({ type }));
}

export async function remove(name: StoreName, key: string) {
  const store = netlify(name);
  if (store) return void (await store.delete(key));
  await fs.rm(localPath(name, key), { force: true });
  await fs.rm(localPath(name, key) + '.meta', { force: true });
}

export async function listKeys(name: StoreName, prefix = ''): Promise<string[]> {
  const store = netlify(name);
  if (store) {
    const { blobs } = await store.list({ prefix });
    return blobs.map((b) => b.key);
  }
  const root = path.join(LOCAL_DIR, name);
  const out: string[] = [];
  async function walk(dir: string) {
    const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) await walk(full);
      else if (!e.name.endsWith('.meta'))
        out.push(path.relative(root, full).split(path.sep).join('/'));
    }
  }
  await walk(root);
  return out.filter((k) => k.startsWith(prefix));
}
