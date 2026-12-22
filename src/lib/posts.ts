import 'server-only';

import { cache } from 'react';

import { getJSON, setJSON } from './store';
import type { Post } from './types';

/** The news from the shop's Instagram (December 2026), until the shop adds its own from the panel. */
export const seedPosts: Post[] = [
  {
    id: 'carasi-ryukin-oranda',
    date: '2026-12-10',
    title: 'Carași Ryukin și Oranda',
    text: 'Stoc nou de carași Ryukin, Oranda Red Cap și Oranda multicolor. Culori deosebite, forme inconfundabile și exemplare care merită admirate.',
    image: '/img/site/carasi-ryukin-oranda.jpg',
    productId: '',
    visible: true,
  },
  {
    id: 'hrana-creveti',
    date: '2026-12-10',
    title: 'Hrană nouă pentru creveți',
    text: 'A ajuns gama Tropical Shrimp-UP!, în șase variante: alge, culoare, năpârlire, frunze, imunitate și legume.',
    image: '/img/site/hrana-creveti.jpg',
    productId: '',
    visible: true,
  },
  {
    id: 'trei-specii-substrat',
    date: '2026-12-04',
    title: 'Trei specii pentru substrat',
    text: 'L260 Hypancistrus sp., L333 Hypancistrus și Sewellia lineolata, toate cu un loc preferat: zona de substrat.',
    image: '/img/site/pleco-l260.jpg',
    productId: '',
    visible: true,
  },
  {
    id: 'stoc-nou-plante',
    date: '2026-11-19',
    title: 'Stoc nou de plante',
    text: 'Dacă te gândești să-ți reîmprospătezi acvariul sau să-i adaugi câteva accente naturale, acum e momentul.',
    image: '/img/site/plante-acvariu.jpg',
    productId: '',
    visible: true,
  },
  {
    id: 'lamprichthys',
    date: '2026-11-17',
    title: 'Lamprichthys tanganicanus',
    text: 'Originar din Lacul Tanganyika, poate ajunge la 13–15 cm și impresionează prin reflexiile metalice ale solzilor.',
    image: '/img/site/lamprichthys.jpg',
    productId: '',
    visible: true,
  },
  {
    id: 'pesti-clovn',
    date: '2026-11-13',
    title: 'Nemo și gașca lui',
    text: 'Mici, colorați și imposibil de uitat. Știai că la Aquanick găsești și pești de apă sărată?',
    image: '/img/site/pesti-clovn.jpg',
    productId: '',
    visible: true,
  },
];

let warned = false;

export const getPosts = cache(async (): Promise<Post[]> => {
  try {
    return (await getJSON<Post[]>('content', 'posts.json')) ?? seedPosts;
  } catch (err) {
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw err;
    if (!warned)
      console.warn('posts: Blobs unavailable during the build, using the seed:', String(err));
    warned = true;
    return seedPosts;
  }
});

export async function savePosts(posts: Post[]) {
  await setJSON('content', 'posts.json', posts);
}

export function publicPosts(posts: Post[]) {
  return posts.filter((p) => p.visible).sort((a, b) => b.date.localeCompare(a.date));
}
