import Link from 'next/link';
import { notFound } from 'next/navigation';

import { requireAdmin } from '@/lib/auth';
import { getCatalog } from '@/lib/catalog';
import { getPosts } from '@/lib/posts';
import { deletePost } from '../../actions';
import { Submit } from '../../Submit';
import { PostForm } from '../PostForm';

export default async function EditPost({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ e?: string }>;
}) {
  await requireAdmin();
  const [{ id }, sp, posts, catalog] = await Promise.all([
    params,
    searchParams,
    getPosts(),
    getCatalog(),
  ]);
  const isNew = id === 'nou';
  const post = isNew ? null : (posts.find((p) => p.id === id) ?? null);
  if (!isNew && !post) notFound();
  const products = catalog.products
    .filter((p) => p.visible)
    .map((p) => ({ id: p.id, name: p.name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'ro'));

  return (
    <>
      <p className="muted">
        <Link href="/admin/noutati/">← Noutăți</Link>
      </p>
      <h1>{post ? post.title : 'Noutate nouă'}</h1>
      <p className="sub">
        O poză bună și două-trei fraze sunt de ajuns. Poți lega noutatea de un produs, ca clienții
        să-l poată rezerva direct.
      </p>
      {sp.e === 'titlu' && <p className="flash bad">Scrie un titlu.</p>}
      <PostForm post={post} products={products} />
      {post && (
        <form action={deletePost} className="panel" style={{ marginTop: 30 }}>
          <input type="hidden" name="id" value={post.id} />
          <label className="checks" style={{ marginBottom: 12 }}>
            <span style={{ display: 'flex', gap: 10 }}>
              <input type="checkbox" required /> Da, vreau să șterg această noutate
            </span>
          </label>
          <Submit className="btn btn-danger btn-sm" busy="Se șterge…">
            Șterge noutatea
          </Submit>
        </form>
      )}
    </>
  );
}
