type PatchedFetch = typeof fetch & { _nextOriginalFetch?: typeof fetch };

/**
 * fetch without Next's patching (no Next data cache) and with a time limit.
 * On Netlify, Next's fetch cache is kept in Blobs, and Blobs requests made through it stalled until the
 * function timed out (30 s). Used for Blobs and for outside APIs (WhatsApp).
 */
export function plainFetch(ms = 8000): typeof fetch {
  return (input, init) => {
    const patched = globalThis.fetch as PatchedFetch;
    const signal = init?.signal ?? AbortSignal.timeout(ms);
    if (patched._nextOriginalFetch) return patched._nextOriginalFetch(input, { ...init, signal });
    return patched(input, { ...init, signal, cache: 'no-store' });
  };
}
