# Estado de la sesión

**Publicado el 2026-11-30:** PR #5 `develop → main` (merge `8a2a41e`), CI en verde, `julioflores781/cv-web:latest` / `sha-8a2a41e` (amd64+arm64) en Docker Hub y desplegado por Watchtower: `floreslab.dev` sirve las 4 imágenes `/og/*.png`, el JSON-LD `Person` + 6 `Service` en las portadas y el titular nuevo del Perfil. Pendiente de Julio: runbook `docs/search-console.md` y prueba de resultados enriquecidos.

Sin tarea en curso. **web-seo-presence** CERRADO el 2026-11-30 (Julio: «cierra todo y súbelo»), 3/3 hijos en `develop`:
`web-search-console` (runbook `docs/search-console.md`, commit `6e078a9`, en el merge de `chore/cierre-web-seo-presence`),
`web-share-image` (merge `ef37707`; incluye el titular nuevo del Perfil en el `h1`) y `web-services-jsonld` (merge `36c3c4f`).
Detalle en `progress/web-seo-presence/close.md`. **`develop` publicado en `origin`** (push del 2026-11-30); el PR `develop → main`,
que lanza la CI y publica `julioflores781/cv-web`, lo abre el leader.
Pendiente de Julio: ejecutar el runbook de Search Console, mirar las imágenes para compartir en producción (D11) y validar el JSON-LD
con la prueba de resultados enriquecidos de Google.
La copia de trabajo queda en `develop`; sin commitear solo `deploy/docker-compose.yml` (Watchtower, de Julio).

**web-featured-stack** (2026-11-25, merge `e670aaa`): estaba cerrado solo en local; ahora publicado en `origin/develop` con el push
del 2026-11-30. Llega a `main` con el mismo PR `develop → main`.

Aparte (pedido de Julio): borrador de logros reescritos (problema → qué hice → resultado) para el contenido del repo `cv`; después, slug web para mostrar abiertos los 3 primeros logros. D12 (caché del PDF en Cloudflare): tarea aparte.

**web-presence** cerrado el 2026-11-24 (Julio: «cierra todo y sube el commit y push al repo y que se publique la
imagen»): `web-trajectory-split` (merge `11b933d`), `web-featured-facts` (`7b16090`), `web-home-services` (`18d6288`) y
`web-service-cards` (`f1381db`), todos en `origin/develop`. Registro en `develop` (merge `8e20fe6`, con el bloque `nextjs-agent-rules`
de `AGENTS.md`). Publicado: PR #4 `develop → main` (merge `1fce826`), CI en verde y `julioflores781/cv-web:latest` / `sha-1fce826`
(amd64+arm64) en Docker Hub el 2026-11-24; Watchtower ya lo desplegó (`floreslab.dev/` sirve Servicios, `/servicios/` → 308).
La copia de trabajo está en `feature/nas-autodeploy` (= `develop`, sin commits propios). Sin commitear y fuera de todo slug:
`deploy/docker-compose.yml` (Watchtower, de Julio).
Pendiente (sugerencias, decide Julio): acortar el curso largo de
EducacionIT (contenido); la cabecera a dos filas entre
740 y 780 px se dejó así (HS-D7).

Antes: fase 3 (web-admin, 10 slugs) cerrada el 2026-11-14 y mergeada a `develop` (ver `progress/web-admin/close.md`); llegó a `main` con el PR #3 (2026-11-14). Pendiente: verificaciones tras desplegar y dos tareas en el repo `cv` (404 deducidos en el runbook, endurecer `dryRun`).

## api-observability (logs, auditoría y request id; repos `cv` y `cv-web`)
CERRADO (5/5 slugs: api-logging-core, api-audit-log, api-business-events, web-logging, ops-log-docs). `cv`: merge `c7e59a5` en develop; `cv-web`: commits `bb336fd`, `779fbfa` + merge en develop. Detalle y pasos de PR en `progress/api-observability/close.md`. PR `develop -> main` NO abiertos (en `cv` publicaría `cv-api`).
- Diferido: `api-metrics` (Micrometer/Prometheus en gestión interna; no debe mover `/q/health/ready`).
- Pendiente de la fase 3 (repo `cv-web`): panel `/admin` enviando `X-Client-IP` con la IP del navegador para que el audit la registre.
- NO verificado: rotación de logs en el NAS, lectura en Portainer, el workflow de GitHub Actions de `cv`.

## api-admin
CERRADO (7/7 slugs, `cv`: merge `40cf2a7` en develop; `cv-web`: commit `0fbba98` + merge en develop). Detalle y pasos de PR en `progress/api-admin/close.md`. PR `develop -> main` NO abiertos (en `cv` publicaría `cv-api`).
- NO verificado: R2 real, regla WAF de Cloudflare para `/api/v1/admin/*`, Argon2 y `admin-password.sh` en el NAS, el workflow de GitHub Actions de `cv`.
- Pendientes del humano: crear token R2 propio, crear la regla WAF, revocar el token de Telegram expuesto en el IDE, prueba manual contra R2.
- Pendiente de la fase 3 (repo `cv-web`): panel `/admin`, tipos TS de `images[]`, la web pública leyendo `project.images`.

## web-runtime
CERRADO (9/9 slugs, commits a32a159/ee102f9/04c7777, merge 35c74fb en develop). Detalle en `progress/web-runtime/close.md`.
- Arreglo del falso positivo T5 (`web-runtime-ci`, `f987977`) subido; PR #2 en revisión de CI.
- Pendiente: primera ejecución de la CI en `main` (job de pruebas y job `docker`: build amd64 + smoke + publicación) y la verificación del humano.
- Docker no se verificó en local (sin daemon): imagen, arm64, healthcheck, smoke y publicación (T98-T100) solo los comprueba la CI.
- Pendiente del humano: revisión visual de Perfil/Servicios y de los estados vacíos.

## web-redesign (ronda 4, diseño v2)
CERRADO (6/6 slugs, commit e7cbadd, merge 8816e1d en develop; publicado en julioflores781/cv-web).

## En pausa
`web-home`: review APPROVED (ronda 2); en pausa hasta decidir su destino con el diseño nuevo.
`web-polish`: review APPROVED; en pausa, se cierra tras `web-home`.
`web-architecture`: plan listo (`analysis.md`); en pausa, se re-planifica sobre el diseño nuevo.
`web-hl7-demo`: plan listo (`analysis.md`); en pausa, se re-planifica sobre el diseño nuevo.
