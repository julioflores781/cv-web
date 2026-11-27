# Cierre — web-share-image

Hijo 2 de `web-seo-presence` (plan: `progress/web-seo-presence/analysis.md`, prefijo `OG`). Review **APPROVED** en la ronda 2
(`progress/web-share-image/review.md`; la ronda 1 pidió quitar la copia del buffer y los `as` evitables de `fonts.ts`, `card.tsx` y
`render.ts`, y llevar el decodificador PNG a `tests/helpers/png.ts`).
Autorización humana explícita de Julio (2026-11-27): «cierra web-share-image».

**Merge solo local, sin publicar.** Este cierre lleva el slug a `develop` en la copia local y no hace push de nada: ni `develop` ni la
rama feature. No hay PR ni se toca `main`, así que tampoco corre la CI ni se publica la imagen Docker.

## Qué entra
- Imagen para compartir (`og:image`/`twitter:image`, 1200×630, `next/og`) en `/og/<página>-<idioma>.png?v=<versión>` (`app/og/[image]`,
  `lib/share-image/`), declarada por las 4 páginas desde `lib/seo/metadata.ts` con `alt` = `meta.shareImageAlt`.
- **Cambio de titular del Perfil (D4), visible en el `h1`**: «Software de principio a fin para sistemas que no pueden fallar.»
  (EN: «End-to-end software for systems that can't afford to fail.»), en `lib/i18n/dictionaries.ts`. Es también el titular de la
  imagen del Perfil.
- `next.config.ts` lleva las fuentes `.woff` y sus `LICENSE` al standalone; el smoke del CI comprueba el `og:image` de `/` y la firma PNG.
- Docs: `AGENTS.md`, `CLAUDE.md` y `docs/web-standards.md` («SEO»). `package.json` no cambió.

## Repo `cv-web`
- Rama `feature/web-share-image`, creada desde `develop` (`e670aaa`, merge de `feature/web-featured-stack`, 3 commits por delante de
  `origin/develop`, a propósito). La copia de trabajo estaba en `feature/nas-autodeploy`, que apuntaba al mismo `e670aaa`; el checkout
  no tuvo conflictos.
- Commit 1, código, tests y docs: `c8c2bc8` feat(seo): imagen para compartir en /og/<página>-<idioma>.png y nuevo titular del Perfil
  [web-share-image]. 30 archivos (1242 inserciones, 9 borrados).
- Commit 2, progress: docs(progress): implementación, revisión y cierre de web-share-image [web-share-image]. Contiene
  `progress/web-share-image/{impl,review,close}.md` y `progress/history.md` (entrada de este slug y, como no estaba commiteada, también
  la de `web-featured-stack`). Su hash no puede figurar en este archivo, que va dentro de él; ver `git log develop`.
- Merge `--no-ff` a `develop` («Merge feature/web-share-image en develop [web-share-image]»), **solo en local**. Ver `git log develop`.
- Verificación (Node 22.23.1, review ronda 2): lint OK, typecheck OK, 764/764 tests (163 archivos), build OK (`ƒ /og/[image]`).
  No se volvió a correr la suite en el cierre.

## Fuera de este cierre (siguen sin commitear en la copia de trabajo)
- `deploy/docker-compose.yml`: el cambio de Watchtower de Julio.
- `docs/search-console.md` y `progress/web-search-console/`: slug hermano, sin cerrar.
- `progress/web-seo-presence/`: se cierra con el padre.
- `progress/current.md`: lo actualiza el leader.

## Pendiente
- **Publicar**, cuando Julio lo pida: push de `develop` a `origin` y el PR `develop -> main`, que lanza la CI y publica `julioflores781/cv-web`.
- Notas de la review para D11 (D-4: titular del Perfil en 4 líneas; la ceja de `services-es`; el espaciado de «SOFTWARE DE») y las
  observaciones fuera de alcance (clave `'/[[...slug]]'`, LRU repetida con el PDF, `png.slice()` de `response.ts`): no bloquean.
- Recordatorio: subir `SHARE_IMAGE_REVISION` en cada cambio visual de la imagen.
