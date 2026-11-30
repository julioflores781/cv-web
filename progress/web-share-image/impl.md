# Impl — web-share-image (ronda 1, 2026-11-25)

Hijo 2 de `web-seo-presence`. Plan: `progress/web-seo-presence/analysis.md` §2 (prefijo `OG`), validado por Julio el 2026-11-25 (D1–D12,
con D4 cambiada: titular del Perfil). Sin operaciones git de escritura. No se tocaron `deploy/docker-compose.yml` (cambio de Julio),
`docs/search-console.md` (leader), `progress/current.md`, `progress/history.md` ni `progress/web-seo-presence/` (restricción del leader;
por eso no se anotó «Tarea en curso» en `current.md`). El `next dev` de Julio en el puerto 3100 no se tocó (se reinició solo al cambiar
`next.config.ts`, como hace Next).

## Resultado
`done`. OG-T1…OG-T31 escritos y en verde, más 2 tests extra fuera del plan. Lint, typecheck, test y build en verde con Node 22 (v22.23.1).

| Comando | Antes | Después |
|---|---|---|
| `npm run lint` | verde | verde (0 avisos) |
| `npm run typecheck` | verde | verde |
| `npm test` | 156 archivos / 732 tests (dato del leader) | **163 archivos / 764 tests**, todo verde |
| `npm run build` | verde | verde, 0 avisos; `ƒ /og/[image]`, páginas, `sitemap.xml` y `robots.txt` siguen `ƒ` |

+7 archivos (6 unitarios en `lib/share-image/` y `tests/runtime/share-image.test.ts`); +32 tests (31 `OG-T*` + 2 extra − 1, porque
OG-T29 reescribe HS-T23 en el mismo `it()`).

Flakes ajenos (no tocados): en dos ejecuciones completas falló una vez un test de tiempos distinto cada vez, por carga de CPU:
`lib/api/health.test.ts` T53 (4,4 s frente al tope de 3,5 s) y `components/admin/project-images-block.test.tsx` T379 (`toHaveFocus`).
Los dos pasan solos y en la ejecución completa final. La suite tiene ahora más trabajo de CPU (renders reales de PNG), lo que puede hacer
algo más frecuentes esos flakes de tiempo.

## R4 — `next/og` dentro de Vitest (lo primero que se comprobó)
Prueba temporal (ya borrada) con `// @vitest-environment node`, el plugin de React y `pngjs`: `new ImageResponse(…).arrayBuffer()`
renderiza dentro de Vitest. 1200×630, ≈317 ms el primer render y ≈31 ms en caliente. **OG-T11…OG-T13 se quedan como unitarios**
(`lib/share-image/render.test.ts`), como en el plan.

Hallazgo para OG-T12: `@vercel/og` crea su motor de maquetación (yoga) con `fetch('data:application/octet-stream;base64,…')`, una vez por
proceso. No sale a la red, pero es una llamada a `fetch`. Un carácter fuera de `latin` («ł», «ș», emoji) sí llama a `fonts.googleapis.com`
(comprobado: con un `fetch` que rechaza, el render con emoji falla). Ver la desviación D-3.

## Re-chequeo del plan frente al código
Todo lo que lista §2.3 existe y se comporta como el plan describe: `allRoutes()`/`Route` (`lib/i18n/routes.ts`), `initials`
(`lib/i18n/format.ts`), `interpolate`, `tokensOf` (`tests/helpers/css.ts`), el precedente del PDF (`getCvPdf`, `MAX_CACHED_PDFS`,
PD-T13), `startFakeApi`/`dirtyResume`/`SENTINELS`, `PAGES`/`render`, `TEST_SITE`, HS-T23 en `domain.test.ts`, el smoke del CI y su
vigilante (`deploy-files.test.ts`), T296, T17, T424 y BA-T12/BA-T42. Next copia el `twitter:title`/`description` de `openGraph` aunque
`twitter` fije `card` e `images` (`metadata-resolution-primitives.js`), así que el título de Twitter no cambia.
El titular viejo solo aparecía en `dictionaries.ts` y en las referencias de diseño (`design/…/LinkedIn.dc.html`, `Main.dc.html` y
`scripts/parity/render-reference.test.ts`, que mira el `.dc.html` y no cambia). **Ningún test fuera de la lista se rompió por el titular.**
No hubo dependencias que obligaran a salir de la lista: lo que sí apareció (tracing de Turbopack) se resolvió dentro de `fonts.ts` y
`next.config.ts`, que están en la lista (D-1, D-2).

## Archivos
**Creados**
- `app/og/[image]/route.ts`: `GET` fino, `force-dynamic`, delega en `shareImageResponse`.
- `lib/share-image/model.ts`: `SHARE_IMAGE_WIDTH/HEIGHT/TYPE`, **`SHARE_IMAGE_REVISION = 1`**, `shareImageFile`, `parseShareImageFile`
  (recorre `allRoutes()`), `shareCardModel` (lista blanca: `lang, page, initials, name, eyebrow, headline, host`), `shareImageVersion`
  (16 hex del sha256, orden de claves fijo, revisión inyectable) y `shareImageMeta`.
- `lib/share-image/theme.ts`: `SHARE_THEMES` (plano/obra, espejo de `globals.css`, con el archivo de malla de `public/`) y `shareModeOf`.
- `lib/share-image/fonts.ts`: los 4 `.woff` de §1.3 desde `node_modules/@fontsource`, leídos una vez por proceso (promesa memorizada que
  se descarta si falla), con `/*turbopackIgnore: true*/` (D-1).
- `lib/share-image/card.tsx`: `ShareCard` (puro: modelo + tema + malla) y `SHARE_CARD_PROBES`. Hexágonos de contorno en SVG solo con
  `polygon`/`line`, núcleo `div` con `clipPath`, ceja (Plex Mono 500, 24 px, `lineClamp 2`), titular (Barlow 700, 88 px, mayúsculas,
  `lineHeight 0.92`, `lineClamp 4`, D-4), nombre (Barlow 600, 32 px, `lineClamp 1`) y host (Plex Mono 400, 24 px, `muted`, sin recorte).
- `lib/share-image/render.ts`: `getShareImage(route, siteUrl, renderer)` (lee `getResume` en cada llamada; memo `Map<versión, Promise>`
  LRU con `MAX_CACHED_SHARE_IMAGES = 8`; un render fallido se borra), `renderShareCard` (renderer de producción: `ImageResponse` →
  `arrayBuffer()` antes de responder) y la malla de `public/` como `data:` URI, leída una vez por modo.
- `lib/share-image/response.ts`: 404 `text/plain` + `no-store` sin API; 200 `image/png` con `public, max-age=31536000, immutable` si
  `v` es la vigente y `no-cache` si no. Sin `ETag`. Errores de API/render se propagan (500 + `render_error`).
- Tests: `lib/share-image/{model,theme,fonts,render,response}.test.ts`, `lib/share-image/card.test.tsx` (jsdom) y
  `tests/runtime/share-image.test.ts`.
- `progress/web-share-image/impl.md` (este informe).

**Tocados**
- `lib/i18n/dictionaries.ts`: `hero.profile.h1` (D4: «Software de principio a fin para sistemas que no pueden fallar.» / «End-to-end
  software for systems that can't afford to fail.») y `meta.shareImageAlt` = `'{name}: {headline}'` en ES y EN (D5).
- `lib/seo/metadata.ts`: `openGraph.images = [shareImageMeta]` y `twitter = { card: 'summary_large_image', images: [igual] }`.
- `next.config.ts`: `outputFileTracingIncludes['/og/\\[image\\]']` con los `.woff` y los `LICENSE` (D-2). Sin redirecciones ni cabeceras.
- `.github/workflows/ci.yml`: el smoke comprueba `og:image" content="https://floreslab.dev/og/services-es.png?v=` en `/` y la firma PNG
  (`89504e470d0a1a0a`) de `/og/services-es.png`. Sin variables nuevas.
- Tests: `lib/seo/metadata.test.ts` (OG-T6), `lib/i18n/i18n.test.ts` (OG-T7 + extra D4), `next.config.test.ts` (OG-T19),
  `tests/source.test.ts` (OG-T20, OG-T31), `tests/runtime/build.test.ts` (OG-T27), `tests/runtime/docker-layout.test.ts` (OG-T28 + extra),
  `tests/runtime/domain.test.ts` (OG-T29 reescribe HS-T23), `tests/deploy/deploy-files.test.ts` (OG-T30).
- Docs: `docs/web-standards.md` («SEO»: la imagen, versión, regla de `SHARE_IMAGE_REVISION`, cabeceras, fuentes, memo, clave escapada y
  `turbopackIgnore`; «Docker y despliegue»: el smoke), `AGENTS.md` (fila `app/` con `/og/…` y fila nueva `lib/share-image`) y `CLAUDE.md`
  («Endpoints propios» y usos de `SITE_URL`).

Sin dependencias nuevas (T296 verde), sin variables nuevas, sin eventos de log nuevos (T424 verde), sin `next/cache`.

## Mapa Tn → it()
| Tn | Archivo | `it()` |
|---|---|---|
| OG-T1 | `lib/share-image/model.test.ts` | «OG-T1: services carry the offer eyebrow and headline, the profile the label…» |
| OG-T2 | `lib/share-image/model.test.ts` | «OG-T2: a hostile resume leaks no sentinel, email, city nor country…» |
| OG-T3 | `lib/share-image/model.test.ts` | «OG-T3: the file names round-trip through parseShareImageFile…» |
| OG-T4 | `lib/share-image/model.test.ts` | «OG-T4: the version is 16 hex, stable (also for another key order)…» |
| OG-T5 | `lib/share-image/model.test.ts` | «OG-T5: shareImageMeta gives the versioned URL of the file…» |
| OG-T6 | `lib/seo/metadata.test.ts` | «OG-T6: each page has one Open Graph image (its shareImageMeta)…» |
| OG-T7 | `lib/i18n/i18n.test.ts` | «OG-T7: meta.shareImageAlt exists in ES and EN with {name} and {headline}…» |
| OG-T8 | `lib/share-image/theme.test.ts` | «OG-T8: plano mirrors :root (accent-plano), obra mirrors [data-mode="services"]…» |
| OG-T9 | `lib/share-image/fonts.test.ts` | «OG-T9: exactly 4 latin .woff of @fontsource read from node_modules…» |
| OG-T10 | `lib/share-image/card.test.tsx` | «OG-T10: initials, eyebrow, headline, name and host in that order…» |
| OG-T11 | `lib/share-image/render.test.ts` | «OG-T11: each of the 4 variants is a PNG of 1200x630 under 300 KB…» |
| OG-T12 | `lib/share-image/render.test.ts` | «OG-T12: rendering the 4 variants with «ñ á é í ó ú ü ¿ ¡ « » — · €»…» |
| OG-T13 | `lib/share-image/render.test.ts` | «OG-T13: a 120-character name and a 300-character label…» |
| OG-T14 | `lib/share-image/render.test.ts` | «OG-T14: one render per version (sequential and simultaneous requests)…» |
| OG-T15 | `lib/share-image/render.test.ts` | «OG-T15: a failed render rejects and is not kept…» |
| OG-T16 | `lib/share-image/render.test.ts` | «OG-T16: the API is asked on every request…» |
| OG-T17 | `lib/share-image/response.test.ts` | «OG-T17: with the current v the PNG is immutable for a year…» |
| OG-T18 | `lib/share-image/response.test.ts` | «OG-T18: an unknown file is a plain-text 404 with no-store…» |
| OG-T19 | `next.config.test.ts` | «OG-T19: the share image route ships the @fontsource .woff and their LICENSE…» |
| OG-T20 | `tests/source.test.ts` | «OG-T20: lib/share-image and the /og/ route use no next/cache…» |
| OG-T21 | `tests/runtime/share-image.test.ts` | «OG-T21: each page declares one og:image and one twitter:image…» |
| OG-T22 | `tests/runtime/share-image.test.ts` | «OG-T22: each declared URL is a 1200x630 PNG with the colours of its mode…» |
| OG-T23 | `tests/runtime/share-image.test.ts` | «OG-T23: the version is stable while the content is…» |
| OG-T24 | `tests/runtime/share-image.test.ts` | «OG-T24: unknown names are 404 without asking the API…» |
| OG-T25 | `tests/runtime/share-image.test.ts` | «OG-T25: with the image in memory, an API that answers 503…» |
| OG-T26 | `tests/runtime/share-image.test.ts` | «OG-T26: the sitemap does not list /og/, robots.txt does not block it…» |
| OG-T27 | `tests/runtime/build.test.ts` | «OG-T27 (T26): the share image route is dynamic…» |
| OG-T28 | `tests/runtime/docker-layout.test.ts` | «OG-T28: the standalone carries the 4 .woff of the share image…» |
| OG-T29 | `tests/runtime/domain.test.ts` | «OG-T29 (HS-T23, T88): with SITE_URL=https://example.test…» (HS-T23 ampliado) |
| OG-T30 | `tests/deploy/deploy-files.test.ts` | «OG-T30: the smoke checks that / declares og:image…» |
| OG-T31 | `tests/source.test.ts` | «OG-T31: docs/web-standards.md describes the share image…» |

**Tests extra fuera del plan**
- `lib/i18n/i18n.test.ts` «extra (D4): the profile headline is the one Julio approved on 2026-11-25…»: fija el titular aprobado en ES y EN
  (el plan decía que ningún test lo miraba; así un revert accidental se ve).
- `tests/runtime/docker-layout.test.ts` «extra (OG): the standalone holds no project sources…»: el standalone no lleva `app/`, `lib/`,
  `tests/`, `progress/`, `deploy/`… (regresión de D-1).
- Dentro de OG-T21 se comprueba además el orden de atributos crudo (`og:image" content="…`) que busca el smoke del CI (OG-T30).

## Criterio → tests
OG-A1 → T5, T6, T7, T21, T29 · A2 → T4, T23 · A3 → T11, T22 · A4 → T1, T2, T10, T13 · A5 → T14, T17, T20, T22 · A6 → T3, T15, T16, T18,
T22, T24, T25 · A7 → T12 · A8 → T9, T19, T20, T27, T28 (+ extra), T30 · A9 → T8, T11 · A10 → T26 · A11 → T31. Titular D4 → extra D4,
OG-T1/OG-T21 (el `h1` de la página y la imagen leen la misma clave).

## Desviaciones del plan (con motivo)
- **D-1 — `readFile(/*turbopackIgnore: true*/ …)` en `fonts.ts`.** Con la ruta dinámica (`SHARE_FONT_FILES[file]`) el build de Turbopack
  avisaba «Dynamic filesystem access causes tracing of the whole project» y el standalone **copiaba el repo entero** (`progress/`, `tests/`,
  `deploy/docker-compose.yml`, `design/`…). Es la salida que propone el propio aviso; las fuentes llegan por `outputFileTracingIncludes`,
  como decía el plan. La malla de `public/` (`path.join(process.cwd(), 'public', …)`) queda acotada a `public/` y no avisa.
  Lo vigila el test extra de `docker-layout.test.ts`.
- **D-2 — Clave `'/og/\\[image\\]'` (corchetes escapados) en `outputFileTracingIncludes`, no `'/og/[image]'`.** El plan lo comprobó con el
  picomatch de JS de Next, pero con Turbopack ese código no se usa (`collectBuildTraces` solo corre con webpack): en el build real, la
  clave sin escapar se ignora en silencio (los `LICENSE` no llegaban al standalone; OG-T28 fallaba). Escapada, como en el ejemplo de la
  documentación (`output.md`), los `LICENSE` llegan. OG-T19 comprueba la clave escapada y OG-T28 el efecto real. Observación fuera de
  alcance: la clave existente `'/[[...slug]]'` tiene el mismo problema y probablemente no hace nada; hoy no importa porque la página
  importa `getCvPdf` y Turbopack ya traza los `.woff` del PDF. No se tocó (OG-T19 pide que siga igual).
- **D-3 — OG-T12 deja pasar las URL `data:`.** El plan pedía «`fetch` llamado 0 veces». `next/og` llama a `fetch` con el `data:` URI de su
  wasm (una vez por proceso, sin red), así que el espía delega las `data:` al `fetch` real y rechaza y anota cualquier otra; el test exige
  0 URL no `data:` y que todas las llamadas sean `data:`. Cumple OG-A7 (cero peticiones de red: ni fuentes remotas ni emoji).
- **D-4 — Titular con `lineClamp: 4` (no 3).** El titular de D4 (64/58 caracteres) ocupa 4 líneas a 88 px en la columna de 680 px; con 3 salía
  cortado («SISTEMAS QUE NO P…»). Se mantienen 88 px y la composición; cabe en vertical incluso con ceja de 2 líneas (probado con una
  ceja de 300 caracteres). OG-T10 comprueba 4. Alternativa si Julio prefiere 3 líneas: bajar a ≈76 px en las 4 imágenes (subiendo
  `SHARE_IMAGE_REVISION`).
- **D-5 — Sonda del núcleo.** `SHARE_CARD_PROBES.core` está en el núcleo pero por encima de las iniciales (30 % de su alto desde el centro),
  no en el centro exacto, donde caería sobre el trazo de «AE». La de fondo es el centro de una celda de la malla en el margen derecho
  (1176, 582), lejos de las líneas.
- **D-6 — OG-T7 en `lib/i18n/i18n.test.ts`.** Ese archivo no está en la lista de §2.3, pero §2.5 lo nombra para OG-T7 («existente»).
- **D-7 — Idioma de las docs.** El leader pidió docs en inglés, pero `docs/web-standards.md`, `AGENTS.md` y `CLAUDE.md` están enteros en
  español (el plan lo anota en D9/R9) y OG-T31 busca «imagen para compartir» en `CLAUDE.md`. Las líneas añadidas siguen el idioma de
  cada documento (español). Los comentarios de código están en inglés. Si se quieren en inglés, son tres párrafos.

## Imágenes para Julio (D11)
Generadas con la ruta real: `npm run build`, el standalone en el puerto 3200 (`CV_API_URL=https://cv-api.floreslab.dev`, solo lectura,
`SITE_URL=https://floreslab.dev`), URL leída del `og:image` de cada página y descargada; el servidor se paró después. En
`/private/tmp/claude-501/-Volumes-Externo-Repos-thinking/264f8c77-0c29-4211-a6c7-3089f56ad8a5/scratchpad/og-final/`:
- `services-es.png` (99 322 B), `profile-es.png` (105 595 B), `services-en.png` (96 670 B), `profile-en.png` (101 749 B).
- Las 4: 200 `image/png`, `public, max-age=31536000, immutable`, `og:image` = `twitter:image`, `twitter:card=summary_large_image`, `alt`
  «Julio Flores: <titular>». Primera imagen ≈1,26 s (API real + carga de wasm), las siguientes ≈140-170 ms (M4; NAS sin medir, R3).
- A mirar en D11: en `services-es` la ceja «desarrollo a medida · webs, APIs y plataformas» ocupa 2 líneas (la caja llega al ancho de la
  columna); en el Perfil el titular va en 4 líneas (D-4).

## Notas para el reviewer
- `SHARE_IMAGE_REVISION` empieza en 1. Cualquier cambio visual (incluido aceptar o revertir D-4) debe subirla.
- El cambio de titular es visible en el `h1` del Perfil: `history.md` y `close.md` lo deben mencionar (indicación del plan).
- `card.tsx` lleva atributos `data-part` solo para los tests; Satori los ignora (los renders de OG-T11/T22 lo confirman).

---

# Impl — web-share-image (ronda 2, 2026-11-26)

Correcciones pedidas en `review.md` (ronda 1, «Cambios requeridos»), solo esas tres. Sin git de escritura; mismas exclusiones que la
ronda 1. El `next dev` de Julio en :3100 no se tocó. Node v22.23.1.

## Resultado
`done`. Ningún cambio visual (los vértices y el dibujo son los mismos), así que `SHARE_IMAGE_REVISION` sigue en 1.

| Comando | Resultado |
|---|---|
| `npm run lint` | verde |
| `npm run typecheck` | verde |
| `npm test` | **163 archivos / 764 tests**, todo verde (sin flakes de T53 ni T379 en esta ejecución) |
| `npm run build` | verde; `ƒ /og/[image]` |

## Cambios
| # | Pedido | Hecho |
|---|---|---|
| 1 | `fonts.ts`: sin copia del buffer ni `as ArrayBuffer` | `ShareFont.data` pasa a `Buffer` (el `FontOptions.data` de Satori es `Buffer \| ArrayBuffer`) y `readFace` devuelve el `Buffer` de `readFile` tal cual. Comentario de `ShareFont` ajustado y el de la copia, quitado. OG-T9 no cambia (`byteLength` sirve igual). |
| 2 | Aserciones `as` evitables | `card.tsx`: tipos `Point` y `Hexagon` (tupla de 6); `vertices()` devuelve `Hexagon` y `middle[4]` se tipa sin `as`. `render.ts`: la LRU expulsa con `const oldest = cache.keys().next(); if (oldest.done) break; cache.delete(oldest.value);`. |
| 3 | Helper PNG duplicado | Nuevo `tests/helpers/png.ts` con `decodePng(png: Uint8Array)` y `distance()`. Lo usan `lib/share-image/render.test.ts` (OG-T11, OG-T12, OG-T13) y `tests/runtime/share-image.test.ts` (OG-T22); ninguno importa ya `pngjs` directamente. |

## Archivos tocados
- `lib/share-image/fonts.ts`, `lib/share-image/card.tsx`, `lib/share-image/render.ts`
- `lib/share-image/render.test.ts`, `tests/runtime/share-image.test.ts`
- `tests/helpers/png.ts` (nuevo)

El mapa `Tn → it()` y `criterio → tests` de la ronda 1 no cambia: no se agregó, quitó ni renombró ningún `it()` (las líneas de
`render.test.ts` y `share-image.test.ts` se corren unas 10 y 6 líneas hacia arriba).
