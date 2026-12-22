# Decizii

## 2026-12-22 – Pornire: Next.js + Netlify Blobs, ca la Antora Met

- **Fără WordPress/WooCommerce pe site-ul nou.** Clientul avea un WooCommerce nepublicat (pluginul „Under Construction” activ), cu 421 de produse. Contractul nu include plată online, deci nu e nevoie de WooCommerce. Un catalog cu rezervare e mai simplu de întreținut și mai rapid.
- **Stack:** Next.js 16 + React 19, Netlify, Netlify Blobs pentru datele din panou. E același model ca la Antora Met (`lib/store.ts`, `lib/auth.ts`, `lib/limit.ts` preluate de acolo).
- **Catalogul e un singur document JSON** în Blobs (`content/catalog.json`, ~400 KB). Un singur utilizator editează, deci nu avem nevoie de bază de date. Dacă vor apărea mai mulți editori simultan sau mii de produse, se mută într-o bază de date (de exemplu Supabase, ca la Poposim).
- **Pozele importate** stau în repo (`public/img/produse`, 466 de fișiere, ~19 MB, max 1000 px). Pozele noi din panou se micșorează în browser (max 1400 px) și ajung în Blobs.
- **Rezervarea:** coș în `localStorage` → `POST /api/rezervare`:
  - numele și prețurile se recalculează din catalog pe server;
  - limită de 6 rezervări pe oră pe IP și câmp ascuns contra spam-ului;
  - rezervarea se salvează în Blobs (`requests/rezervari/…`) și pleacă pe e-mail la magazin.
- **Design:** cel din prototipul aprobat de client (Fraunces + Manrope, bleumarin, aqua și coral).
- **Adresele vechi:** slug-urile WooCommerce se păstrează. `/product/<slug>/` → `/produs/<slug>/`, `/product-category/…/<slug>/` → `/produse/<slug>/`.
- **Staging-ul nu se indexează** până la `SITE_INDEXABLE=1`.

## 2026-12-22 – Structura categoriilor, preluată ca atare

- Categoriile și ierarhia sunt cele din WooCommerce. Am schimbat doar numele afișate ale categoriilor principale (de ex. „PEȘTI DE ACVARIU” → „Pești de acvariu”) și ordinea lor pe site.
- Câteva încadrări par greșite în WooCommerce („Materiale filtrante” stă sub „Fertilizare”, „Bacterii și condiționatori” sub „Filtrare și pompe”). Le-am lăsat așa și le-am trecut în `de-confirmat.md`. Clientul le poate muta singur din panou, la Categorii.
