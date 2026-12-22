/**
 * Shrinks a photo in the browser before upload (phones take 3–8 MB photos; the server accepts
 * at most ~6 MB per request). Returns a JPEG of at most `max` pixels on the long side.
 * Throws when the browser can't read or redraw the photo (e.g. HEIC on some desktops, or Safari
 * running out of canvas memory), instead of quietly sending the multi-MB original.
 */
export async function resizeImage(file: File, max = 1600, quality = 0.82): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas unavailable');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality),
    );
    canvas.width = canvas.height = 0; // frees the canvas memory right away (matters on iOS with several photos)
    if (!blob) throw new Error('could not encode the photo');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
