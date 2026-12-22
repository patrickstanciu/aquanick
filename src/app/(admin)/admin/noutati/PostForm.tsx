'use client';

import { useState } from 'react';

import { resizeImage } from '@/lib/resize';
import type { Post } from '@/lib/types';
import { savePost } from '../actions';

export function PostForm({
  post,
  products,
}: {
  post: Post | null;
  products: { id: string; name: string }[];
}) {
  const [preview, setPreview] = useState<string | null>(post?.image ?? null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [removed, setRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onFile(f: File | undefined) {
    if (!f) return;
    try {
      const b = await resizeImage(f, 1400);
      setBlob(b);
      setPreview(URL.createObjectURL(b));
      setRemoved(false);
    } catch {
      setError('Poza nu a putut fi citită. Încearcă JPG sau PNG.');
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    fd.delete('photo-picker');
    if (blob) fd.append('photo', blob, 'poza.jpg');
    if (removed) fd.append('removeImage', '1');
    try {
      await savePost(fd);
    } catch (err) {
      if (
        err &&
        typeof err === 'object' &&
        'digest' in err &&
        String((err as { digest: string }).digest).startsWith('NEXT_REDIRECT')
      )
        throw err;
      setError('Nu am putut salva. Încearcă din nou.');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} aria-busy={busy || undefined}>
      {post && <input type="hidden" name="id" value={post.id} />}
      <div className="form-grid">
        <div className="panel">
          <label className="fld">
            Titlu
            <input
              name="title"
              defaultValue={post?.title}
              required
              maxLength={120}
              placeholder="ex. Stoc nou de neoni cardinali"
            />
          </label>
          <label className="fld">
            Text
            <textarea name="text" rows={5} defaultValue={post?.text} maxLength={1200} />
          </label>
          <div className="cols">
            <label className="fld">
              Data
              <input
                name="date"
                type="date"
                defaultValue={post?.date ?? new Date().toISOString().slice(0, 10)}
              />
            </label>
            <label className="fld">
              Produs legat <span className="muted">(opțional)</span>
              <select name="productId" defaultValue={post?.productId ?? ''}>
                <option value="">—</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="checks">
            <label>
              <input
                type="checkbox"
                name="visible"
                value="1"
                defaultChecked={post?.visible ?? true}
              />{' '}
              Vizibilă pe site
            </label>
          </div>
        </div>
        <div className="panel">
          <h2 style={{ marginTop: 0 }}>Poză</h2>
          {preview && !removed && (
            <div className="imgs" style={{ gridTemplateColumns: '1fr' }}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="" style={{ aspectRatio: '16 / 11', objectFit: 'cover' }} />
                <figcaption>
                  <span />
                  <button
                    type="button"
                    className="del"
                    onClick={() => {
                      setRemoved(true);
                      setBlob(null);
                    }}
                  >
                    ✕ Scoate poza
                  </button>
                </figcaption>
              </figure>
            </div>
          )}
          <label className="upl">
            {preview && !removed ? 'Schimbă poza' : '+ Alege o poză'}
            <input
              name="photo-picker"
              type="file"
              accept="image/*"
              onChange={(e) => onFile(e.target.files?.[0])}
            />
          </label>
        </div>
      </div>
      {error && <p className="flash bad">{error}</p>}
      <div className="savebar">
        <button className="btn btn-brand" type="submit" disabled={busy}>
          {busy ? 'Se salvează…' : post ? 'Salvează' : 'Publică noutatea'}
        </button>
      </div>
    </form>
  );
}
