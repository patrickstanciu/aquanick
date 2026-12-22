# aquanick.ro

Site-ul magazinului de acvaristică Aquanick din Constanța (ELNIK FAN S.R.L.), realizat de Technest Labs: Next.js 16, găzduit pe Netlify, cu panou de administrare propriu.

Contract: TL-2026-21-12 din 21.12.2026 (site de prezentare + panou de administrare). Magazinul online cu plată și livrare **nu** face parte din contract: produsele se rezervă online și se plătesc și ridică din magazin.

## Ce conține

- **Prima pagină**, după prototipul aprobat (`technest-labs/docs/prototip-aquanick/`):
  - categoriile și produsele recomandate;
  - noutățile, specia lunii și ghidul „Primul acvariu”;
  - recenziile și contactul cu harta.
- **Catalog** (`/produse/`, `/produse/<categorie>/`, `/produs/<slug>/`):
  - 421 de produse preluate din magazinul WooCommerce vechi, în 42 de categorii pe două niveluri;
  - căutare, filtre și ordonare în pagină;
  - variante cu prețuri separate.
- **Lista de rezervare:**
  - coșul se păstrează în browser (`localStorage`);
  - la trimitere, clientul completează nume, telefon, e-mail opțional și un mesaj;
  - rezervarea se salvează în panou și pleacă pe e-mail la magazin;
  - numele și prețurile se iau din catalog pe server, nu din browser.
- **Panou** (`/admin/`, cu parolă):
  - rezervări, cu stare și notițe;
  - produse: adăugare, editare, poze cu ordine, variante, stoc, vizibil, recomandat, etichetă;
  - categorii;
  - noutăți;
  - contact, program și anunț.
- **Adresele vechi WooCommerce** (`/product/…`, `/product-category/…`, `/shop/`) fac redirect 301 la paginile noi.
- **SEO:**
  - titlu și descriere pe fiecare pagină;
  - date structurate `PetStore` și `Product`;
  - `sitemap.xml`.
- **Fără cookie-uri de urmărire.** Harta Google se încarcă doar la clic.

## Rulare locală

```bash
npm install
cp .env.example .env.local   # completează ADMIN_PASSWORD și ADMIN_SECRET
npm run dev
```

Local, datele din panou (catalog modificat, rezervări, noutăți, setări, poze încărcate) se salvează în `.data/`, în locul Netlify Blobs. Fără SMTP configurat, rezervările se salvează doar în panou.

Verificări: `npm run check` (lint, tipuri, Prettier) și `npm run build`.

## De unde vin datele

- `src/content/catalog.seed.json` și pozele din `public/img/produse/` și `public/img/categorii/` sunt generate de `npm run import:woo`. Scriptul citește Store API-ul public al WooCommerce de pe aquanick.ro.
- **Seed-ul e doar punctul de pornire.** După prima salvare din panou, catalogul trăiește în Netlify Blobs (`content/catalog.json`), iar seed-ul nu mai e folosit. **Nu rula importul după lansare** decât dacă vrei să pornești din nou de la datele din WordPress: rularea nu suprascrie Blobs, dar seed-ul nou nu va fi văzut.
- Pozele încărcate din panou se salvează în Blobs (`media/produse/…`, `media/noutati/…`) și se servesc prin `/media/…`.

## Publicare pe Netlify

1. **Site nou din acest repo.** Setările de build sunt în `netlify.toml`.
2. **Variabile de mediu,** din `.env.example`:
   - obligatoriu: `ADMIN_PASSWORD`, `ADMIN_SECRET`, `SITE_URL`;
   - pentru e-mail: `SMTP_*`, `MAIL_FROM` și `RESERVATION_TO`.
3. **Indexare:** `SITE_INDEXABLE=1` se pune **doar la lansare**, după aprobarea clientului. Până atunci site-ul trimite `noindex`, iar `robots.txt` blochează tot.
4. **Domeniu:** `aquanick.ro` și `www.aquanick.ro`, cu DNS spre Netlify. Clientul are obligația contractuală să dea acces la domeniu. Dacă folosesc e-mail pe domeniu, păstrează înregistrările `MX`, SPF și DKIM existente.

Vezi și `docs/DECIZII.md` și `docs/de-confirmat.md`.
