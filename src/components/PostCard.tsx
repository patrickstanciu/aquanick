import Image from 'next/image';
import Link from 'next/link';

import { shortDate } from '@/lib/format';
import type { Catalog, Post } from '@/lib/types';

export function PostCard({ post, catalog }: { post: Post; catalog: Catalog }) {
  const product = post.productId
    ? catalog.products.find((p) => p.id === post.productId && p.visible)
    : null;
  return (
    <article className="n-card" id={post.id}>
      {post.image && (
        <div className="n-img">
          <Image src={post.image} alt="" fill sizes="(max-width: 600px) 100vw, 400px" />
        </div>
      )}
      <div className="n-body">
        <time dateTime={post.date}>{shortDate(post.date)}</time>
        <h3>{post.title}</h3>
        <p>{post.text}</p>
        {product && (
          <Link className="n-link" href={`/produs/${product.slug}/`}>
            Vezi produsul →
          </Link>
        )}
      </div>
    </article>
  );
}
