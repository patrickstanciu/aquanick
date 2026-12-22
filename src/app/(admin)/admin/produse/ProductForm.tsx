'use client';

import { useRef, useState } from 'react';

import { resizeImage } from '@/lib/resize';
import type { Category, Product } from '@/lib/types';
import { saveProduct } from '../actions';

type Pending = { url: string; blob: Blob };

export function ProductForm({
  product,
  categories,
}: {
  product: Product | null;
  categories: { top: Category; children: Category[] }[];
}) {
  const [kept, setKept] = useState<string[]>(product?.images ?? []);
  const [pending, setPending] = useState<Pending[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError('');
    const out: Pending[] = [];
    for (const f of Array.from(files).slice(0, 12)) {
      try {
        const blob = await resizeImage(f, 1400);
        out.push({ blob, url: URL.createObjectURL(blob) });
      } catch {
        setError(`Poza „${f.name}” nu a putut fi citită. Încearcă JPG sau PNG.`);
      }
    }
    setPending((p) => [...p, ...out].slice(0, 12));
    if (fileRef.current) fileRef.current.value = '';
  }

  function move(i: number, dir: -1 | 1) {
    setKept((k) => {
      const j = i + dir;
      if (j < 0 || j >= k.length) return k;
      const n = [...k];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    fd.delete('photos-picker');
    kept.forEach((k) => fd.append('keep', k));
    pending.forEach((p, i) => fd.append('photos', p.blob, `poza-${i + 1}.jpg`));
    try {
      await saveProduct(fd);
    } catch (err) {
      // redirect() from the action throws a special error that Next handles; anything else is a real failure.
      if (
        err &&
        typeof err === 'object' &&
        'digest' in err &&
        String((err as { digest: string }).digest).startsWith('NEXT_REDIRECT')
      )
        throw err;
      setError('Nu am putut salva. Verifică conexiunea și încearcă din nou.');
      setBusy(false);
    }
  }

  const variantsText =
    product?.variants
      .map((v) => `${v.name}${v.price != null ? ` = ${String(v.price).replace('.', ',')}` : ''}`)
      .join('\n') ?? '';

  return (
    <form onSubmit={onSubmit} aria-busy={busy || undefined}>
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="form-grid">
        <div>
          <div className="panel">
            <label className="fld">
              Numele produsului
              <input name="name" defaultValue={product?.name} required maxLength={160} />
            </label>
            <div className="cols">
              <label className="fld">
                Categoria
                <select name="category" defaultValue={product?.category ?? ''} required>
                  <option value="" disabled>
                    Alege categoria
                  </option>
                  {categories.map(({ top, children }) =>
                    children.length ? (
                      <optgroup key={top.slug} label={top.name}>
                        <option value={top.slug}>{top.name} (general)</option>
                        {children.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </optgroup>
                    ) : (
                      <option key={top.slug} value={top.slug}>
                        {top.name}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <label className="fld">
                Preț (lei)
                <input
                  name="price"
                  inputMode="decimal"
                  defaultValue={
                    product?.price != null ? String(product.price).replace('.', ',') : ''
                  }
                  placeholder="ex. 45 sau 12,50"
                />
                <small>Gol = „Preț în magazin”. Cu variante, se ia automat cel mai mic preț.</small>
              </label>
            </div>
            <label className="fld">
              Scurtă descriere
              <input
                name="summary"
                defaultValue={product?.summary}
                maxLength={300}
                placeholder="O frază care apare sub nume"
              />
            </label>
            <label className="fld">
              Descriere
              <textarea
                name="description"
                rows={10}
                defaultValue={product?.description}
                maxLength={8000}
              />
              <small>
                Lasă un rând gol între paragrafe. Pentru o listă, începe fiecare rând cu „- ”.
              </small>
            </label>
            <label className="fld">
              Variante <span className="muted">(opțional)</span>
              <textarea
                name="variants"
                rows={4}
                defaultValue={variantsText}
                placeholder={'100 ml = 23\n250 ml = 46\n500 ml = 80'}
              />
              <small>
                Câte una pe rând: numele variantei, semnul „=” și prețul. Clientul alege varianta
                când rezervă.
              </small>
            </label>
          </div>
        </div>
        <div>
          <div className="panel">
            <h2 style={{ marginTop: 0 }}>Poze</h2>
            {kept.length + pending.length > 0 && (
              <div className="imgs">
                {kept.map((src, i) => (
                  <figure key={src}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" />
                    {i === 0 && <span className="first">Principală</span>}
                    <figcaption>
                      <button
                        type="button"
                        onClick={() => move(i, -1)}
                        aria-label="Mută la stânga"
                        disabled={i === 0}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        onClick={() => move(i, 1)}
                        aria-label="Mută la dreapta"
                        disabled={i === kept.length - 1}
                      >
                        →
                      </button>
                      <button
                        type="button"
                        className="del"
                        onClick={() => setKept((k) => k.filter((x) => x !== src))}
                        aria-label="Șterge poza"
                      >
                        ✕
                      </button>
                    </figcaption>
                  </figure>
                ))}
                {pending.map((p, i) => (
                  <figure key={p.url} className="new">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="" />
                    {kept.length === 0 && i === 0 && <span className="first">Principală</span>}
                    <figcaption>
                      <span className="muted" style={{ fontSize: 12 }}>
                        nouă
                      </span>
                      <button
                        type="button"
                        className="del"
                        onClick={() => setPending((x) => x.filter((y) => y !== p))}
                        aria-label="Renunță la poză"
                      >
                        ✕
                      </button>
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
            <label className="upl">
              + Adaugă poze
              <input
                ref={fileRef}
                name="photos-picker"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => onFiles(e.target.files)}
              />
            </label>
            <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
              Pozele se micșorează automat. Prima poză apare în catalog.
            </p>
          </div>
          <div className="panel checks">
            <label>
              <input
                type="checkbox"
                name="inStock"
                value="1"
                defaultChecked={product?.inStock ?? true}
              />
              <span>
                În stoc
                <small>Fără stoc, produsul rămâne pe site, dar nu se poate rezerva.</small>
              </span>
            </label>
            <label>
              <input
                type="checkbox"
                name="visible"
                value="1"
                defaultChecked={product?.visible ?? true}
              />
              <span>
                Vizibil pe site
                <small>Debifat, produsul dispare de pe site, dar rămâne aici.</small>
              </span>
            </label>
            <label>
              <input
                type="checkbox"
                name="featured"
                value="1"
                defaultChecked={product?.featured ?? false}
              />
              <span>
                Recomandat
                <small>Apare pe prima pagină, la „Produse recomandate”.</small>
              </span>
            </label>
            <label className="fld" style={{ marginTop: 6 }}>
              Etichetă pe poză <span className="muted">(opțional)</span>
              <input
                name="badge"
                defaultValue={product?.badge}
                maxLength={24}
                placeholder="ex. Nou, Stoc nou, Rar"
              />
            </label>
          </div>
        </div>
      </div>
      {error && <p className="flash bad">{error}</p>}
      <div className="savebar">
        <button className="btn btn-brand" type="submit" disabled={busy}>
          {busy ? 'Se salvează…' : product ? 'Salvează modificările' : 'Adaugă produsul'}
        </button>
        {product && (
          <a className="muted" href={`/produs/${product.slug}/`} target="_blank" rel="noopener">
            Vezi pe site ↗
          </a>
        )}
      </div>
    </form>
  );
}
