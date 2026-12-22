import { imageHeaders } from '@/lib/sniff';
import { getBytes } from '@/lib/store';

export const runtime = 'nodejs';

/** Photos uploaded from the admin panel (products, news), stored in Netlify Blobs. */
export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const { key } = await params;
  const path = key.join('/');
  if (!/^[\w./-]+$/.test(path) || path.includes('..'))
    return new Response('Not found', { status: 404 });
  const file = await getBytes('media', path);
  if (!file) return new Response('Not found', { status: 404 });
  // Unique file names per upload, so the content never changes; cached a day so deleted photos disappear too.
  return new Response(file.data, { headers: imageHeaders(file.type, 'public, max-age=86400') });
}
