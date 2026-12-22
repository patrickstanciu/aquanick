# Reguli pentru Aquanick

- Citește `README.md`, `docs/DECIZII.md` și `docs/de-confirmat.md` înainte de modificări.
- Contractul (TL-2026-21-12) acoperă site de prezentare + panou de administrare. **Nu adăuga plată online, coș de cumpărături cu checkout sau livrare** fără act adițional: produsele doar se rezervă și se ridică din magazin.
- Catalogul, noutățile și setările se citesc prin `src/lib/{catalog,posts,settings}.ts` (Netlify Blobs, cu seed în repo). Nu citi direct `catalog.seed.json` din componente.
- După orice salvare din panou se apelează `revalidatePath('/', 'layout')`; paginile publice sunt statice, cu `revalidate = 3600`.
- Codul e în engleză; textele din interfață sunt în română, cu diacritice corecte (ș, ț cu virgulă). URL-urile sunt în română, fără diacritice, cu slash final. Slug-urile produselor și categoriilor sunt cele din WooCommerce și nu se schimbă (redirecturile vechi depind de ele).
- Nu inventa date despre magazin (program, prețuri, specii în stoc). Ce lipsește stă în `docs/de-confirmat.md`.
- După modificări rulează `npm run check`. Înainte de push rulează `npm run build`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
