# web-seo-presence (2026-11-24)

Decisión de Julio («comencemos con web-seo-presence también por favor»), tras la explicación del leader. Es el slug que `web-presence`
dejó fuera de alcance (`progress/web-presence/brief.md`): que `floreslab.dev` se vea bien al compartirlo y que Google entienda qué ofrece.
Ahora Servicios es la portada (`/`, `/en/`) y el Perfil está en `/perfil/` y `/en/profile/` (`web-home-services`, publicado el 2026-11-24).

## Estado de producción (comprobado por el leader el 2026-11-24 con `curl https://floreslab.dev/`)
- Open Graph: `og:title`, `og:description`, `og:url`, `og:locale` (+ `alternate`), `og:type=website`. **No hay `og:image`.**
  `twitter:card=summary` con título y descripción, sin imagen. Al pegar el enlace en LinkedIn, WhatsApp o Slack sale sin imagen.
- JSON-LD: solo `Person` (con `PostalAddress`: localidad y país), de `lib/seo/json-ld.ts`. Nada que describa los servicios.
- `sitemap.xml` y `robots.txt` ya siguen las rutas nuevas. Search Console no está dado de alta.

## Qué quiere Julio (tres partes)
1. **Imagen para compartir** (`og:image` y `twitter:image`, con `twitter:card=summary_large_image`): una imagen 1200×630 con el estilo de
   la web (tokens y tipografías del diseño v2: `app/globals.css`, `design/artifact-v2/project/Main.dc.html`; hexágono «JF», nombre,
   y el titular de la página). **Una por idioma** como mínimo; el analyst decide si Servicios y Perfil llevan imagen distinta y lo
   justifica. Texto legible en miniatura, sin datos personales fuera de la política de privacidad.
2. **Datos estructurados de servicios** en la página de Servicios (ES y EN): describir a Julio como servicio profesional de desarrollo
   (`ProfessionalService` u otro tipo de schema.org que el analyst justifique), enlazado con el `Person` existente, con los servicios
   que da la API. Nada inventado: ni valoraciones, ni reseñas, ni precios o datos que la API no dé. El Perfil sigue con `Person`.
3. **Google Search Console:** los pasos manuales de Julio (alta del dominio con un registro TXT en el DNS de Cloudflare, envío del
   `sitemap.xml`, qué mirar después) en un runbook en `docs/`. Si alguna parte necesita código (por ejemplo, una meta de verificación),
   el analyst lo dice; la preferencia es la verificación por DNS, que no toca la web.

## Restricciones
- **Privacidad:** solo email, LinkedIn y GitHub; nunca teléfono, documento ni fecha de nacimiento (`CLAUDE.md`). Ni la imagen ni el JSON-LD
  añaden datos personales nuevos. Clientes: solo los que ya publica la API.
- **El contenido viene de la API**, no se copia al repo; los textos de interfaz, de los diccionarios. Pruebas con fixtures ficticios.
- **Sin variables de entorno nuevas**; `SITE_URL` sigue siendo el origen de toda URL absoluta (canonical, Open Graph, JSON-LD).
- Servidor standalone en el NAS, sin caché de datos: si la imagen se genera en runtime y depende de la API, el analyst define qué pasa si
  la API cae (la página da 500; la imagen no debe dejar el sitio peor que hoy) y el coste por petición (los rastreadores piden la imagen).
- Tipografías: `app/fonts/` solo tiene `.woff2`. Si la imagen se genera con `next/og`, comprobar qué formatos admite y, si hace falta
  otro, de dónde sale (licencia OFL) y dónde vive.
- Verificar contra la documentación de la versión de Next instalada (`node_modules/next/dist/docs/`, Next 16.4.5) cómo se declaran
  `opengraph-image`/`twitter-image` o una ruta propia con el catch-all `app/[[...slug]]` y `trailingSlash: true`. Citar lo comprobado.

## Fuera de alcance
- Analítica o cookies (Google Analytics u otras), blog, cambios de contenido, la API (`cv`), el panel `/admin`, el PDF.
- Cambios de diseño de las páginas.

## Estado del repo al abrir la tarea
Rama `feature/nas-autodeploy` = `develop` (`8e20fe6`). Sin commitear: `deploy/docker-compose.yml` (de Julio, no tocar), `progress/current.md`
(del leader) y el slug `web-featured-stack` (en review: `components/project-featured.tsx`, `.module.css`, `components/projects.test.tsx`,
`components/project-featured.module.test.ts`). Los archivos de este slug no deben cruzarse con esos.

## Entregable del analyst
`progress/web-seo-presence/analysis.md` con el formato del protocolo (`.claude/agents/analyst.md`): archivos, criterios, catálogo de tests
`Tn` (prefijo libre de dos letras), decisiones abiertas para Julio con una recomendación clara, y si conviene partirlo en slugs hijos
(por ejemplo, imagen y JSON-LD por separado) con su orden.
