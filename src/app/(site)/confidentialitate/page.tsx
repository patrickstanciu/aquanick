import type { Metadata } from 'next';
import Link from 'next/link';

import { getSettings } from '@/lib/settings';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Politica de confidențialitate',
  alternates: { canonical: '/confidentialitate/' },
};

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <section className="page">
      <div className="wrap prose">
        <nav className="crumbs" aria-label="Unde ești">
          <Link href="/">Acasă</Link> / <span>Confidențialitate</span>
        </nav>
        <h1>Politica de confidențialitate</h1>
        <p>
          Site-ul aquanick.ro aparține ELNIK FAN S.R.L. (CUI RO12796208), cu sediul în Constanța,
          str. Bogdan Petriceicu Hașdeu nr. 61, care administrează magazinul Aquanick. Pentru orice
          întrebare despre datele tale ne poți suna la {s.phone}
          {s.email ? ` sau ne poți scrie la ${s.email}` : ''}.
        </p>
        <h2>Ce date colectăm</h2>
        <p>
          Când trimiți o rezervare, ne dai numele, numărul de telefon și, dacă vrei, adresa de
          e-mail și un mesaj, împreună cu produsele rezervate. Nu cerem și nu păstrăm date de plată:
          plata se face în magazin.
        </p>
        <h2>De ce le folosim</h2>
        <p>
          Folosim datele doar ca să te contactăm despre rezervare (confirmarea stocului și ridicarea
          produselor). Temeiul este demersul făcut la cererea ta înainte de o vânzare (art. 6 alin.
          1 lit. b din GDPR). Nu le folosim pentru reclame și nu le vindem nimănui.
        </p>
        <h2>Cât timp le păstrăm</h2>
        <p>
          Păstrăm rezervările cel mult 12 luni, ca să putem răspunde la întrebări despre ele, apoi
          le ștergem.
        </p>
        <h2>Cine le mai vede</h2>
        <p>
          Datele sunt stocate la furnizorul de găzduire al site-ului (Netlify) și trimise pe e-mail
          către magazin. Technest Labs, care întreține site-ul, are acces la ele doar ca să îl facă
          să funcționeze.
        </p>
        <h2>Cookie-uri</h2>
        <p>
          Site-ul nu folosește cookie-uri de urmărire sau de reclamă. Lista de rezervare se
          păstrează doar în browserul tău. Harta Google se încarcă doar dacă apeși „Arată harta”,
          iar atunci se aplică regulile Google.
        </p>
        <h2>Drepturile tale</h2>
        <p>
          Poți cere oricând să vezi, să corectezi sau să ștergi datele tale, sau să te opui
          folosirii lor. Ne poți contacta la datele de mai sus. Ai și dreptul să depui o plângere la
          Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal
          (dataprotection.ro).
        </p>
      </div>
    </section>
  );
}
