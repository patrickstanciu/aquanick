import type { Metadata } from 'next';
import Link from 'next/link';

import { PostCard } from '@/components/PostCard';
import { getCatalog } from '@/lib/catalog';
import { getPosts, publicPosts } from '@/lib/posts';
import { getSettings } from '@/lib/settings';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Noutăți și stoc nou',
  description:
    'Pești, plante și produse abia sosite la Aquanick, magazinul de acvaristică din Constanța.',
  alternates: { canonical: '/noutati/' },
};

export default async function NewsPage() {
  const [posts, catalog, settings] = await Promise.all([getPosts(), getCatalog(), getSettings()]);
  const list = publicPosts(posts);
  return (
    <section className="page dark-page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Unde ești">
          <Link href="/">Acasă</Link> / <span>Noutăți</span>
        </nav>
        <div className="page-head">
          <h1>
            Noutăți <em>din magazin</em>
          </h1>
          <p className="lead">
            Stocul nou de pești, plante și produse. Pentru cele mai noi poze, urmărește-ne pe{' '}
            <a href={settings.instagram} target="_blank" rel="noopener">
              Instagram
            </a>
            .
          </p>
        </div>
        <div className="news">
          {list.map((p) => (
            <PostCard key={p.id} post={p} catalog={catalog} />
          ))}
        </div>
      </div>
    </section>
  );
}
