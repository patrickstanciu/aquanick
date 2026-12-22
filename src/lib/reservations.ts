import 'server-only';

import { getJSON, listKeys, setJSON } from './store';
import type { Reservation } from './types';

const key = (id: string) => `rezervari/${id}.json`;

export async function saveReservation(r: Reservation) {
  await setJSON('requests', key(r.id), r);
}

export async function getReservation(id: string) {
  if (!/^[\w-]+$/.test(id)) return null;
  return getJSON<Reservation>('requests', key(id));
}

/** Newest first. Ids start with a sortable timestamp. */
export async function listReservations(): Promise<Reservation[]> {
  const keys = (await listKeys('requests', 'rezervari/')).sort().reverse().slice(0, 300);
  const all = await Promise.all(keys.map((k) => getJSON<Reservation>('requests', k)));
  return all.filter((r): r is Reservation => Boolean(r));
}
