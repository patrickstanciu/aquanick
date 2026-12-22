/** The real image type, read from the first bytes. The declared MIME type of an upload can't be trusted. */
export type SafeImageType = 'image/jpeg' | 'image/png' | 'image/webp';

export function sniffImage(buf: ArrayBuffer): SafeImageType | null {
  const b = new Uint8Array(buf.slice(0, 12));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** Headers for serving a stored image: only real image types, never sniffed or run as a document. */
export function imageHeaders(type: string, cache: string): HeadersInit {
  const safe =
    type === 'image/jpeg' || type === 'image/png' || type === 'image/webp'
      ? type
      : 'application/octet-stream';
  return {
    'Content-Type': safe,
    'Cache-Control': cache,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  };
}
