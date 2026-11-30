# Cierre — web-services-jsonld

Hijo 3 de `web-seo-presence` (plan: `progress/web-seo-presence/analysis.md` §3, prefijo `SD`). Review **APPROVED** en la ronda 2
(`progress/web-services-jsonld/review.md`; la ronda 1 pidió quitar el cast `slice(1) as ServiceNode[]` del helper `servicesOf` de
`lib/seo/json-ld.test.ts`).
Autorización humana explícita de Julio (2026-11-30): «cierra todo y súbelo».

## Qué entra
- JSON-LD de Servicios (`/`, `/en/`): `@context` + `@graph` con el `Person` primero y un `Service` por servicio de la API, en lista
  blanca (`name`, `description`, `provider` → `<SITE_URL>/#person`, `offers.priceSpecification` con `minPrice` solo si la API da precio).
- El Perfil sigue con un `Person` en la raíz; el `Person` lleva `@id = <SITE_URL>/#person` en las 4 páginas y ya no lleva `inLanguage`.
- `lib/seo/json-ld.ts`, `components/home-view.tsx`, `docs/web-standards.md` («SEO») y los tests SD-T1…SD-T12.

## Repo `cv-web`
- Rama `feature/web-services-jsonld`, creada desde `develop` (`ef37707`, merge de `feature/web-share-image`), llevando los cambios sin
  commitear de la copia de trabajo.
- Commit 1, código, tests y docs: `02545cb` feat(seo): JSON-LD de servicios en un @graph enlazado al Person [web-services-jsonld].
- Commit 2, progress: docs(progress): implementación, revisión y cierre de web-services-jsonld [web-services-jsonld]. Contiene
  `progress/web-services-jsonld/{impl,review,close}.md` y la entrada de `progress/history.md`. Su hash no puede figurar en este archivo,
  que va dentro de él; ver `git log develop`.
- Merge `--no-ff` a `develop` («Merge feature/web-services-jsonld en develop [web-services-jsonld]»). Ver `git log develop`.
- Verificación (Node 22.23.1, impl y review ronda 2): lint OK, typecheck OK, 773/773 tests (163 archivos), build OK.
  No se volvió a correr la suite en el cierre.
- Publicación: `develop` se sube a `origin` en este mismo cierre de `web-seo-presence` (ver `progress/web-seo-presence/close.md`).
  El PR `develop → main` lo abre el leader.

## Fuera de este cierre
- `deploy/docker-compose.yml`: el cambio de Watchtower de Julio, sin commitear.
- `docs/search-console.md`, `progress/web-search-console/`, `progress/web-seo-presence/` y `progress/current.md`: van en el cierre del
  padre (`chore/cierre-web-seo-presence`).

## Pendiente
- Validar el JSON-LD de producción con la prueba de resultados enriquecidos de Google cuando esté desplegado.
- Observación cosmética de la review: `ratingValue` redundante en la regex de SD-T5; no bloquea.
