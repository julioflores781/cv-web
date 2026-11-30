# Cierre — web-seo-presence (padre)

Plan: `progress/web-seo-presence/analysis.md` (validado por Julio el 2026-11-25: «titular A … ok a todo», D1–D12 con D4 cambiada).
Autorización humana explícita de Julio (2026-11-30): «cierra todo y súbelo».

## Hijos (3/3)
| Hijo | Qué entra | Commits | Merge en `develop` |
|---|---|---|---|
| `web-search-console` (docs) | Runbook `docs/search-console.md`: verificación del dominio por TXT en Cloudflare, envío del sitemap y seguimiento | `6e078a9` | merge de `chore/cierre-web-seo-presence` (este cierre; ver `git log develop`) |
| `web-share-image` (OG) | `og:image`/`twitter:image` 1200×630 en `/og/<página>-<idioma>.png?v=<versión>` y nuevo titular del Perfil (D4) | `c8c2bc8`, `f64b4e2` | `ef37707` |
| `web-services-jsonld` (SD) | JSON-LD de Servicios: `@graph` con el `Person` (`#person`) y un `Service` por servicio de la API | `02545cb`, `187d770` | `36c3c4f` |

Detalle de cada hijo: `progress/web-share-image/close.md`, `progress/web-services-jsonld/close.md` y
`progress/web-search-console/brief.md`.

## Repo `cv-web`
- Rama `chore/cierre-web-seo-presence`, creada desde `develop` (`36c3c4f`).
- Commit 1: `6e078a9` docs(seo): runbook de Google Search Console para floreslab.dev [web-search-console].
- Commit 2: docs(progress): brief, plan y cierre de web-seo-presence [web-seo-presence]. Contiene `progress/web-seo-presence/`
  (`brief.md`, `analysis.md`, este `close.md`), la entrada del padre en `history.md` y `progress/current.md`. Su hash no puede figurar
  aquí; ver `git log develop`.
- Merge `--no-ff` a `develop` («Merge chore/cierre-web-seo-presence en develop [web-seo-presence]») y **push de `develop` a `origin`**.
  Sube también `web-featured-stack` (`e670aaa`), que estaba cerrado solo en local. Las ramas feature/chore no se suben (como en
  los cierres anteriores).
- Verificación del último código (`web-services-jsonld`, Node 22.23.1): lint OK, typecheck OK, 773/773 tests (163 archivos), build OK.

## Pendiente
- **PR `develop → main`**: lo abre el leader; lanza la CI y publica `julioflores781/cv-web` (Watchtower despliega `latest`).
- **Julio**: ejecutar el runbook de Search Console (`docs/search-console.md`).
- **Julio (D11)**: mirar las 4 imágenes para compartir en producción (`/og/services-es.png`, `profile-es`, `services-en`,
  `profile-en`) y al pegar el enlace en LinkedIn, WhatsApp o Slack.
- **Julio**: validar el JSON-LD de `/` y `/en/` con la prueba de resultados enriquecidos de Google.
- **D12** (caché del PDF en Cloudflare, que cambia su `no-cache` por `max-age=14400`): tarea aparte, fuera de este plan.
