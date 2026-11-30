# Impl — web-services-jsonld (ronda 1, 2026-11-27)

Hijo 3 de `web-seo-presence`. Plan: `progress/web-seo-presence/analysis.md` §3 (prefijo `SD`), validado por Julio el 2026-11-25 (D1–D12;
aquí aplican D7 —precios solo de la API, como `minPrice` sin impuestos— y D8 —fuera `inLanguage`—). Sin operaciones git de escritura.
No se tocaron `deploy/docker-compose.yml`, `progress/current.md`, `progress/history.md`, `docs/search-console.md`,
`progress/web-search-console/` ni `progress/web-seo-presence/` (restricción del leader; por eso no se anotó «Tarea en curso» en
`current.md`, paso 2 del protocolo).

## Resultado
`done`. SD-T1…SD-T12 escritos y en verde. Lint, typecheck, test y build en verde con Node 22 (v22.23.1, vía `nvm use 22`).

| Comando | Antes | Después |
|---|---|---|
| `npm run lint` | verde | verde (0 avisos) |
| `npm run typecheck` | verde | verde |
| `npm test` | 163 archivos / 764 tests (cierre de `web-share-image`) | **163 archivos / 773 tests**, todo verde a la primera |
| `npm run build` | verde | verde, 0 avisos; páginas, `/og/[image]`, `sitemap.xml` y `robots.txt` siguen `ƒ` |

+9 tests (12 `SD-T*` − 3 que reescriben un `it()` existente: SD-T1 ← HS-T14, SD-T10 ← HS-T26, SD-T11 ← OG-T29/HS-T23). Sin archivos nuevos
de test. Los flakes de tiempos conocidos (T53, T379) no aparecieron en esta ejecución.

## Re-chequeo del plan frente al código (tras el merge `ef37707` de `web-share-image`)
- `lib/seo/json-ld.ts`, `components/json-ld.tsx`, `serializeJsonLd`, `pageUrl`/`buildDescription` (`metadata.ts`) siguen como el plan los
  describe; `web-share-image` no tocó `json-ld.ts`. `metadata.ts` cambió (imagen) pero no afecta al JSON-LD.
- Fixtures: `servicesEs`/`servicesEn` (`tests/fixtures/content.ts`) tienen exactamente los títulos, resúmenes y precios que cita el plan
  (1500 EUR / `null` / 0 EUR). `SENTINELS` y `dirtyResume` están en `tests/helpers/fake-api.ts`; `parseServices` en
  `lib/api/validate-content.ts`.
- **HS-T23 ya no existe con ese nombre:** `web-share-image` lo reescribió como `OG-T29 (HS-T23, T88)` en `tests/runtime/domain.test.ts`.
  SD-T11 se aplica sobre ese `it()` (ver D-2).
- `dictionaries.ts` y `tests/helpers/` no cambian nada de lo que usa este slug.

## Archivos
**Tocados**
- `lib/seo/json-ld.ts`: `personId(siteUrl)` (`${siteUrl}/#person`), `personNode` (campos de siempre + `@id`, sin `inLanguage`, sin
  `@context`), `buildPersonJsonLd` (= `@context` + `personNode`), `buildServicesJsonLd(resume, services, lang, siteUrl)` (`@context` +
  `@graph: [Person, ...Service]`, orden de la API, lista blanca `@type/name/description/provider/offers`, título vacío no se emite,
  resumen vacío sin `description`, `offers` solo con precio). Tipos `PersonNode`, `PersonJsonLd`, `ServiceNode`, `ServiceOffer`,
  `ServicesJsonLd`. `serializeJsonLd` sin cambios.
- `components/home-view.tsx`: solo el import y la línea del `JsonLd` (`isProfile ? buildPersonJsonLd(…) : buildServicesJsonLd(…)`).
- `docs/web-standards.md` («SEO»): la línea de cabecera ya no dice «JSON-LD `Person`» y hay una viñeta nueva **JSON-LD** con las dos
  formas, la lista blanca del `Service`, los precios, el `@id` y lo que nunca va.
- Tests: `lib/seo/json-ld.test.ts`, `components/home-view.test.tsx`, `tests/runtime/pages.test.ts`, `tests/runtime/domain.test.ts`,
  `tests/source.test.ts`.
- `progress/web-services-jsonld/impl.md` (este informe).

`CHECKPOINTS.md` C5 no se tocó (sigue siendo cierto, como dice el plan).

## Trazabilidad SD-T ↔ it()
| Test | Archivo | `it()` |
|---|---|---|
| SD-T1 | `lib/seo/json-ld.test.ts` | `SD-T1 (HS-T14, T87, BA-T7 T33): Person.url is the profile of the language and @id is SITE/#person …` (reescribe HS-T14) |
| SD-T2 | `lib/seo/json-ld.test.ts` | `SD-T2: @context and a @graph of the Person … one Service per API service, in order …; no other keys` |
| SD-T3 | `lib/seo/json-ld.test.ts` | `SD-T3: a price gives offers.priceSpecification …, price: null gives no offers and from: 0 gives minPrice: 0` |
| SD-T4 | `lib/seo/json-ld.test.ts` | `SD-T4: a blank title is not emitted, a blank summary gives no description, titles are trimmed; no services gives @graph = [Person]` |
| SD-T5 | `lib/seo/json-ld.test.ts` | `SD-T5: extra fields of a service (sentinel phone, rating) and the private fields of a dirty resume never reach the JSON-LD` |
| SD-T6 | `lib/seo/json-ld.test.ts` | `SD-T6: a service title containing </script> cannot close the script tag and round-trips through JSON.parse` |
| SD-T7 | `lib/seo/json-ld.test.ts` | `SD-T7: the English page carries only the English services` |
| SD-T8 | `components/home-view.test.tsx` | `SD-T8: every route renders exactly one ld+json script: …` |
| SD-T9 | `tests/runtime/pages.test.ts` | `SD-T9: one ld+json per page; / and /en/ carry a @graph … the 4 Person share @id = TEST_SITE/#person` (+ HS-T25 intacto) |
| SD-T10 | `tests/runtime/pages.test.ts` | `SD-T10 (HS-T26, T50, T34): empty services … and the @graph of / and /en/ is [Person]; …` (reescribe HS-T26) |
| SD-T11 | `tests/runtime/domain.test.ts` | `SD-T11 (OG-T29, HS-T23, T88): with SITE_URL=https://example.test, … JSON-LD (Person url = SITE/perfil/ and @id = SITE/#person, every provider @id = SITE/#person) …` |
| SD-T12 | `tests/source.test.ts` | `SD-T12: the SEO section of docs/web-standards.md describes the two JSON-LD shapes (@graph, Service, provider) and the #person @id` |

### Criterio → tests
SD-A1 → T1, T8, T9 · SD-A2 → T2, T4, T8, T9 · SD-A3 → T3 · SD-A4 → T4, T10 · SD-A5 → T1, T5, T6, T7, T9 (HS-T25) · SD-A6 → T1, T2, T9,
T11 · SD-A7 → T12. Igual que la cobertura del plan.

## Desviaciones
- **D-1 — HS-T20 (`tests/runtime/pages.test.ts`) también se tocó**, aunque el plan no lo lista. Comprobaba `inLanguage: spec.lang` y un
  `Person` en la raíz de las 4 páginas, que con D8 y el `@graph` deja de ser cierto. Ahora busca el `Person` (raíz o `@graph[0]`, helpers
  `ldOf`/`personOf`) y comprueba `@type`, `name` y `url`; el resto del `it()` no cambia. Sin cambio de diseño.
- **D-2 — SD-T11 se aplica sobre `OG-T29 (HS-T23, T88)`**, que es el nombre actual del `it()` tras `web-share-image`. Se renombra a
  `SD-T11 (OG-T29, HS-T23, T88)` y conserva todas las comprobaciones de OG-T29 (og:image, twitter:image, sitemap, robots).
- **D-3 — SD-T10 reescribe HS-T26 en el mismo `it()`** (el plan lo marca como «SD-T10 (HS-T26)»): se añade la comprobación del `@graph`
  dentro del bucle de las páginas de Servicios con la API vacía.
- **D-4 — SD-T5:** además de las claves que pide el plan, comprueba que no aparece `rating` (el campo extra del servicio) y que no sale
  ningún valor de `SENTINELS`, con un control positivo («Web de ejemplo» sí está). La regex de claves prohibidas no choca con los textos
  de los fixtures («revisión» no contiene `review`).

## Notas para el reviewer
- El `Person` de las páginas de Servicios es `personNode(…)` idéntico al del Perfil sin `@context` (SD-T2 lo compara con `toEqual`).
- `ServicesJsonLd['@graph']` es una tupla `[PersonNode, ...ServiceNode[]]`: el tipo garantiza que el `Person` va primero.
- `services` en `HomeView` ya llega de `getServices` en las páginas de Servicios; en el Perfil no se usa para el JSON-LD.
- El `@id` sale siempre de `SITE_URL` (nunca hardcodeado); SD-T1 cubre el valor por defecto y SD-T11 el `https://example.test` en runtime.
- Comprobación manual pendiente para Julio tras publicar: Schema Markup Validator sobre `/`, `/en/` y `/perfil/` (GS-A6 del runbook).

## Ronda 2 (2026-11-27)
Único cambio pedido por el reviewer («Cambios requeridos» 1), sin tocar nada más:
- `lib/seo/json-ld.test.ts`, helper `servicesOf`: `ld['@graph'].slice(1) as ServiceNode[]` pasa a
  `const [, ...services] = ld['@graph']; return services;`. La desestructuración de la tupla `[PersonNode, ...ServiceNode[]]` ya da
  `ServiceNode[]`, así que el cast desaparece. Ningún test ni comportamiento cambia.
- La observación cosmética de la regex (`ratingValue` redundante) queda fuera: el leader acotó la ronda a este único cambio.

### Comandos (Node v22.23.1)
| Comando | Resultado |
|---|---|
| `npm run lint` | verde |
| `npm run typecheck` | verde |
| `npm test` | 163 archivos / 773 tests, verde a la primera (los flakes T53 y T379 no aparecieron) |
| `npm run build` | verde; `/[[...slug]]`, `/og/[image]`, `/robots.txt` y `/sitemap.xml` siguen `ƒ` |
