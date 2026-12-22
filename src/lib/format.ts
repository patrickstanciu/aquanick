/** Shared by the site, the panel and the client components. */

export function lei(value: number) {
  return `${value.toLocaleString('ro-RO', { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })} lei`;
}

/** „45 lei”, „de la 23 lei” (variants with different prices) or null when there's no price. */
export function priceLabel(p: { price: number | null; variants: { price: number | null }[] }) {
  if (p.price == null) return null;
  const prices = p.variants.map((v) => v.price).filter((v): v is number => v != null);
  const differ = prices.length > 1 && Math.max(...prices) !== Math.min(...prices);
  return differ ? `de la ${lei(p.price)}` : lei(p.price);
}

export function slugify(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('ro-RO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Bucharest',
  });
}

export function dateTime(iso: string) {
  return new Date(iso).toLocaleString('ro-RO', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Bucharest',
  });
}

/** Splits the plain-text description into paragraphs and bullet lists. */
export function blocks(
  text: string,
): ({ kind: 'p'; text: string } | { kind: 'ul'; items: string[] })[] {
  const out: ({ kind: 'p'; text: string } | { kind: 'ul'; items: string[] })[] = [];
  for (const chunk of text.split(/\n{2,}/)) {
    const lines = chunk
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => l.startsWith('- ')))
      out.push({ kind: 'ul', items: lines.map((l) => l.slice(2)) });
    else out.push({ kind: 'p', text: lines.join(' ') });
  }
  return out;
}

export function phoneHref(phone: string) {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${digits.startsWith('0') ? '+4' + digits : digits}`;
}
