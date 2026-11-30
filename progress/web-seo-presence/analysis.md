# Analysis — web-seo-presence (2026-11-24)

Plan de las tres partes del brief (`progress/web-seo-presence/brief.md`). Se parte en **dos slugs de código y una tarea solo de docs**,
uno detrás de otro:

| Unidad | Prefijo (criterios / tests) | Qué cambia |
|--------|-----------------------------|------------|
| `web-search-console` (solo docs) | `GS-A*` (sin tests) | Runbook `docs/search-console.md`: verificar `floreslab.dev` por TXT en Cloudflare, enviar el sitemap, qué mirar después. No toca la web. |
| `web-share-image` | `OG-A*` / `OG-T*` | Imagen 1200×630 por página e idioma (4), generada con `next/og` en una ruta propia `/og/<página>-<idioma>.png?v=<versión>`; `og:image`, `twitter:image` y `twitter:card=summary_large_image` en las 4 páginas. |
| `web-services-jsonld` | `SD-A*` / `SD-T*` | JSON-LD de Servicios (ES/EN): `@graph` con el `Person` (con `@id`) y un `Service` por servicio de la API, enlazado por `provider`. El Perfil sigue con `Person`. |

Prefijos libres: en tests y `progress/` solo aparecen `BA`, `CO`, `FF`, `FS`, `HS`, `HX`, `PA`, `PD`, `RF`, `SC` y `TR`. Un test reescrito
lleva el id nuevo y cita el viejo entre paréntesis (p. ej. «SD-T11 (HS-T23)»).

---

## Validación de Julio (2026-11-25)

Julio: «titular A, prepara el borrador de logros y ok a todo». Quedan aprobadas **D1–D12 tal como se recomiendan**, con un cambio en D4:

- **D4 (cambiada) — titular del Perfil.** El de hoy («Construyo el núcleo que hace que todo funcione.») se sustituye, **en la página y en la
  imagen** (mismo texto; Julio: «tendríamos que actualizarlo en la web también para que usen el mismo»), por la opción A, más genérica
  que un titular solo de backend:
  - ES: **«Software de principio a fin para sistemas que no pueden fallar.»**
  - EN: **«End-to-end software for systems that can't afford to fail.»**

  Va en `web-share-image`: `lib/i18n/dictionaries.ts`, `hero.profile.h1` en ES y EN (la imagen del Perfil lo lee de ahí, como el `h1`).
  No lo mira ningún test de la app; `scripts/parity/render-reference.test.ts:24` comprueba el `h1` del `.dc.html` de referencia, no el de
  la web, y no cambia. La entrada de `history.md` y el `close.md` lo deben mencionar como cambio visible del Perfil.
- **D10 — orden:** `web-search-console` (el leader escribe `docs/search-console.md`; no toca `docs/web-standards.md` para no cruzarse
  con los slugs de código) → `web-share-image` → `web-services-jsonld`.
- **D12:** anotado como tarea aparte (regla de caché del PDF en Cloudflare), fuera de este plan.

## 0. Lo verificado (2026-11-24)

Los experimentos se hicieron **fuera del repo**, en el scratchpad de la sesión (scripts de render y una app Next mínima que reutiliza
`node_modules` del repo). No se conservan ni se citan como fuente; lo que cuenta son sus resultados, anotados abajo.

### 0.1 Estado del repo y versiones
- Según el brief: rama `feature/nas-autodeploy` = `develop` (`8e20fe6`). Sin commitear: `deploy/docker-compose.yml` (de Julio),
  `progress/current.md` (leader) y `web-featured-stack` (en review). **No se hicieron operaciones git.**
- Versiones instaladas (`node_modules/*/package.json`): `next` 16.4.5, `react` 19.3.1, `@fontsource/barlow-condensed`,
  `@fontsource/ibm-plex-mono` e `@fontsource/ibm-plex-sans` 5.3.0 (las tres en `dependencies`), `vitest` 5.1.0, `pngjs` 7.0.0 (dev).
  `next/og` es `next/dist/compiled/@vercel/og` 1.0.1 (va dentro de `next`). **No hace falta ninguna dependencia nueva** (T296 sigue en verde).
- Ninguno de los tres slugs toca los archivos de `web-featured-stack` (`components/project-featured.*`, `components/projects.test.tsx`,
  `components/project-featured.module.test.ts`) ni `deploy/docker-compose.yml`.

### 0.2 Producción (`curl`, solo lectura)
- `https://floreslab.dev/`:
  - `og:title`, `og:description`, `og:url`, `og:site_name`, `og:locale` (+`alternate`), `og:type=website`, `twitter:card=summary`
    con título y descripción. **Sin `og:image` ni `twitter:image`.**
  - Un único JSON-LD `Person` (con `PostalAddress`: localidad y país) e **`inLanguage`**, que no es propiedad válida de `Person` (§0.7).
  - Con los UA de un navegador, `LinkedInBot`, `WhatsApp`, `facebookexternalhit`, `Slackbot`, `Twitterbot` y `Googlebot`, las etiquetas
    `og:*` salen dentro de `<head>`. Los rastreadores de previsualización están, además, en la lista de «HTML-limited bots» de Next
    (`dist/shared/lib/router/utils/html-bots.js`, l. 15), para los que el metadata no se transmite en streaming
    (`docs/01-app/01-getting-started/14-metadata-and-og-images.md`, l. 125).
- Cabeceras vistas en Cloudflare (`cf-cache-status`):

  | Ruta | `cache-control` que llega al cliente | `cf-cache-status` |
  |---|---|---|
  | `/` (HTML) | `private, no-cache, no-store, max-age=0, must-revalidate` | `DYNAMIC` |
  | `/cv-julio-flores-es.pdf` (el origen manda `no-cache` + `ETag`) | **`max-age=14400`** | `MISS` |
  | `/icon.svg`, `/robots.txt` | `public, max-age=14400, must-revalidate` | `MISS` / `EXPIRED` |
  | `/sitemap.xml` | `public, max-age=0, must-revalidate` | `DYNAMIC` |

  Cloudflare reescribe el `Cache-Control` de las extensiones cacheables al **TTL de navegador por defecto (4 h)** (§0.6). Para el PDF
  eso anula su `no-cache`: queda anotado como observación fuera de alcance (D12).
- `robots.txt`: `Allow: /`, `Disallow: /admin/`, `Sitemap: https://floreslab.dev/sitemap.xml`. El sitemap lista las 4 páginas con
  sus alternates.
- DNS: `floreslab.dev` usa los NS de Cloudflare (`kianchau`, `macy`) y **hoy no tiene ningún registro TXT**.
- `cv-api.floreslab.dev`: `/` da 404 JSON, `/openapi.json` da 200 JSON y `/robots.txt` es el robots gestionado por Cloudflare (solo
  comentarios de «content signals», sin directivas). Importa para Search Console: una propiedad de dominio cubre los subdominios.

### 0.3 Contrato y datos de la API (sin copiar datos reales)
- `openapi.json` (descargado hoy):
  - `Service` = `{ id, title, summary, price?: ServicePrice | null }`; `price` nulo significa «a consultar».
  - `ServicePrice` = `{ from: number («Importe mínimo, sin impuestos»), currency: string («Moneda ISO 4217») }`.
  - `Profile.name` y `Profile.label` son obligatorios.
  - Coincide con `lib/api/types.ts` y `parseService` (`lib/api/validate-content.ts`, l. 57-72). El parser solo copia
    `id, title, summary, price`: cualquier otro campo se descarta.
- En vivo (`/api/v1/services?lang=es|en`, solo la forma): **6 servicios por idioma, ninguno con precio** (todos «a consultar»).
  Títulos de 14 a 27 caracteres y resúmenes de 97 a 148. `profile.label` tiene 45 caracteres; los perfiles externos son LinkedIn y GitHub.
- Fixtures «Ada Ejemplo» (`tests/fixtures/content.ts`): `servicesEs/En` = `web` (1500 EUR), `api` (`price: null`) y `audit`
  (`from: 0`). Cubren los tres casos de precio sin tocar nada.

### 0.4 Next 16.4.5: convenciones de imagen, catch-all y `trailingSlash`
Fuentes: la documentación del paquete (`node_modules/next/dist/docs/…`), su código compilado (`node_modules/next/dist/…`) y dos
`next build` de una app mínima en el scratchpad.

**`opengraph-image` / `twitter-image` bajo `app/[[...slug]]` no se puede usar.**
- Las convenciones están en `docs/01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`:
  - l. 15-30: los archivos estáticos admiten `.jpg/.png/.gif`, con un límite de 5 MB (`twitter-image`) y 8 MB (`opengraph-image`).
  - l. 78-93: también hay versiones generadas (`.js/.ts/.tsx`), «statically optimized» salvo que usen APIs de petición o configuración dinámica.
  - l. 215-247: `params` llega con los parámetros desde la raíz hasta el segmento.
- La ruta que genera Next es el segmento más el nombre del archivo: `normalizeMetadataRoute` produce `/[[...slug]]/opengraph-image/route`
  (`dist/lib/metadata/get-metadata-route.js`, l. 133-153). Tras un catch-all no puede ir otro segmento
  (`dist/shared/lib/router/utils/sorted-routes.js`, l. 65-72).
- **Comprobado:** con `app/[[...slug]]/opengraph-image.tsx`, `next build` falla con
  `Error: Optional catch-all must be the last part of the URL in route "/[[...slug]]/opengraph-image".`

**Un `app/opengraph-image.tsx` en la raíz no sirve.**
- **Comprobado** en la app mínima: compila (`○ /opengraph-image`, estática), pero su imagen **no aparece** en las páginas del catch-all,
  ni cuando la página no fija `openGraph.images`. La página siempre fija `openGraph`, y la fusión es superficial: un `openGraph` más
  profundo reemplaza entero al anterior (`generate-metadata.md`, l. 1336-1348).
- `generate-metadata.md`, l. 114, dice que el metadata de archivo tiene prioridad. En la práctica, con el catch-all, no llega.
- Aunque llegara, sería una sola imagen para las cuatro páginas. Con `generateImageMetadata` (`generate-image-metadata.md`, l. 43-52 y
  136-142: cada `id` es otra imagen del mismo segmento) habría varias imágenes en **todas** las páginas, no una por página.
- Además, `/opengraph-image` no tiene extensión: con `trailingSlash` responde **308 → `/opengraph-image/`** (comprobado), un salto más.
- Se construiría sin API, así que el nombre tendría que ir escrito en el repo.

**Una ruta propia `app/og/[image]/route.ts` funciona.** Comprobado con webpack y con Turbopack (este último con el servidor standalone):
- `/og/services-es.png` → 200 `image/png`, sin redirección, y conserva el `Cache-Control` que pone el handler (`public, max-age=3600` en
  la prueba). La query `?v=…` no cambia nada.
- `/og/services-es.png/` → **308 → `/og/services-es.png`**. `trailingSlash` no añade barra a rutas con extensión y quita la que sobra:
  - `docs/.../05-config/01-next-config-js/trailingSlash.md`, l. 20-26;
  - `dist/lib/load-custom-routes.js`, l. 529-552, con las dos reglas internas `/:file(…\.\w+)/` → `/:file` y `/:notfile(…)` → `/:notfile/`.
- El segmento estático `og` tiene prioridad sobre `[[...slug]]`. `/og/` (sin archivo) cae en el catch-all; en la web real,
  `resolveRoute(['og'])` da `null` y el layout responde 404 **sin llamar a la API**.
- La tabla de rutas sale `ƒ /og/[image]`.
- El standalone de Turbopack incluye solo `next/dist/compiled/@vercel/og/resvg.wasm` y el handler sirve un PNG válido.
- `HEAD` funciona sin código propio: Next lo implementa llamando a `GET`
  (`dist/server/route-modules/app-route/helpers/auto-implement-methods.js`, l. 36-47; probado: 200 `image/png`).
- `proxy.ts` no interviene: su matcher es `['/admin', '/admin/((?!api/images(?:/|$)).*)']`.

**Metadata.**
- Con `openGraph.images: [{ url, width, height, type, alt }]` salen `og:image`, `og:image:type`, `og:image:width`, `og:image:height` y
  `og:image:alt` (probado).
- Si `twitter` no fija `images`, Next las copia de `openGraph` (`dist/lib/metadata/metadata-resolution-primitives.js`, l. 393-423). La
  tarjeta pasa a `summary_large_image` en cuanto hay imágenes (`dist/lib/metadata/resolvers/resolve-opengraph.js`, l. 163-175; probado).
- El plan los fija **explícitos** (`twitter: { card, images }`), para no depender de esa herencia. Referencia: `generate-metadata.md`,
  l. 674-702.

**`ImageResponse` (`next/og`).**
- Opciones (`docs/01-app/03-api-reference/04-functions/image-response.md`, l. 14-37): `width`/`height` (1200×630 por defecto), `fonts`,
  `emoji`, `status` y `headers`.
- Comportamiento (l. 47-52):
  - Satori + Resvg → PNG.
  - Solo flexbox y un subconjunto de CSS: sin `display: grid`.
  - Límite de **500 KB** de bundle, que importa en edge; aquí las fuentes se leen del disco en runtime.
  - **Solo `ttf`, `otf` y `woff`: no `woff2`.**
- `dist/server/og/image-response.js`, l. 30-69: la respuesta es un `ReadableStream` que **renderiza al leer el cuerpo**. En producción,
  la cabecera por defecto es `public, max-age=0, must-revalidate` (l. 56-58).
- **Comprobado:** con una fuente rota, el constructor devuelve `status 200` y el error salta **al leer el cuerpo**
  (`Unsupported OpenType signature`). Si se devolviera tal cual, llegaría un 200 con el cuerpo cortado. Por eso hay que renderizar a
  `ArrayBuffer` antes de construir la respuesta.
- `@vercel/og` llama a `loadAdditionalAsset` cuando un carácter no está en las fuentes dadas, y no se puede desactivar
  (`dist/compiled/@vercel/og/index.node.js`, l. 20500-20507):
  - Pide una fuente de respaldo a `fonts.googleapis.com`, **enviando ese texto en `text=`** (l. 20432-20450).
  - Para emoji, la pide a `cdn.jsdelivr.net` (l. 20455-20460).
  - Si falla, escribe `console.error` (l. 20476-20478).
  - Ver OG-A7.
- `outputFileTracingIncludes`: las claves se comparan con picomatch (`dot`, `contains`) contra la ruta normalizada
  (`dist/build/collect-build-traces.js`, l. 477-486). **Comprobado** con el picomatch de Next: la clave `'/og/[image]'` casa con
  `/og/[image]` y `/og/[image]/route`, como ya casa `'/[[...slug]]'`.

### 0.5 Render real con las fuentes del repo (scratchpad, Apple M4, `NODE_ENV=production`)
- Fuentes: los `.woff` de `@fontsource/*@5.3.0` (Barlow Condensed 700, IBM Plex Mono 400/500, IBM Plex Sans 400). Los glifos se ven
  bien, incluidos «Ú», «í» y «·».
  - **El problema del espacio de IBM Plex Mono en el PDF** (`docs/web-standards.md`, «Gotcha») es de fontkit. Satori usa otro parser
    y el texto mono sale con sus espacios correctos.
- Tiempo por render: **≈370 ms el primero** (carga los wasm) y **≈65 ms en caliente**. Una variante con `clipPath` y `lineClamp` tardó
  169 ms en un proceso nuevo.
- Tamaño del PNG: **75-90 KB**.
- Memoria (RSS): 45 MB tras cargar `next/og`, **103 MB tras el primer render** y 113 MB tras 21 renders.
- Satori dibuja:
  - un hexágono con `clipPath: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)` y las iniciales encima;
  - polígonos en SVG en línea;
  - el fondo de malla con `backgroundImage: url(data:image/svg+xml;base64,…)` y `backgroundSize: 84px 48.5px`;
  - `textTransform: uppercase`;
  - `lineClamp` con puntos suspensivos.
  - Con textos de 260 caracteres se recortan bien (2 y 3 líneas). Si el nombre y el dominio van en el mismo elemento, el recorte se
    come el dominio: van en elementos separados.

### 0.6 Cloudflare (documentación oficial, consultada hoy)
- «Default cache behavior»: Cloudflare cachea **por extensión**, y **`png` y `pdf`** están en la lista por defecto.
  - No cachea si `Cache-Control` es `private`, `no-store`, `no-cache` o `max-age=0`.
  - Sí cachea si es `public` con `max-age > 0`.
  - No cachea HTML por defecto.
- «Cache keys»: la clave por defecto incluye la **query string completa**. `?v=<versión>` crea otra entrada.
- «Browser Cache TTL»: el valor por defecto es 4 h. Cloudflare **sustituye** el `max-age` del origen si es menor (coincide con lo visto
  en §0.2), salvo que esté en «Respect Existing Headers».

### 0.7 schema.org y Google (documentación oficial, consultada hoy)
- `schema.org/ProfessionalService`:
  - Jerarquía: `Organization > LocalBusiness` y `Place > LocalBusiness`.
  - Literal de la página: «The general ProfessionalService type for local businesses was **deprecated due to confusion with Service**».
- Google, «Local business» structured data: **obligatorios `address`** («The physical location of the business») **y `name`**;
  recomendados `telephone`, `priceRange` y `geo`.
- `schema.org/Service`:
  - `provider` acepta `Organization` o `Person`; `offers`, `Offer` o `Demand`; `areaServed` y `serviceType` son opcionales.
  - `Offer.priceSpecification` acepta `PriceSpecification`.
  - `PriceSpecification.minPrice` es «The lowest price if the price is a range»; `valueAddedTaxIncluded` indica si el IVA está incluido.
- `schema.org/hasOfferCatalog` se usa en `Organization`, `Person` y `Service`. `schema.org/inLanguage` se usa en `BroadcastService`,
  `CommunicateAction`, `CreativeWork`, `Event`, `LinkRole`, `PronounceableText` y `WriteAction`: **no en `Person`**.
- Google, «General structured data guidelines»:
  - «Your structured data must be a true representation of the page content».
  - «Don't mark up content that is not visible to readers of the page».
  - «Don't mark up irrelevant or misleading content, such as fake reviews».
  - El ejemplo con `@id` enlaza entidades entre bloques.

### 0.8 Search Console (ayuda oficial, «Verify your site ownership»)
- El registro DNS «is the **only way** to verify a Domain property»; los métodos de HTML, meta, Analytics y Tag Manager son solo para
  propiedades de prefijo de URL.
- Se añade un TXT con Host/Name vacío o `@` y el valor que da Search Console. Después, «Verify».
- La propagación puede tardar de minutos a «two or three days».
- «To stay verified, don't remove the DNS record»: Google lo comprueba periódicamente y, si falta, avisa y retira el permiso tras un
  periodo de gracia.
- **No hace falta código**: ni meta de verificación ni variable de entorno.

### 0.9 Barandillas que condicionan el plan
- **BA-T12/BA-T13** (`app/fonts.test.ts`): `app/fonts/` tiene exactamente los 7 `.woff2`. No se pueden añadir fuentes ahí, y `next/og`
  no lee `woff2`.
- **T296** (`tests/source.test.ts`): las mismas dependencias y 18 devDependencies.
- **T17**: sin `next/cache` ni `unstable_cache` en producción. **T68**: la memo del PDF tiene un tope constante; se replica el patrón.
- **T424**: cada evento de log debe figurar en `docs/web-standards.md`. El plan **no añade eventos**: usa `api_call` y `render_error`,
  que ya existen.
- **BA-T42** (`lib/i18n/i18n.test.ts`): ES y EN con las mismas claves, todas cadenas no vacías.
- **HS-T14** (`lib/seo/json-ld.test.ts`) exige `inLanguage` en `Person`. **HS-T23** (`tests/runtime/domain.test.ts`) lee `ld.url` en la
  raíz del JSON-LD de `/`: con un `@graph` en Servicios hay que reescribirlo.
- **PD-T13** (`lib/pdf/theme.test.ts`) es el precedente de los colores en TS: un espejo de los tokens de `globals.css`, comprobado con
  `tokensOf`.
- El PDF es el precedente de las rutas binarias (`app/cv-julio-flores-*.pdf/route.ts`, `lib/pdf/build-cv-pdf.ts`): consulta la API en
  cada petición, guarda en memoria por contenido con tope y responde 5xx si la API cae, aunque haya copia.
- CI: el smoke del contenedor (`.github/workflows/ci.yml`, l. 95-135) y su vigilante de texto (`tests/deploy/deploy-files.test.ts`,
  HS-T28 y T426).
- **Referencia visual:**
  - `design/artifact-v2/project/LinkedIn.dc.html` («Portada de LinkedIn», 1584×396): hexágono de puertos con el núcleo lima y «JF» a la
    izquierda; a la derecha, ceja mono sobre lima, titular Barlow Condensed 700 en mayúsculas a 88 px y pie mono en `#B5CABB`.
  - `Marca.dc.html` fija los modos: «plano · perfil profesional» (fondo `#0F2A1F`, lima `#C6F24E`) y «obra · ofertas de desarrollo»
    (papel `#F4F3EC`, esmeralda `#2FC98A`).

---

## 1. Decisiones (recomendación senior)

### 1.1 Método de generación: dinámica, en una ruta propia, versionada y cacheada por contenido
**Recomendación:** `app/og/[image]/route.ts` con `ImageResponse` de `next/og`, en runtime (Node). Depende de la API solo para el nombre
(y, en el Perfil, el titular profesional); el resto sale de los diccionarios. Por qué:

- **Contenido desde la API, sin copias en el repo.** El nombre y el titular profesional son de la API. Una imagen estática obligaría a
  escribirlos en el repo y se desfasaría cuando Julio edite desde `/admin`.
- **Coste acotado:**
  - Memo en memoria **por versión de contenido**, con tope constante, como el PDF. Solo se renderiza cuando cambia el contenido o tras
    reiniciar.
  - Cada petición de imagen hace **una** lectura de la API (`getResume`, red interna), igual que el PDF: la regla «sin respaldo» se respeta.
  - La URL lleva `?v=<versión>`. Con `v` vigente la respuesta es `public, max-age=31536000, immutable`, y Cloudflare la cachea en el
    borde: `png` es extensión cacheable y la query forma parte de la clave. Los rastreadores que vuelvan por la misma versión no llegan al NAS.
- **URLs que cambian con el contenido.** LinkedIn, Facebook y WhatsApp guardan la imagen por URL. Si Julio cambia el nombre, el titular
  o un texto, la página (siempre dinámica) apunta a otra `v` y la previsualización nueva sale con la imagen nueva.
- **API caída.** La página ya da 500, así que nadie puede compartirla. Si la API cae entre la página y la imagen, la imagen da 5xx (con
  `api_call` + `render_error`) y la tarjeta sale sin imagen: igual que hoy, nunca peor. **No se sirve una imagen vieja**, ni siquiera si
  está en memoria (regla del PDF, T66).
- **Errores de render.** Se renderiza a `ArrayBuffer` antes de responder (§0.4). Un fallo es un 500 limpio, nunca un 200 con el cuerpo
  roto, y no se guarda en la memo.
- **Desacoplada de la página.** `generateMetadata` solo calcula la versión (hash de unos pocos textos, sin render). La página no paga
  los ≈0,4-1 s del primer render; ver la alternativa descartada OG-X4.

### 1.2 Variantes: 4 imágenes (Servicios y Perfil × ES/EN)
**Recomendación:** una por página e idioma, porque las dos páginas son dos públicos con dos titulares y dos modos visuales:
- **Servicios** (clientes): modo **obra**, papel `#F4F3EC`, esmeralda `#2FC98A`, titular «Tu producto, con una arquitectura que aguanta.».
- **Perfil** (reclutadores): modo **plano**, bosque `#0F2A1F`, lima `#C6F24E`, titular «Construyo el núcleo que hace que todo funcione.».

Es lo que define la hoja de marca: lima cuando habla como profesional y esmeralda cuando ofrece. El coste marginal es casi nulo: la
misma plantilla con otro tema y otros textos.

### 1.3 Tipografías de la imagen
**Recomendación:** los **`.woff`** de `@fontsource/*@5.3.0` (subconjunto `latin`), leídos de `node_modules/@fontsource/<familia>/files/`
en runtime, **sin copias**. Es el mismo mecanismo que el PDF (`lib/pdf/fonts.ts`).

| Cara | Archivo | Uso | Bytes |
|---|---|---|---|
| Barlow Condensed 700 | `barlow-condensed-latin-700-normal.woff` | titular, iniciales | 18 824 |
| Barlow Condensed 600 | `barlow-condensed-latin-600-normal.woff` | nombre (como el logotipo de `Marca`) | ≈19 000 |
| IBM Plex Mono 500 | `ibm-plex-mono-latin-500-normal.woff` | ceja | 13 156 |
| IBM Plex Mono 400 | `ibm-plex-mono-latin-400-normal.woff` | pie (dominio) | 13 144 |

- **Formato:** `next/og` no lee `woff2`, y `app/fonts/` debe seguir con sus 7 `woff2` (BA-T12). Los `.woff` ya están en
  `dependencies` y ya se publican en el standalone para el PDF.
- **Licencia:** OFL-1.1 (campo `license` de cada `package.json`; `LICENSE` en cada paquete). Se usan sin modificar, así que no aplica
  el «Reserved Font Name».
- **Dónde viven:** se añade `outputFileTracingIncludes['/og/[image]']` con `./node_modules/@fontsource/**/*.woff` y
  `./node_modules/@fontsource/*/LICENSE`, para que la imagen Docker lleve la licencia junto a las fuentes.

### 1.4 JSON-LD de servicios: `Service` + `provider` → `Person` (no `ProfessionalService`)
**Recomendación:**
- En las páginas de Servicios, un único `<script type="application/ld+json">` con `@graph`:
  - el `Person` de siempre, con `@id = ${SITE_URL}/#person`;
  - un nodo `Service` por servicio de la API, con `name`, `description` y `provider: { "@id": "${SITE_URL}/#person" }`.
- El Perfil sigue con un `Person` en la raíz, con el **mismo `@id`**. Así las 4 páginas hablan de la misma entidad.

Por qué no `ProfessionalService`:
1. schema.org lo da por obsoleto («deprecated due to confusion with Service»).
2. Es un `LocalBusiness`: Google exige una `address` física y recomienda un `telephone`, que la política de privacidad prohíbe. Julio
   trabaja en remoto y no publica dirección.
3. `Service` con `provider` describe exactamente lo que hay en la página, sin inventar nada.

Precios: **sí, pero solo los que da la API**, como `offers.priceSpecification` con `minPrice` (es un «desde»), `priceCurrency` y
`valueAddedTaxIncluded: false` (la API dice «sin impuestos» y la web, «+ impuestos»). «A consultar» (`price: null`) no lleva `offers`.
Hoy no hay ninguno (§0.3), así que la decisión solo afecta al futuro (D7). Nada de `aggregateRating`, `review`, `areaServed`,
`telephone` ni `priceRange`.

### 1.5 Partición y orden
**Recomendación:**
1. **`web-search-console` ya** (solo docs; lo escribe el leader, como permite `CLAUDE.md`). Julio puede verificar el dominio y enviar el
   sitemap hoy, porque no depende del código, y Search Console tarda días en acumular datos.
2. **`web-share-image`**: el problema visible (LinkedIn y WhatsApp sin imagen), el slug más grande y el que conviene validar antes en
   producción (caché de Cloudflare).
3. **`web-services-jsonld`**: pequeño y de bajo riesgo.

Los dos slugs de código son independientes. Se hacen en serie porque comparten `docs/web-standards.md` (SEO) y
`tests/runtime/domain.test.ts` (§5). Empiezan después de cerrar `web-featured-stack` (una tarea a la vez).

---

## 2. Slug A — `web-share-image` (prefijo `OG`)

### 2.1 Objetivo
- Que las 4 páginas públicas declaren:
  - `og:image` y `twitter:image`: la misma URL absoluta (desde `SITE_URL`), con su `alt`, `type`, `width` y `height`;
  - `twitter:card=summary_large_image`.
- Que esa URL sirva un PNG 1200×630 con el estilo v2: el hexágono con las iniciales, el nombre, la ceja, el titular de la página y el
  dominio. Generado en runtime, sin datos personales nuevos, sin variables nuevas, con coste acotado y sin empeorar el sitio si la API cae.

### 2.2 Diseño concreto

**URL y nombres** (`lib/share-image/model.ts`, puro):
- Archivo por ruta: `shareImageFile({ lang, page })` = `<page>-<lang>.png`, con los ids internos de `lib/i18n/routes.ts`:
  `services-es.png`, `profile-es.png`, `services-en.png`, `profile-en.png`.
- `parseShareImageFile(name)` devuelve la `Route` cuyo archivo es **exactamente** `name`, recorriendo `allRoutes()` (sin lista escrita
  a mano), o `null`.
- URL pública: `${siteUrl}/og/${file}?v=${version}`.

**Modelo de la tarjeta** — `shareCardModel(resume, route, siteUrl)` devuelve **solo** estos campos:
- `lang`, `page`;
- `initials`: `initials(profile.name)`, el helper de la cabecera;
- `name`: `profile.name`;
- `eyebrow`:
  - Servicios: `dict.hero.services.eyebrow`;
  - Perfil: `profile.label`, sin el « · país» del hero, para la miniatura;
  - cadena vacía si el texto, tras `trim()`, queda vacío;
- `headline`: `dict.hero[page].h1`, el mismo texto que el `h1` de la página;
- `host`: `new URL(siteUrl).host`.

Nada más: ni email, ni ciudad, ni país, ni resumen.

**Versión.**
- `shareImageVersion(model)` = los 16 primeros hex del sha256 de `JSON.stringify({ revision: SHARE_IMAGE_REVISION, ...model })`. El
  objeto se construye siempre con el mismo orden de claves.
- `SHARE_IMAGE_REVISION` es una constante entera. **Hay que subirla en cada cambio visual** (plantilla, tamaños, colores o fuentes).
  Lo documenta `docs/web-standards.md` y el reviewer lo comprueba.

**Metadata** (`lib/seo/metadata.ts`):
- `buildMetadata` añade
  `openGraph.images = [{ url, width: 1200, height: 630, type: 'image/png', alt }]` y `twitter = { card: 'summary_large_image', images: [igual] }`.
- `alt = interpolate(dict.meta.shareImageAlt, { name, headline })`.
- Título, descripción, canonical, hreflang y `og:url` no cambian.
- No hay lectura extra de la API: usa el `resume` que ya lee `generateMetadata`.

**Ruta** (`app/og/[image]/route.ts`): `export const dynamic = 'force-dynamic'` y un `GET` fino que delega en `lib/share-image/response.ts`.
1. `parseShareImageFile(image)` da `null` → **404** `text/plain`, `Cache-Control: no-store`, **sin llamar a la API**.
2. `getShareImage(route)` (`lib/share-image/render.ts`):
   - llama a `getResume(lang)` **en cada petición**; si falla, lanza → Next responde 500 y se registran `api_call` + `render_error`;
   - calcula el modelo y la versión, y busca en la memo.
3. Responde 200 con `Content-Type: image/png` y:
   - `Cache-Control: public, max-age=31536000, immutable` si `searchParams.get('v') === version`;
   - `Cache-Control: no-cache` en cualquier otro caso: sin `v` o con una `v` vieja, sirve el contenido actual sin fijarlo en ninguna caché.

Sin `ETag` ni 304: con URLs versionadas no aportan.

**Render y memo** (`lib/share-image/render.ts`):
- Memo `Map<version, Promise<Uint8Array>>` con orden LRU y `export const MAX_CACHED_SHARE_IMAGES = 8` (4 variantes × 2 versiones,
  ≈700 KB). Una promesa compartida evita renders duplicados con peticiones simultáneas.
- Un render fallido se borra de la memo y propaga el error, así que la siguiente petición reintenta. Sin evento de log nuevo: el
  `render_error` de `instrumentation.ts` ya cubre los route handlers.
- El render se inyecta (`renderer`, como en `getCvPdf`). El de producción es `new ImageResponse(<ShareCard …/>, { width, height, fonts }).arrayBuffer()`.
- Fuentes (`lib/share-image/fonts.ts`): las 4 rutas de §1.3, leídas **una vez por proceso** (promesa memorizada, `readFile` desde
  `process.cwd()`).
- La malla de fondo es `public/hex-grid-{plano,obra}.svg`, leída una vez y pasada como `data:` URI.

**Tema** (`lib/share-image/theme.ts`): espejo en TS de los tokens de `app/globals.css`, como `lib/pdf/theme.ts`.
- plano: `bg #0F2A1F`, `ink #F1F6EE`, `muted #B5CABB`, `accent #C6F24E`;
- obra: `bg #F4F3EC`, `ink #12382A`, `muted #486255`, `accent #2FC98A`;
- `accentInk #0A2016` en los dos;
- un test lo mantiene sincronizado.

**Plantilla** (`lib/share-image/card.tsx`): Server-only, con estilos en línea dentro del subconjunto de Satori. Todo `div` con más de un
hijo lleva `display: flex`. Composición: la «Portada de LinkedIn» adaptada a 1200×630.
- Fondo `bg` + malla del modo.
- **Izquierda (≈440 px):**
  - hexágonos concéntricos de contorno en SVG en línea, solo `polygon`/`line` y **sin `<text>`**, en `ink` a baja opacidad, como el
    banner;
  - el núcleo es un `div` con `clipPath` hexagonal en `accent`, con las iniciales en Barlow Condensed 700 y `accentInk`.
- **Derecha** (columna flex, márgenes ≥48 px):
  - ceja: IBM Plex Mono 500, 24 px, fondo `accent`, texto `accentInk`, `lineClamp: 2`; sin ceja si `eyebrow` está vacía;
  - titular: Barlow Condensed 700, mayúsculas, 88 px, `lineHeight: 0.92`, `ink`, `lineClamp: 3`;
  - pie: fila flex con el nombre (Barlow Condensed 600, mayúsculas, 32 px, `ink`, `lineClamp: 1`) y el dominio (IBM Plex Mono 400,
    24 px, `muted`, **sin recorte**).
- Tamaño mínimo de texto: 24 px, que son ≈11 px en el feed de LinkedIn (≈550 px de ancho).
- El módulo exporta `SHARE_CARD_PROBES` (un punto de fondo y el centro del núcleo) para que los tests muestreen píxeles.

**Configuración** (`next.config.ts`): solo la clave nueva de `outputFileTracingIncludes`. Ni redirecciones, ni cabeceras, ni variables.

### 2.3 Archivos a crear/tocar

**Crear**
- `app/og/[image]/route.ts`: GET fino, `force-dynamic`.
- `lib/share-image/model.ts`: archivos, parseo, modelo, versión y `shareImageMeta`.
- `lib/share-image/theme.ts`
- `lib/share-image/fonts.ts`
- `lib/share-image/card.tsx`
- `lib/share-image/render.ts`
- `lib/share-image/response.ts`
- Tests: `lib/share-image/model.test.ts`, `theme.test.ts`, `fonts.test.ts`, `card.test.tsx`, `render.test.ts`, `response.test.ts`
  (todos `// @vitest-environment node`, salvo `card.test.tsx` si usa jsdom) y `tests/runtime/share-image.test.ts`.

**Tocar**
- Código:
  - `lib/seo/metadata.ts`: imágenes OG y Twitter.
  - `lib/i18n/dictionaries.ts`: `meta.shareImageAlt` en ES y EN, con `{name}` y `{headline}` (texto en D5).
  - `next.config.ts`: `outputFileTracingIncludes['/og/[image]']`.
- Tests:
  - `lib/seo/metadata.test.ts`
  - `next.config.test.ts`
  - `tests/source.test.ts`: barandillas de `lib/share-image` y de la ruta.
  - `tests/runtime/build.test.ts`: T26 ampliado.
  - `tests/runtime/docker-layout.test.ts`: fuentes, LICENSE y wasm en el standalone.
  - `tests/runtime/domain.test.ts`: HS-T23 ampliado con `og:image`.
  - `tests/deploy/deploy-files.test.ts`: texto del smoke.
- CI: `.github/workflows/ci.yml`. El smoke comprueba que `/` declara `/og/services-es.png?v=` y que `/og/services-es.png` empieza por la
  firma PNG.
- Docs:
  - `docs/web-standards.md`: en «SEO», la imagen para compartir, con la ruta, la versión, `SHARE_IMAGE_REVISION`, las cabeceras, las
    fuentes y la memo.
  - `AGENTS.md`: fila `app/` con `/og/<página>-<idioma>.png` y fila nueva `lib/share-image`.
  - `CLAUDE.md`: la imagen en «Endpoints propios» y en la lista de usos de `SITE_URL`.

### 2.4 Criterios de aceptación
- **OG-A1 — Metadata.** Cada una de las 4 páginas tiene **exactamente** un `og:image` y un `twitter:image`:
  - la misma URL absoluta `${SITE_URL}/og/<page>-<lang>.png?v=<16 hex>`, de su página e idioma;
  - `og:image:width=1200`, `og:image:height=630`, `og:image:type=image/png`;
  - `og:image:alt` = `twitter:image:alt` = `meta.shareImageAlt` con el nombre y el titular de esa página;
  - `twitter:card=summary_large_image`;
  - las 4 URLs son distintas;
  - título, descripción, canonical, hreflang y `og:url` no cambian (HS-T13 y HS-T20 siguen en verde).

  Con `SITE_URL=https://example.test`, todas empiezan por ese origen.
- **OG-A2 — Versión.**
  - Es determinista: mismo contenido, misma `v`, también entre peticiones.
  - Cambia si cambia el nombre, el titular profesional (solo en el Perfil), un texto de diccionario usado, el host o `SHARE_IMAGE_REVISION`.
  - La de Servicios no cambia si solo cambia el titular profesional.
- **OG-A3 — Imagen.** `GET` de cada URL → 200 `image/png`:
  - un PNG válido de **1200×630**, de ≤300 KB;
  - el fondo y el núcleo del hexágono son los del modo: Servicios en obra (`#F4F3EC` / `#2FC98A`), Perfil en plano (`#0F2A1F` / `#C6F24E`).
- **OG-A4 — Contenido.**
  - Textos por página: Servicios, ceja `hero.services.eyebrow` y titular `hero.services.h1`; Perfil, ceja `profile.label` y titular
    `hero.profile.h1`.
  - En las dos: iniciales, nombre y host de `SITE_URL`.
  - El modelo solo tiene los campos de §2.2.
  - Un nombre o un titular muy largos (300 caracteres) se recortan sin romper el render. El dominio nunca se recorta. Ceja vacía → sin
    bloque de ceja.
- **OG-A5 — Caché.**
  - Con `?v=` vigente → `Cache-Control: public, max-age=31536000, immutable`.
  - Sin `v` o con otra → `no-cache`, y siempre con el contenido actual.
  - Memo por versión, con tope constante `MAX_CACHED_SHARE_IMAGES`, LRU y render compartido entre peticiones simultáneas.
  - Sin `next/cache` ni `unstable_cache`.
- **OG-A6 — Errores.**
  - Un nombre desconocido (otra página, idioma, extensión o mayúsculas; segmentos de más) da **404 sin llamar a la API**.
  - `/og/<archivo>/` da 308 a la URL sin barra.
  - API caída o respuesta inválida → **5xx**, aunque la imagen esté en memoria. Sin datos internos (ni URL ni host de la API) y con
    `api_call` + `render_error` en el log.
  - Cuando la API vuelve → 200.
  - Un fallo de render → 500 (nunca un 200 con el cuerpo cortado), no se guarda en la memo y la siguiente petición reintenta.
  - `HEAD` → 200.
- **OG-A7 — Sin red.** Renderizar las 4 variantes con los fixtures, más «ñ á é í ó ú ü ¿ ¡ « » — · €», hace **cero** llamadas a
  `fetch`: ni fuentes remotas ni emoji.
- **OG-A8 — Fuentes, build e imagen Docker.**
  - Solo los 4 `.woff` de `@fontsource/*@5.3.0`, leídos de `node_modules`, sin copias. `app/fonts/` sigue igual (BA-T12).
  - `outputFileTracingIncludes['/og/[image]']` incluye los `.woff` y los `LICENSE`.
  - El build saca `ƒ /og/[image]`, hace 0 peticiones a la API y no prerenderiza ningún PNG.
  - El standalone lleva los 4 `.woff`, sus `LICENSE` y `@vercel/og/resvg.wasm`.
  - El smoke del CI obtiene un PNG del contenedor.
  - Sin dependencias ni variables nuevas.
- **OG-A9 — Tokens.** Los colores de `lib/share-image/theme.ts` son los tokens de `app/globals.css`, y la malla es la de `public/`.
- **OG-A10 — Higiene SEO.**
  - `sitemap.xml` no lista `/og/`; `robots.txt` no bloquea `/og/`, que deben leer los rastreadores de previsualización.
  - La respuesta de la imagen no lleva cabeceras del panel ni `X-Robots-Tag`.
- **OG-A11 — Docs.** `docs/web-standards.md`, `AGENTS.md` y `CLAUDE.md` describen la ruta, la versión y la regla de
  `SHARE_IMAGE_REVISION`.

### 2.5 Plan de tests (catálogo completo)

*Modelo y metadata* — `lib/share-image/model.test.ts` (unit)
- **OG-T1** — **Dado** `resumeEs`/`resumeEn` y las 4 rutas, con `siteUrl` `https://cv.example.test`, **cuando** se llama a
  `shareCardModel` **entonces**:
  - Servicios lleva `eyebrow = dict.hero.services.eyebrow` y `headline = dict.hero.services.h1` de su idioma;
  - Perfil lleva `eyebrow = profile.label` y `headline = dict.hero.profile.h1`;
  - las 4 llevan `initials 'AE'`, `name 'Ada Ejemplo'` y `host 'cv.example.test'`;
  - `Object.keys` es exactamente `['lang','page','initials','name','eyebrow','headline','host']`.

  *(OG-A4)*
- **OG-T2** — **Dado** `dirtyResume('es')` (centinelas de teléfono, DNI y fecha de nacimiento) **cuando** se serializa el modelo
  **entonces** no contiene ningún centinela, ni el email, la ciudad ni el país. **Dado** un `label` de solo espacios **entonces** el
  `eyebrow` del Perfil es `''`. *(OG-A4)*
- **OG-T3** — **Dado** `allRoutes()` **cuando** se aplica `shareImageFile` y luego `parseShareImageFile` **entonces** se recupera la misma
  ruta y los nombres son `services-es.png`, `profile-es.png`, `services-en.png` y `profile-en.png`. **Dado** `services-fr.png`,
  `services-es.jpg`, `SERVICES-ES.PNG`, `services-es.png.png`, `perfil-es.png`, `services-es`, `''` y `../services-es.png`
  **entonces** devuelve `null`. *(OG-A6)*
- **OG-T4** — **Dado** un modelo **cuando** se calcula la versión dos veces, también con un objeto de entrada con otro orden de claves,
  **entonces** sale igual y casa con `/^[0-9a-f]{16}$/`. **Dado** un cambio de `name`, de `host`, de `SHARE_IMAGE_REVISION` (inyectada)
  o de `lang` **entonces** cambia. **Dado** un cambio de `label` **entonces** cambia la del Perfil y no la de Servicios. *(OG-A2)*
- **OG-T5** — **Dado** cada ruta **cuando** se llama a `shareImageMeta` **entonces**:
  - `url` es `${site}/og/<file>?v=<versión>`;
  - `width` 1200, `height` 630, `type 'image/png'`;
  - `alt` es `meta.shareImageAlt` con el nombre y el titular, en el idioma de la ruta.

  *(OG-A1)*

`lib/seo/metadata.test.ts` (unit)
- **OG-T6** — **Dado** `resumeEs`/`resumeEn` y las 4 rutas **cuando** se llama a `buildMetadata` **entonces**:
  - `openGraph.images` tiene exactamente 1 elemento, igual a `shareImageMeta`;
  - `twitter` es `{ card: 'summary_large_image', images: [mismo] }`;
  - las 4 URLs son distintas;
  - título, descripción, `alternates` y `openGraph.url` son los de HS-T13, que sigue en verde.

  *(OG-A1)*

`lib/i18n/i18n.test.ts` (unit, existente)
- **OG-T7** — **Dado** los diccionarios **cuando** se comparan **entonces** `meta.shareImageAlt` existe en ES y EN, contiene `{name}` y
  `{headline}`, y BA-T42 sigue en verde. *(OG-A1)*

*Tema, fuentes y plantilla*
- **OG-T8** — `lib/share-image/theme.test.ts` (unit). **Dado** `app/globals.css` **cuando** se leen sus tokens con `tokensOf`
  **entonces**:
  - plano = `--bg`, `--ink`, `--muted` de `:root`, y `accent` = `--accent-plano`;
  - obra = los de `[data-mode="services"]`, y `accent` = `--accent-obra`;
  - `accentInk` = `--accent-ink`.

  *(OG-A9)*
- **OG-T9** — `lib/share-image/fonts.test.ts` (unit). **Dado** la lista de fuentes **cuando** se inspecciona **entonces**:
  - son exactamente 4 rutas bajo `node_modules/@fontsource/<familia>/files/`, terminadas en `.woff` (ninguna `.woff2`), y existen;
  - `@fontsource/barlow-condensed` y `@fontsource/ibm-plex-mono` declaran `license: 'OFL-1.1'` y tienen `LICENSE`;
  - `app/fonts/` sigue con los 7 `.woff2` (BA-T12 en verde).

  *(OG-A8)*
- **OG-T10** — `lib/share-image/card.test.tsx` (componente, `renderToStaticMarkup`). **Dado** un modelo de Servicios **cuando** se pinta
  `ShareCard` **entonces**:
  - el marcado contiene, en este orden, las iniciales, la ceja, el titular, el nombre y el host;
  - no hay `<img>` con `src` http(s) ni `<text>` SVG;
  - el elemento del host no lleva `lineClamp`, y la ceja y el titular sí (2 y 3).

  **Dado** `eyebrow: ''` **entonces** no hay bloque de ceja. *(OG-A4)*

*Render real y memo* — `lib/share-image/render.test.ts` (unit con el `ImageResponse` real y `pngjs`; la API, simulada con `vi.mock('@/lib/api')`)
- **OG-T11** — **Dado** las 4 rutas con los fixtures **cuando** se renderizan **entonces** cada salida:
  - empieza por la firma PNG;
  - mide 1200×630 al decodificarla con `pngjs`;
  - pesa ≤300 KB;
  - en `SHARE_CARD_PROBES`: el fondo está a ±12 por canal de `bg` y el centro del núcleo, a ±12 de `accent`, según el modo.

  *(OG-A3, OG-A9)*
- **OG-T12** — **Dado** `globalThis.fetch` sustituido por un `vi.fn` que lanza **cuando** se renderizan las 4 variantes con los
  fixtures, y con `name` y `label` con «ñ á é í ó ú ü ¿ ¡ « » — · €», **entonces** `fetch` se llamó 0 veces y las 4 salen 1200×630.
  *(OG-A7)*
- **OG-T13** — **Dado** un `name` de 120 caracteres y un `label` de 300 **cuando** se renderiza el Perfil **entonces** la promesa resuelve
  y el PNG mide 1200×630. *(OG-A4)*
- **OG-T14** — **Dado** un `renderer` inyectado que cuenta llamadas:
  - **cuando** se pide la misma ruta dos veces seguidas, y luego dos veces a la vez, **entonces** se renderiza una sola vez;
  - **cuando** cambia el nombre **entonces** se renderiza otra vez;
  - **cuando** se piden más de `MAX_CACHED_SHARE_IMAGES` versiones **entonces** el tamaño de la memo no supera el tope y se expulsa la
    menos usada.

  *(OG-A5)*
- **OG-T15** — **Dado** un `renderer` que falla la primera vez **cuando** se pide la imagen **entonces** la promesa rechaza y la memo no
  la guarda. **Cuando** se vuelve a pedir **entonces** se renderiza de nuevo y resuelve. *(OG-A6)*
- **OG-T16** — **Dado** una imagen ya en memoria **cuando** se pide otra vez **entonces** se llamó a `getResume` en las dos peticiones.
  **Cuando** `getResume` lanza **entonces** `getShareImage` rechaza aunque haya copia. *(OG-A6)*

*Respuesta* — `lib/share-image/response.test.ts` (unit)
- **OG-T17** — **Dado** una imagen con versión `V` **cuando** se responde a `?v=V` **entonces** es 200 `image/png` con
  `Cache-Control: public, max-age=31536000, immutable` y el cuerpo es el PNG. **Cuando** se responde sin `v` o con `v=0000000000000000`
  **entonces** es 200 con `Cache-Control: no-cache`. *(OG-A5)*
- **OG-T18** — **Dado** `services-fr.png` **cuando** se responde **entonces** es 404 `text/plain` con `Cache-Control: no-store`, y
  `getResume` no se llamó. *(OG-A6)*

*Barandillas de código y config*
- **OG-T19** — `next.config.test.ts` (unit). **Dado** la config **cuando** se lee **entonces**:
  - `outputFileTracingIncludes['/og/[image]']` contiene `./node_modules/@fontsource/**/*.woff` y `./node_modules/@fontsource/*/LICENSE`;
  - las claves `'/cv-julio-flores-*.pdf'` y `'/[[...slug]]'` siguen igual;
  - HS-T5 y HS-T6 siguen en verde: sin redirecciones ni cabeceras nuevas.

  *(OG-A8)*
- **OG-T20** — `tests/source.test.ts` (unit). **Dado** `lib/share-image/**` y `app/og/[image]/route.ts` **cuando** se leen **entonces**:
  - no contienen `next/cache`, `unstable_cache`, `process.env` ni `fetch(`;
  - `render.ts` exporta `MAX_CACHED_SHARE_IMAGES = \d+`;
  - la ruta exporta `dynamic = 'force-dynamic'`.

  T296 sigue en verde. *(OG-A5, OG-A8)*

*Runtime* — `tests/runtime/share-image.test.ts` (build: standalone + API falsa con `resume` conmutable, como `pdf.test.ts`)
- **OG-T21** — **Dado** las 4 páginas (`PAGES`) **cuando** se piden **entonces**:
  - cada una tiene exactamente un `meta[property="og:image"]` y un `meta[name="twitter:image"]`, iguales, que casan con
    `^${TEST_SITE}/og/(services|profile)-(es|en)\.png\?v=[0-9a-f]{16}$` con su página e idioma;
  - `og:image:width` 1200, `height` 630, `type image/png`;
  - `og:image:alt` contiene «Ada Ejemplo» y el titular del diccionario;
  - `twitter:card` es `summary_large_image`;
  - las 4 URLs son distintas.

  *(OG-A1)*
- **OG-T22** — **Dado** la URL de cada página, con la ruta y la query sobre `server.url` **cuando** se pide **entonces**:
  - es 200 `image/png`, con `Cache-Control: public, max-age=31536000, immutable`;
  - el PNG mide 1200×630 y sus muestras de color son las del modo.

  **Dado** la misma ruta sin `v`, y con otra `v`, **entonces** es 200 con `no-cache`. **Dado** `HEAD` **entonces** es 200 `image/png`.
  *(OG-A3, OG-A5, OG-A6)*
- **OG-T23** — **Dado** dos peticiones a `/` sin cambios **entonces** la `v` es la misma. **Dado** que la API falsa cambia el `name` entre
  peticiones **cuando** se pide `/` **entonces** la `v` cambia, y la nueva URL da 200 con bytes distintos de la anterior. *(OG-A2)*
- **OG-T24** — **Dado** `/og/services-fr.png`, `/og/services-es.jpg`, `/og/SERVICES-ES.PNG`, `/og/x/services-es.png` y `/og/`
  **cuando** se piden **entonces** dan 404 y la API falsa no recibe ninguna petición por ellas. **Dado** `/og/services-es.png/`
  **entonces** da 308 con `Location: /og/services-es.png`. *(OG-A6)*
- **OG-T25** — **Dado** una imagen ya servida (en memoria) **cuando** la API pasa a responder 503 **entonces**:
  - la imagen da ≥500 y el cuerpo no contiene ni la URL ni el host de la API;
  - el log tiene `api_call` y `render_error` con `route_path` `/og/[image]`.

  **Cuando** la API vuelve **entonces** da 200. **Dado** un `resume` basura **entonces** da ≥500. *(OG-A6)*
- **OG-T26** — **Dado** el servidor **cuando** se piden `sitemap.xml`, `robots.txt` y una imagen **entonces**:
  - el sitemap no contiene `/og/`;
  - `robots.txt` no tiene ningún `Disallow` que cubra `/og/`;
  - la imagen no lleva `X-Robots-Tag`, `X-Frame-Options` ni `Content-Security-Policy`.

  *(OG-A10)*

*Build, Docker, dominio y CI*
- **OG-T27** — `tests/runtime/build.test.ts`: amplía T26. **Dado** el build de la ejecución **entonces**:
  - la salida contiene `ƒ /og/[image]` y no `○`/`●` para esa ruta;
  - la API recibió 0 peticiones (T25);
  - no hay ningún `.png` ni `.body` prerenderizado bajo `.next/server/app/og`.

  *(OG-A8)*
- **OG-T28** — `tests/runtime/docker-layout.test.ts`. **Dado** el standalone **entonces** contiene los 4 `.woff` de §1.3, los `LICENSE`
  de `@fontsource/barlow-condensed` y `@fontsource/ibm-plex-mono`, y `next/dist/compiled/@vercel/og/resvg.wasm`. *(OG-A8)*
- **OG-T29 (HS-T23)** — `tests/runtime/domain.test.ts`. **Dado** `SITE_URL=https://example.test` **cuando** se pide `/` **entonces**
  `og:image` y `twitter:image` empiezan por `${SITE}/og/services-es.png?v=` y el HTML sigue sin contener `floreslab.dev`. *(OG-A1)*
- **OG-T30** — `tests/deploy/deploy-files.test.ts` (unit sobre el YAML). **Dado** el paso de smoke **entonces**:
  - pide `/` y comprueba `og:image` con `/og/services-es.png?v=`;
  - pide `/og/services-es.png` y comprueba la firma PNG;
  - no añade variables (`-e` solo `CV_API_URL` y `SITE_URL`).

  *(OG-A8)*
- **OG-T31** — `tests/source.test.ts` (unit, estilo HS-T29). **Dado** la documentación **entonces**:
  - `docs/web-standards.md` menciona `/og/`, `SHARE_IMAGE_REVISION` e `immutable`;
  - la fila `app/` de `AGENTS.md` menciona `/og/`;
  - `CLAUDE.md` menciona la imagen para compartir.

  *(OG-A11)*

**Cobertura:** OG-A1 → T5, T6, T7, T21, T29 · A2 → T4, T23 · A3 → T11, T22 · A4 → T1, T2, T10, T13 · A5 → T14, T17, T20, T22 ·
A6 → T3, T15, T16, T18, T22, T24, T25 · A7 → T12 · A8 → T9, T19, T20, T27, T28, T30 · A9 → T8, T11 · A10 → T26 · A11 → T31.
La validación visual de la composición es de Julio (D11); los tests solo prueban tamaño, colores, textos y recortes.

### 2.6 Privacidad, SEO y accesibilidad
- **Privacidad.**
  - La imagen solo lleva el nombre, sus iniciales, el titular profesional (Perfil), textos de diccionario y el host. Ni email, ni
    ciudad, ni país, ni foto.
  - El modelo es una lista blanca (OG-T1, OG-T2).
  - El validador de la API ya descarta los campos desconocidos.
  - Las pruebas usan solo «Ada Ejemplo».
- **SEO.**
  - La imagen está permitida en `robots.txt` y no está en el sitemap: no es una página.
  - `og:image` es absoluta desde `SITE_URL`.
  - `twitter:card` pasa a `summary_large_image` en las 4 páginas.
  - Sin `twitter:site` ni `creator`: la API no da cuenta de X y no se inventa.
- **Accesibilidad.**
  - `og:image:alt` y `twitter:image:alt` describen la imagen (nombre + titular).
  - Contraste de la imagen: `muted` sobre `bg` (≈6:1 en obra, ≥7:1 en plano) y `accentInk` sobre `accent`, los de la web.
  - Texto ≥24 px en el lienzo, legible en miniatura.

### 2.7 Datos y resiliencia
- **API.** Una lectura (`getResume`) por petición de imagen y ninguna extra por página: la versión sale del `resume` de `generateMetadata`.
  - Si falla → 5xx sin datos viejos (OG-T16, OG-T25).
  - Los nombres desconocidos no llegan a la API (OG-T18, OG-T24).
- **Coste.**
  - Medido en Apple M4: ≈65 ms por render en caliente, ≈370 ms el primero, 75-90 KB y +≈60 MB de RSS tras el primer render.
  - **En el NAS no está medido**: se espera varias veces más lento.
  - Lo acotan la memo por versión (≤8 entradas), el render compartido entre peticiones simultáneas y el borde de Cloudflare con
    `immutable`.
- **Fallos de render.** 500 limpio, sin memo, con reintento (OG-T15).
- **Coherencia.** Una `v` desfasada (contenido cambiado entre la página y la imagen) se sirve con `no-cache`, con el contenido actual:
  ninguna caché fija una mezcla.

### 2.8 Alternativas descartadas
- **OG-X1 — `opengraph-image.tsx` en `app/[[...slug]]`:** el build falla (§0.4, comprobado).
- **OG-X2 — `app/opengraph-image.tsx` en la raíz (con o sin `generateImageMetadata`):**
  - no llega a las páginas del catch-all (comprobado);
  - sería una sola imagen para todas, o todas en todas;
  - `/opengraph-image` cuesta un 308 más por `trailingSlash`;
  - se construiría sin API.
- **OG-X3 — PNG estáticos en `public/`, generados con un script:**
  - coste cero, pero el nombre y el titular profesional se copiarían al repo, contra la regla de contenido;
  - se desfasarían al editar en `/admin`;
  - meterían binarios en git;
  - no se podrían probar con fixtures.
- **OG-X4 — Renderizar en `generateMetadata` y emitir `og:image` solo si sale (patrón del botón del PDF):**
  - ata la latencia de la página al primer render (≈0,4-1 s en el NAS, estimado);
  - el resultado ante un fallo es el mismo: tarjeta sin imagen.
- **OG-X5 — `ETag` + 304 en lugar de URL versionada:** las redes sociales guardan la imagen por URL e ignoran la revalidación; sin
  `?v=` no verían los cambios.
- **OG-X6 — Convertir los `woff2` a `ttf` y guardarlos:** rompe BA-T12/BA-T13 (los archivos byte a byte iguales a fontsource) y
  duplica fuentes que ya están en `node_modules`.

### 2.9 Riesgos / dudas
- **R1 — Fuentes remotas de `@vercel/og`.** Un carácter fuera de `latin` (emoji, CJK, «ł», «ș»…) hace que `@vercel/og` pida una fuente a
  Google Fonts, enviando ese texto, o un emoji a jsdelivr, y escriba un `console.error` que no es JSON. No se puede desactivar (§0.4).
  - Mitigación: OG-T12 con los textos de los fixtures.
  - El contenido de Julio es español/inglés. La web también usa solo `latin`.
  - Si algún día hiciera falta, se añaden las caras `latin-ext`.
- **R2 — Disciplina de `SHARE_IMAGE_REVISION`.** Un cambio visual sin subirla deja la imagen vieja en el borde y en las redes para esa
  `v`, hasta que cambie el contenido. Queda documentado y lo comprueba el reviewer.
  - Opcional, no incluido: un test «golden» con el sha del PNG ligado a la revisión.
- **R3 — Rendimiento y memoria en el NAS**, sin medir. Se comprueba tras desplegar (runbook: tiempo de la primera petición y
  `cf-cache-status: HIT` en la segunda).
- **R4 — `next/og` dentro de Vitest** (entorno `node`): no está probado aquí, aunque sí en Node puro y en el standalone. Es lo primero
  que debe comprobar el implementer. Si fallara, OG-T11 a OG-T13 pasan a runtime.
- **R5 — Cachés de las redes.** Los enlaces ya compartidos sin imagen pueden tardar en refrescarse (LinkedIn guarda unos días). El
  runbook explica cómo forzarlo: Post Inspector o Sharing Debugger. Algunos clientes recortan la miniatura al centro; la composición
  deja el titular en la columna derecha, que es la que se lee.
- **R6 — `lineClamp` en los tipos de React.** Si `CSSProperties` no lo tipa, se usa una aserción local documentada. Detalle del implementer.

---

## 3. Slug B — `web-services-jsonld` (prefijo `SD`)

### 3.1 Objetivo
Describir los servicios de Julio en las páginas de Servicios (ES y EN) con datos estructurados fieles a la página y a la API, enlazados
con el `Person` existente por `@id`. El Perfil sigue con `Person`. Sin inventar valoraciones, reseñas, precios ni zonas.

### 3.2 Diseño concreto (`lib/seo/json-ld.ts`)
- `personId(siteUrl)` = `${siteUrl}/#person`, el mismo en los dos idiomas y las dos páginas.
- `personNode(resume, lang, siteUrl)`: los campos de hoy (`name`, `jobTitle`, `url` del Perfil del idioma, `description`, `sameAs`,
  `address`) más `@id`, sin `inLanguage` (D8).
- `buildPersonJsonLd` = `{ '@context': 'https://schema.org', ...personNode }`, para el Perfil.
- `buildServicesJsonLd(resume, services, lang, siteUrl)`:
  ```json
  {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Person", "@id": "<SITE>/#person", "name": "…", "jobTitle": "…", "url": "<SITE>/perfil/", "description": "…", "sameAs": ["…"], "address": { "…": "…" } },
      { "@type": "Service", "name": "<title>", "description": "<summary>", "provider": { "@id": "<SITE>/#person" },
        "offers": { "@type": "Offer", "priceSpecification": { "@type": "PriceSpecification", "minPrice": 1500, "priceCurrency": "EUR", "valueAddedTaxIncluded": false } } }
    ]
  }
  ```
  - Un `Service` por servicio, **en el orden de la API**.
  - `name` = `title.trim()`. Un servicio cuyo título queda vacío no se emite.
  - `description` = `summary.trim()`, y se omite si queda vacío.
  - `offers` solo si `price !== null` (D7). `from: 0` → `minPrice: 0`, como la web muestra «desde 0 €».
  - Ninguna otra clave en el `Service`: sin `@id`, `url`, `areaServed`, `serviceType`, `aggregateRating`, `review` ni `telephone`.
  - Sin servicios → `@graph: [Person]`.
- `components/home-view.tsx`: `<JsonLd data={isProfile ? buildPersonJsonLd(…) : buildServicesJsonLd(resume, services, lang, siteUrl)} />`.
  Un solo `<script>` por página.

### 3.3 Archivos a crear/tocar
- Código: `lib/seo/json-ld.ts` y `components/home-view.tsx` (solo la línea del `JsonLd`).
- Tests:
  - `lib/seo/json-ld.test.ts`: HS-T14 reescrito y tests nuevos.
  - `components/home-view.test.tsx`: un `ld+json` por página.
  - `tests/runtime/pages.test.ts`: JSON-LD en las 4 páginas.
  - `tests/runtime/domain.test.ts`: HS-T23, el `Person` dentro del `@graph` de `/`.
- Docs: `docs/web-standards.md`, en «SEO» («JSON-LD `Person` por idioma» pasa a describir las dos formas y el `@id`).
  `CHECKPOINTS.md` C5 («JSON-LD `Person` en cada idioma») sigue siendo cierto; no se toca.

### 3.4 Criterios de aceptación
- **SD-A1 — Perfil.** `/perfil/` y `/en/profile/` tienen exactamente un JSON-LD: un `Person` en la raíz, con `@id = ${SITE_URL}/#person`,
  `url` del Perfil de su idioma y los campos públicos de hoy, sin `inLanguage` (D8).
- **SD-A2 — Servicios.** `/` y `/en/` tienen exactamente un JSON-LD:
  - con `@context` y un `@graph` cuyo primer nodo es el `Person` de ese idioma (mismos campos y `@id` que en el Perfil);
  - después, un `Service` por servicio de la API con título no vacío, en orden;
  - cada `Service` lleva solo `@type`, `name`, `description` (si hay), `provider: { "@id": personId }` y `offers` (si hay precio).
- **SD-A3 — Precios (D7).**
  - `price` no nulo → `offers.priceSpecification = { @type: PriceSpecification, minPrice: from, priceCurrency: currency, valueAddedTaxIncluded: false }`.
  - `price: null` → sin `offers`.
  - Ningún precio que no venga de la API.
- **SD-A4 — Vacíos.** Sin servicios → `@graph` con solo el `Person`, y la página da 200.
- **SD-A5 — Privacidad y seguridad.**
  - Sin email, `telephone`, `birthDate`, `taxID`, `aggregateRating`, `review` ni centinelas.
  - Un campo desconocido de un servicio no llega al JSON-LD.
  - `</script>` en un título no cierra la etiqueta.
  - Cada idioma lleva solo sus textos.
- **SD-A6 — Una entidad.** Las 4 páginas comparten `@id`; con `SITE_URL=https://example.test`, el `@id` y las URLs usan ese origen.
- **SD-A7 — Docs.** `docs/web-standards.md` describe las dos formas del JSON-LD y el `@id`.

### 3.5 Plan de tests (catálogo completo)

`lib/seo/json-ld.test.ts` (unit)
- **SD-T1 (HS-T14)** — **Dado** `resumeEs`/`resumeEn` **cuando** se llama a `buildPersonJsonLd`, con el `siteUrl` por defecto y con
  `SITE` **entonces**:
  - `url` es `…/perfil/` o `…/en/profile/`;
  - `@id` es `https://floreslab.dev/#person` o `${SITE}/#person`;
  - lleva `name`, `jobTitle` y `sameAs` de Ada, y no `inLanguage`;
  - no aparecen `telephone`, `birthDate`, `taxID` ni el email.

  *(SD-A1, SD-A5, SD-A6)*
- **SD-T2** — **Dado** `resumeEs` + `servicesEs` **cuando** se llama a `buildServicesJsonLd(…, 'es', SITE)` **entonces**:
  - `@context` es `https://schema.org` y `@graph` tiene 4 nodos;
  - `@graph[0]` es `personNode` (con `@type: 'Person'`, sin `@context`) y su `@id` es el del Perfil;
  - `@graph[1..3]` son `Service` «Web de ejemplo», «API de ejemplo» y «Auditoría de ejemplo», en ese orden, con su `summary` como
    `description` y `provider` igual a `{ '@id': '${SITE}/#person' }`;
  - las claves de cada `Service` ⊆ `{@type, name, description, provider, offers}`.

  *(SD-A2, SD-A6)*
- **SD-T3** — **Dado** los mismos datos **entonces**:
  - `web` lleva `offers.priceSpecification = { '@type': 'PriceSpecification', minPrice: 1500, priceCurrency: 'EUR', valueAddedTaxIncluded: false }`
    y `offers['@type'] = 'Offer'`;
  - `api` (`price: null`) no tiene `offers`;
  - `audit` tiene `minPrice: 0`.

  *(SD-A3)*
- **SD-T4** — **Dado** servicios con título `'  '`, con resumen `'  '` y con espacios alrededor del título **entonces** el primero no se
  emite, el segundo no tiene `description` y el tercero sale recortado. **Dado** `services: []` **entonces** `@graph` es `[Person]`.
  *(SD-A2, SD-A4)*
- **SD-T5** — **Dado** `parseServices` sobre servicios con un campo centinela de más (`phone: SENTINELS.phone`, `rating: 5`) **cuando**
  se construye y serializa el JSON-LD **entonces**:
  - no contiene los centinelas, `aggregateRating`, `review`, `ratingValue`, `telephone`, `birthDate`, `taxID` ni el email;
  - con `dirtyResume` tampoco.

  *(SD-A5)*
- **SD-T6** — **Dado** un servicio titulado `Web </script><script>alert(1)</script>` **cuando** se serializa con `serializeJsonLd`
  **entonces** la salida no contiene `</script>` ni `<`, y `JSON.parse` devuelve el título original. *(SD-A5)*
- **SD-T7** — **Dado** `resumeEn` + `servicesEn` **entonces** los `Service` son «Example website», «Example API» y «Example audit», y la
  salida no contiene ningún título ni resumen de `servicesEs`. *(SD-A5)*

`components/home-view.test.tsx` (componente)
- **SD-T8** — **Dado** `HomeView` con `resumeEs`, `servicesEs` y cada una de las 4 rutas **cuando** se pinta **entonces** hay
  exactamente un `script[type="application/ld+json"]`. En Servicios su JSON tiene `@graph` con 1 + 3 nodos; en el Perfil es un `Person`
  en la raíz, sin `@graph`. *(SD-A1, SD-A2)*

`tests/runtime/pages.test.ts` (build)
- **SD-T9** — **Dado** las 4 páginas (`PAGES`) **cuando** se piden **entonces**:
  - cada una tiene exactamente un `ld+json`;
  - `/` y `/en/` tienen `@graph` con `Person` y 3 `Service` en el idioma de la página;
  - `/perfil/` y `/en/profile/` tienen un `Person` en la raíz;
  - los 4 `Person` tienen `@id = ${TEST_SITE}/#person`;
  - HS-T25 (centinelas) sigue en verde.

  *(SD-A1, SD-A2, SD-A5, SD-A6)*
- **SD-T10 (HS-T26)** — **Dado** la API con servicios vacíos **cuando** se pide `/` **entonces** da 200 y su `@graph` es solo `[Person]`.
  *(SD-A4)*

`tests/runtime/domain.test.ts` (build)
- **SD-T11 (HS-T23)** — **Dado** `SITE_URL=https://example.test` **cuando** se pide `/` **entonces**:
  - el nodo `Person` del `@graph` tiene `url = ${SITE}/perfil/` y `@id = ${SITE}/#person`;
  - cada `provider['@id']` es `${SITE}/#person`;
  - el HTML no contiene `floreslab.dev`.

  *(SD-A6)*

`tests/source.test.ts` (unit)
- **SD-T12** — **Dado** `docs/web-standards.md` **entonces** su sección «SEO» menciona `@graph`, `Service`, `provider` y `#person`. *(SD-A7)*

**Cobertura:** SD-A1 → T1, T8, T9 · A2 → T2, T4, T8, T9 · A3 → T3 · A4 → T4, T10 · A5 → T1, T5, T6, T7, T9 · A6 → T1, T2, T9, T11 · A7 → T12.

### 3.6 Privacidad, SEO y accesibilidad
- **Privacidad:**
  - solo campos públicos que ya están en la página;
  - el `Service` se construye desde una lista blanca (SD-T5);
  - el `Person` no cambia salvo el `@id` y la salida de `inLanguage`.
- **SEO:**
  - fiel al contenido visible (directriz de Google): los títulos, resúmenes y precios son los de las tarjetas;
  - Google no tiene resultado enriquecido para `Service` ni `Person`; el valor es que entienda la entidad y su oferta (también los
    buscadores con IA);
  - no se espera ningún cambio visual en Google;
  - se comprueba con el Schema Markup Validator (runbook).
- **Accesibilidad:** no aplica (sin UI).

### 3.7 Datos y resiliencia
Los servicios ya se leen en cada render de Servicios (`getServices`). Si la API falla o responde algo inválido, la página da 500 como hoy,
sin JSON-LD viejo. Una lista vacía da `@graph: [Person]` (SD-T10).

### 3.8 Alternativas descartadas
- **SD-X1 — `ProfessionalService`:** obsoleto según schema.org; es un `LocalBusiness`, con `address` física obligatoria y `telephone`
  recomendado; describiría un negocio con local que Julio no tiene (§1.4).
- **SD-X2 — `Person.hasOfferCatalog` → `OfferCatalog` → `Offer` → `Service`:** válido, pero añade dos niveles y un nombre de catálogo
  que habría que sacar del diccionario. `Service.provider` dice lo mismo con menos.
- **SD-X3 — Dos `<script>` (Person y una lista de Services):** válido, pero el `@graph` único deja la referencia por `@id` en un solo
  documento y los tests leen un solo bloque.
- **SD-X4 — `@id` por servicio (`…/#service-<id>`):** el `id` de la API es interno y su forma no está acotada; los nodos anidados no
  necesitan IRI.

### 3.9 Riesgos / dudas
- **R7 — Sin resultado visible.** Ni Search Console ni el Rich Results Test mostrarán `Service`/`Person` como mejoras. Es lo esperado y
  queda en el runbook.
- **R8 — Precios futuros.** Si Julio añade precios, aparecerán como `minPrice` sin IVA. Si en algún momento no quiere precios en los
  datos estructurados, se quita `offers` (D7).

---

## 4. Tarea C — `web-search-console` (prefijo `GS`, solo docs)

### 4.1 Objetivo
Un runbook en `docs/search-console.md` con los pasos manuales de Julio: alta de `floreslab.dev` como **propiedad de dominio**,
verificación por TXT en Cloudflare, envío del sitemap y qué mirar después, incluidas las comprobaciones de la imagen y del JSON-LD
cuando se publiquen. **No necesita código:** sin meta de verificación, sin variables y sin tocar la web (§0.8).

### 4.2 Contenido mínimo (criterios `GS-A*`)
- **GS-A1 — Alta y verificación.**
  1. Search Console → *Añadir propiedad* → **Dominio** → `floreslab.dev`. Cubre `http`/`https` y todos los subdominios.
  2. Copiar el valor `google-site-verification=…`.
  3. Cloudflare → `floreslab.dev` → *DNS* → *Records* → *Add record*: tipo **TXT**, nombre **`@`**, contenido = el valor, TTL *Auto*.
  4. Volver y pulsar *Verificar*. Si falla, esperar: puede tardar de minutos a días. Comprobar con `dig +short TXT floreslab.dev`.
  5. **No borrar nunca el registro**: Google lo revisa periódicamente.
  6. El valor del token no se guarda en el repo.
- **GS-A2 — Sitemap.** *Sitemaps* → enviar `https://floreslab.dev/sitemap.xml`; en una propiedad de dominio va la URL completa.
  - Lo esperado: «Correcto» y 4 URL descubiertas.
  - `robots.txt` ya lo anuncia.
- **GS-A3 — Inspección de URL** de `/`, `/perfil/`, `/en/` y `/en/profile/`: probar la URL publicada y solicitar la indexación. Comprobar:
  - que la canónica elegida por Google es la declarada;
  - que `/servicios/` y `/en/services/` salen como «Página con redirección» (es lo esperado).
- **GS-A4 — Qué mirar después** (días o semanas):
  - **Páginas:** 4 indexadas; las redirecciones como tales; `/admin/` bloqueada o con `noindex`. Cualquier otro estado, al leader.
  - **Rendimiento:** consultas y páginas.
  - **Experiencia:** Core Web Vitals y HTTPS.
  - **Acciones manuales y Seguridad:** deben estar vacías.
  - **Subdominios:** la propiedad cubre también `cv-api` y `padelhub`. Filtrar por página; si apareciera `cv-api.floreslab.dev/openapi.json`,
    se resuelve en el repo `cv` (fuera de alcance).
  - **hreflang:** ya no hay informe de segmentación internacional; se comprueba con la inspección de URL.
- **GS-A5 — Comprobaciones tras `web-share-image`:**
  - LinkedIn Post Inspector y Facebook Sharing Debugger sobre `/` y `/perfil/` (fuerzan el refresco);
  - pegar el enlace en un chat propio de WhatsApp y en Slack;
  - `curl -sI` de la URL de `og:image` dos veces: la segunda debe dar `cf-cache-status: HIT` y `immutable`;
  - anotar cuánto tarda la primera respuesta en el NAS (R3).
- **GS-A6 — Comprobaciones tras `web-services-jsonld`:** el Schema Markup Validator (`validator.schema.org`) sobre `/`, `/en/` y `/perfil/`.
  - Debe ver `Person` + `Service` sin errores.
  - El Rich Results Test dirá que no hay elementos aptos: es lo esperado.

### 4.3 Verificación
Es documentación: **no lleva tests automáticos**. El leader la escribe y la contrasta con GS-A1 a GS-A6 (lectura). Julio la valida al
ejecutarla. Las secciones GS-A5 y GS-A6 indican que aplican tras publicar cada slug.

### 4.4 Riesgos / dudas
- **R9 — Idioma del runbook.** `CLAUDE.md` dice «docs en inglés», pero `docs/web-standards.md` y el runbook del admin del repo `cv`
  están en español, y este va dirigido a Julio (D9).
- **R10 — Bing Webmaster Tools** puede importar la propiedad desde Search Console. No está en el brief; no se incluye.

---

## 5. Orden recomendado y conflictos
1. **`web-search-console`** (leader, docs). Toca `docs/search-console.md` (nuevo) y, como mucho, una línea de puntero en
   `docs/web-standards.md` («SEO»). No choca con nada.
2. **`web-share-image`** (rama `feature/web-share-image` desde `develop`, después de cerrar `web-featured-stack`).
3. **`web-services-jsonld`** (rama desde `develop` después del merge de 2).

Archivos compartidos y cómo evitar el choque:

| Archivo | `web-share-image` | `web-services-jsonld` |
|---|---|---|
| `docs/web-standards.md` («SEO») | viñetas de la imagen | forma del JSON-LD |
| `tests/runtime/domain.test.ts` (HS-T23) | añade `og:image` | cambia la lectura de `ld.url` al `@graph` |
| `tests/source.test.ts` | OG-T20, OG-T31 | SD-T12 |
| `lib/seo/*` | `metadata.ts` | `json-ld.ts` |

En serie no hay conflicto: el segundo parte de `develop` con el primero ya mergeado. Ninguno toca los archivos de `web-featured-stack`
ni `deploy/docker-compose.yml`.

---

## 6. Decisiones abiertas para Julio (con recomendación)

- **D1 — Cómo se genera la imagen.** Propongo generarla al vuelo con `next/og` en una ruta propia (`/og/services-es.png?v=…`).
  - La versión de la URL cambia sola cuando cambias tu nombre o tu titular, y Cloudflare la guarda en caché.
  - Si la API cae, la imagen falla igual que la página (nunca enseña datos viejos).
  - **Recomendación: sí.** Una imagen estática obligaría a copiar tu nombre al repo y se quedaría vieja al editar desde `/admin`.
- **D2 — Cuántas imágenes.** Cuatro: Servicios y Perfil, en ES y EN. Servicios en el modo «obra» (claro, esmeralda) y el Perfil en
  «plano» (oscuro, lima), como en tu hoja de marca. **Recomendación: las cuatro.**
- **D3 — Composición.** Tu «Portada de LinkedIn» adaptada a 1200×630:
  - a la izquierda, el hexágono con «JF»;
  - a la derecha, la ceja, el titular en grande y, abajo, tu nombre y `floreslab.dev`.

  **Recomendación: sí.** Cuando compartas en LinkedIn, la tarjeta y tu portada se verán de la misma familia.
- **D4 — Textos de la imagen.**
  - **Servicios:** ceja «desarrollo a medida · webs, APIs y plataformas» y titular «Tu producto, con una arquitectura que aguanta.».
  - **Perfil:** ceja = tu titular profesional de la API (sin el país, para que se lea en miniatura) y titular «Construyo el núcleo que
    hace que todo funcione.».
  - **Recomendación: así.** Son los mismos textos que ya ve quien entra en cada página.
- **D5 — Texto alternativo de la imagen** (para lectores de pantalla). «{nombre}: {titular}», p. ej. «Julio Flores: Tu producto, con
  una arquitectura que aguanta.»; en inglés, igual con el titular en inglés. **Recomendación: sí.**
- **D6 — Tipo de datos estructurados.** `Service` (uno por servicio) enlazado a tu `Person` con `provider`, en lugar de
  `ProfessionalService`. **Recomendación: `Service`.** `ProfessionalService` está obsoleto en schema.org y es un «negocio local»: Google
  le pide dirección física y le recomienda teléfono, que no publicas.
- **D7 — Precios en el JSON-LD.** Solo los que da la API, como «desde X, sin impuestos» (`minPrice`). Los «a consultar» van sin
  precio. Hoy no hay ninguno: todos tus servicios están «a consultar». **Recomendación: sí.** Es lo mismo que enseña la tarjeta, y si
  algún día pones precio aparecerá solo.
- **D8 — Quitar `inLanguage` del `Person`.** No es una propiedad válida de `Person` en schema.org. **Recomendación: quitarla**,
  aprovechando que se toca el JSON-LD.
- **D9 — Idioma del runbook.** **Recomendación: español.** Es para ti, y así están `docs/web-standards.md` y el runbook del admin del
  repo `cv`, aunque `CLAUDE.md` diga «docs en inglés».
- **D10 — Orden.** **Recomendación:** primero el runbook (puedes verificar el dominio y enviar el sitemap hoy, sin esperar al código),
  después la imagen y por último el JSON-LD.
- **D11 — Validación visual.** **Recomendación:** antes del PR `develop → main`, ver las cuatro imágenes en local, con el servidor de
  desarrollo contra la API real. Así lo hiciste con `web-home-services`; los tests solo comprueban tamaño, colores y textos.
- **D12 — Fuera de alcance, para que decidas.** Cloudflare cambia el `no-cache` del PDF del CV por `max-age=14400`, porque su «Browser
  Cache TTL» por defecto es de 4 h. Un navegador puede seguir viendo un PDF viejo hasta 4 horas. **Recomendación:** dejarlo anotado
  como tarea aparte. Se arregla con una regla de caché en Cloudflare o con «Respect Existing Headers», sin tocar código, y no afecta a
  la imagen, que va versionada.
