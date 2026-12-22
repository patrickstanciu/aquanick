import Image from 'next/image';
import Link from 'next/link';

import { Icon } from '@/components/icons';
import { Planner } from '@/components/Planner';
import { PostCard } from '@/components/PostCard';
import { ProductCard, toCard } from '@/components/ProductCard';
import { MapBlock } from '@/components/MapBlock';
import { counts, getCatalog, topCategories, visibleProducts } from '@/lib/catalog';
import { phoneHref } from '@/lib/format';
import { getPosts, publicPosts } from '@/lib/posts';
import { getSettings } from '@/lib/settings';
import { SITE_URL } from '@/lib/site';
import type { Catalog, Product } from '@/lib/types';

export const revalidate = 3600;

/** Photos from the shop's Instagram for the main categories; the rest use the category photo from the old shop. */
const CAT_PHOTOS: Record<string, string> = {
  'pesti-de-acvariu': '/img/site/neoni-cardinali.jpg',
  'plante-de-acvariu': '/img/site/plante-ludwigia.jpg',
  'hrana-pesti-de-acvariu': '/img/site/hrana-creveti.jpg',
};

/** Featured products, or (until the shop picks some) a varied selection with photos, one or two per category. */
function picks(c: Catalog): Product[] {
  const visible = visibleProducts(c).filter((p) => p.inStock);
  const featured = visible.filter((p) => p.featured);
  if (featured.length >= 4) return featured.slice(0, 8);
  const out: Product[] = [...featured];
  const tops = topCategories(c).map((t) => t.slug);
  for (let round = 0; out.length < 8 && round < 2; round++) {
    for (const top of tops) {
      const pool = visible.filter(
        (p) =>
          p.images.length &&
          !out.includes(p) &&
          (p.category === top || c.categories.find((x) => x.slug === p.category)?.parent === top),
      );
      if (pool[round * 3]) out.push(pool[round * 3]);
      if (out.length >= 8) break;
    }
  }
  return out;
}

export default async function Home() {
  const [catalog, settings, posts] = await Promise.all([getCatalog(), getSettings(), getPosts()]);
  const tops = topCategories(catalog);
  const n = counts(catalog);
  const featured = picks(catalog);
  const news = publicPosts(posts).slice(0, 3);
  const total = visibleProducts(catalog).length;
  const catName = Object.fromEntries(catalog.categories.map((c) => [c.slug, c.name]));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'PetStore',
    name: 'Aquanick',
    description:
      'Magazin dedicat exclusiv acvaristicii: pești, creveți, plante, hrană și echipamente.',
    url: SITE_URL,
    telephone: settings.phone.replace(/\s/g, ''),
    image: `${SITE_URL}/img/site/carasi-ryukin-oranda.jpg`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Str. Bogdan Petriceicu Hașdeu nr. 61',
      addressLocality: 'Constanța',
      postalCode: '900388',
      addressCountry: 'RO',
    },
    sameAs: [settings.instagram, settings.facebook].filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="hero">
        <div className="bubbles" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                width: 5 + ((i * 7) % 11),
                height: 5 + ((i * 7) % 11),
                animationDuration: `${10 + ((i * 5) % 11)}s`,
                animationDelay: `-${(i * 3) % 19}s`,
              }}
            />
          ))}
        </div>
        <div className="wrap hero-grid">
          <div className="hero-txt">
            <span className="kicker">Magazin de acvaristică · Constanța</span>
            <h1>
              Totul pentru acvariu, <em>într-un singur loc</em>.
            </h1>
            <p className="lead">
              Singurul magazin din Constanța dedicat exclusiv acvaristicii: peste 100 de specii de
              pești, creveți, plante naturale, hrană, tratamente și echipamente, plus oameni care
              îți explică lucrurile clar, de la început.
            </p>
            <div className="hero-ctas">
              <Link className="btn btn-coral" href="/produse/">
                Vezi produsele <Icon name="arrow" />
              </Link>
              <a className="btn btn-ghost" href={phoneHref(settings.phone)}>
                <Icon name="phone" />
                {settings.phone}
              </a>
            </div>
          </div>
          <div className="hero-img">
            <Image
              src="/img/site/carasi-ryukin-oranda.jpg"
              alt="Carași Ryukin și Oranda în acvariul din magazinul Aquanick"
              fill
              priority
              sizes="(max-width: 920px) 100vw, 50vw"
            />
            {news[0] && (
              <div className="hero-tag">
                <b>Tocmai a sosit</b>
                {news[0].title}
              </div>
            )}
          </div>
        </div>
        <div className="facts">
          <div className="wrap">
            <div>
              <b>100+</b>
              <span>specii de pești în magazin</span>
            </div>
            <div>
              <b>{total}</b>
              <span>produse pe site, cu prețuri</span>
            </div>
            <div>
              <b>Rezervi online</b>
              <span>plătești și ridici din magazin</span>
            </div>
            <div>
              <b>Hașdeu 61</b>
              <span>zona Dacia, Constanța</span>
            </div>
          </div>
        </div>
      </section>

      <section id="magazin">
        <div className="wrap manifest">
          <div>
            <span className="kicker">Despre Aquanick</span>
            <h2>
              Un acvariu frumos <em>nu este noroc.</em>
            </h2>
          </div>
          <div>
            <div className="pillars">
              <div>
                <Icon name="filter" />
                <h3>Filtrare corectă</h3>
                <p>
                  Filtrul potrivit pentru volumul și locuitorii acvariului tău, nu cel mai scump de
                  pe raft.
                </p>
              </div>
              <div>
                <Icon name="fish" />
                <h3>Specii compatibile</h3>
                <p>
                  Îți spunem ce pești pot sta împreună, ce dimensiuni ating și de câte exemplare au
                  nevoie.
                </p>
              </div>
              <div>
                <Icon name="test" />
                <h3>Parametri stabili</h3>
                <p>
                  Teste de apă, condiționatori și tratamente, plus sfaturi ca să nu ajungi să ai
                  nevoie de ele.
                </p>
              </div>
              <div>
                <Icon name="eye" />
                <h3>Atenție la detalii</h3>
                <p>
                  Pești sănătoși, aclimatizați în magazin, produse de calitate și prețuri corecte.
                </p>
              </div>
            </div>
            <p className="quote">
              „Dacă ai acvariu sau vrei să începi unul, te așteptăm la Aquanick. Alegerile făcute cu
              cap încep cu o discuție la tejghea.”
            </p>
          </div>
        </div>
      </section>

      <section id="categorii" className="pt0">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker">Ce găsești la noi</span>
              <h2>
                Pești, plante <em>și tot restul</em>.
              </h2>
            </div>
            <p>
              De la neoni și carași până la filtre, teste de apă și fertilizanți. Alege o categorie
              ca să vezi ce avem acum în magazin.
            </p>
          </div>
          <div className="cats">
            {tops.map((c, i) => {
              const img = CAT_PHOTOS[c.slug] ?? c.image;
              return (
                <Link
                  key={c.slug}
                  className={`cat${i === 0 ? ' big' : ''}${img ? '' : ' plain'}`}
                  href={`/produse/${c.slug}/`}
                >
                  {img && (
                    <Image
                      src={img}
                      alt=""
                      fill
                      sizes={
                        i === 0 ? '(max-width: 600px) 100vw, 50vw' : '(max-width: 600px) 50vw, 25vw'
                      }
                    />
                  )}
                  <span className="go">
                    <Icon name="arrow" />
                  </span>
                  <h3>{c.name}</h3>
                  <span>{n.get(c.slug) ?? 0} produse</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section id="recomandate" className="pt0">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker">Din magazin</span>
              <h2>
                Produse <em>recomandate</em>.
              </h2>
            </div>
            <p>
              Pune deoparte ce îți place și treci să ridici din magazin. Stocul de pești se schimbă
              des, așa că te sunăm să confirmăm.
            </p>
          </div>
          <div className="grid">
            {featured.map((p) => (
              <ProductCard key={p.id} p={toCard(p)} categoryName={catName[p.category]} />
            ))}
          </div>
          <div className="more">
            <Link className="btn btn-line" href="/produse/">
              Toate cele {total} de produse <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>

      {news.length > 0 && (
        <section id="noutati" className="dark">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <span className="kicker">Noutăți din magazin</span>
                <h2>
                  Abia sosite <em>în stoc</em>.
                </h2>
              </div>
              <p>
                Stocul nou apare întâi aici și pe <a href={settings.instagram}>Instagram</a>.
              </p>
            </div>
            <div className="news">
              {news.map((p) => (
                <PostCard key={p.id} post={p} catalog={catalog} />
              ))}
            </div>
            <div className="more">
              <Link className="btn btn-ghost" href="/noutati/">
                Toate noutățile <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section id="specie">
        <div className="wrap">
          <div className="species">
            <div className="sp-img">
              <Image
                src="/img/site/lamprichthys.jpg"
                alt="Lamprichthys tanganicanus în acvariul Aquanick"
                fill
                sizes="(max-width: 920px) 100vw, 50vw"
              />
            </div>
            <div className="sp-txt">
              <span className="kicker">Specia lunii</span>
              <h2>Lamprichthys tanganicanus</h2>
              <p className="orig">Originar din Lacul Tanganyika, Africa de Est</p>
              <p>
                Nu e un pește pe care îl găsești în fiecare acvariu, și tocmai asta îl face special.
                Înoată în cârd în zona de mijloc și sus, iar solzii lui prind lumina ca niște paiete
                metalice.
              </p>
              <div className="params">
                <div>
                  <b>13–15 cm</b>
                  <span>la maturitate</span>
                </div>
                <div>
                  <b>Cârd</b>
                  <span>se ține în grup</span>
                </div>
                <div>
                  <b>Apă dură</b>
                  <span>alcalină</span>
                </div>
              </div>
              <a className="btn btn-brand" href={phoneHref(settings.phone)}>
                Întreabă de stoc <Icon name="phone" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="planificator" className="dark">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker">Primul tău acvariu</span>
              <h2>
                Ce îți trebuie <em>ca să începi</em>?
              </h2>
            </div>
            <p>
              Alege tipul de acvariu și volumul. Îți arătăm de ce echipamente ai nevoie, iar în
              magazin le potrivim împreună.
            </p>
          </div>
          <Planner />
        </div>
      </section>

      <section id="recenzii">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker">Ce spun clienții</span>
              <h2>
                Recomandat <em>de pasionați</em>.
              </h2>
            </div>
            <p>Din comentariile lăsate la postările Aquanick pe Instagram.</p>
          </div>
          <div className="revs">
            <blockquote className="rev">
              <p>
                Singurul din Constanța care îți oferă nu numai pești și plante, ci și sfaturi
                profesioniste, pe care doar din practică și ani de acvaristică le poți dobândi.
              </p>
              <footer>Client Aquanick · Instagram</footer>
            </blockquote>
            <blockquote className="rev">
              <p>Recomand! Peștii și plantele sunt top, super profesioniști!</p>
              <footer>Client Aquanick · Instagram</footer>
            </blockquote>
            <blockquote className="rev">
              <p>
                Wow, arată impresionanți! Sper să ajung de la job mai repede să iau zece bucăți.
              </p>
              <footer>Despre noul stoc de carași · Instagram</footer>
            </blockquote>
          </div>
        </div>
      </section>

      <section id="contact" className="pt0">
        <div className="wrap">
          <MapBlock settings={settings} />
        </div>
      </section>
    </>
  );
}
