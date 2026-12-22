import 'server-only';

import { cache } from 'react';

import { getJSON, setJSON } from './store';
import type { Settings } from './types';

export const defaultSettings: Settings = {
  phone: '0740 491 615',
  email: '',
  address: 'Str. B.P. Hașdeu nr. 61',
  area: 'zona Dacia, Constanța',
  hours: '',
  instagram: 'https://www.instagram.com/aquanick_petshop/',
  facebook: '',
  holdHours: 48,
  announcement: { on: false, text: '' },
};

let warned = false;

export const getSettings = cache(async (): Promise<Settings> => {
  try {
    return {
      ...defaultSettings,
      ...((await getJSON<Partial<Settings>>('content', 'settings.json')) ?? {}),
    };
  } catch (err) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw err;
    if (!warned)
      console.warn('settings: Blobs unavailable during the build, using defaults:', String(err));
    warned = true;
    return defaultSettings;
  }
});

export async function saveSettings(s: Settings) {
  await setJSON('content', 'settings.json', s);
}
