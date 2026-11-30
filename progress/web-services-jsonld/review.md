# Review — web-services-jsonld (ronda 1, 2026-11-27)

Plan: `progress/web-seo-presence/analysis.md` §3 (prefijo `SD`), validado por Julio el 2026-11-25 (aplican D6, D7 y D8).
Informe: `progress/web-services-jsonld/impl.md`. Alcance: diff sin commitear sobre `develop` (`components/home-view.tsx`,
`components/home-view.test.tsx`, `docs/web-standards.md`, `lib/seo/json-ld.ts`, `lib/seo/json-ld.test.ts`,
`tests/runtime/domain.test.ts`, `tests/runtime/pages.test.ts`, `tests/source.test.ts`). Fuera del slug: `deploy/docker-compose.yml`,
`progress/current.md`, `docs/search-console.md`, `progress/web-search-console/` y `progress/web-seo-presence/`.

## Veredicto
**CHANGES_REQUESTED**: un solo cambio, de tipado en un helper de test (ver «Cambios requeridos»). El diseño, el JSON-LD, la privacidad, la
trazabilidad y los comandos están bien.

## Comandos (Node v22.23.1)
| Comando | Resultado |
|---|---|
| `npm run lint` | verde |
| `npm run typecheck` | verde |
| `npm test` | **163 archivos / 773 tests**, todo verde a la primera (los flakes T53 y T379 no aparecieron) |
| `npm run build` | verde; `/[[...slug]]`, `/og/[image]`, `/robots.txt` y `/sitemap.xml` siguen `ƒ` |

## Trazabilidad Tn ↔ it()
| Tn | `it()` | ¿Hace lo que dice el plan? |
|---|---|---|
| SD-T1 (HS-T14) | `lib/seo/json-ld.test.ts:14` | Sí: `url` y `@id` con el `siteUrl` por defecto y con `SITE`; `name`, `jobTitle`, `sameAs`; sin `inLanguage`; sin `telephone`/`birthDate`/`taxID`/email. |
| SD-T2 | `lib/seo/json-ld.test.ts:67` | Sí: `@context`; 4 nodos; `@graph[0]` igual (`toEqual`) a `personNode`, sin `@context`; 3 `Service` en orden con `description` y `provider`; claves ⊆ lista blanca. |
| SD-T3 | `lib/seo/json-ld.test.ts:85` | Sí: `Offer` + `PriceSpecification` exactos (1500 EUR, `valueAddedTaxIncluded: false`); `price: null` sin `offers`; `from: 0` → `minPrice: 0`. |
| SD-T4 | `lib/seo/json-ld.test.ts:95` | Sí: título en blanco no se emite, resumen en blanco sin `description`, recorte; `[]` → `[Person]`. |
| SD-T5 | `lib/seo/json-ld.test.ts:106` | Sí, y más (D-4): pasa por `parseServices` con `phone` y `rating` extra, centinelas, claves prohibidas, email y `dirtyResume`, con control positivo. |
| SD-T6 | `lib/seo/json-ld.test.ts:120` | Sí: sin `</script>` ni `<`, y vuelve igual con `JSON.parse`. |
| SD-T7 | `lib/seo/json-ld.test.ts:128` | Sí: solo los títulos EN; ningún título ni resumen ES. |
| SD-T8 | `components/home-view.test.tsx:288` | Sí: las 4 rutas (`allRoutes()`); un solo `ld+json`; `@graph` con `[Person, Service×3]` en Servicios y `Person` en la raíz, sin `@graph`, en el Perfil. |
| SD-T9 | `tests/runtime/pages.test.ts:128` | Sí: build real, 4 páginas, un `ld+json`, `@graph` con los 3 `Service` del idioma (y ninguno del otro), `Person` en la raíz del Perfil y el mismo `@id = TEST_SITE/#person`. HS-T25 sigue verde. |
| SD-T10 (HS-T26) | `tests/runtime/pages.test.ts:397` | Sí: API vacía → 200 y `@graph` de `/` y `/en/` = `[Person]`. |
| SD-T11 (OG-T29, HS-T23) | `tests/runtime/domain.test.ts:42` | Sí: `Person` del `@graph` con `url = SITE/perfil/` y `@id = SITE/#person`, cada `provider` con `SITE/#person` y sin `floreslab.dev`; conserva lo que comprobaba OG-T29. |
| SD-T12 | `tests/source.test.ts:133` | Sí: la sección «SEO» (cortada entre `## SEO` y el siguiente `## `) menciona `@graph`, `Service`, `provider` y `#person`. |

## Trazabilidad criterios ↔ tests
SD-A1 → T1, T8, T9 · SD-A2 → T2, T4, T8, T9 · SD-A3 → T3 · SD-A4 → T4, T10 · SD-A5 → T1, T5, T6, T7, T9 (+HS-T25) · SD-A6 → T1, T2, T9,
T11 · SD-A7 → T12. Cada criterio tiene al menos un test y todos los tests están en verde.

## Desviaciones del implementer
- **D-1 (HS-T20 en `tests/runtime/pages.test.ts:91`)**: es correcta y necesaria. Con D8 (sin `inLanguage`) y el `@graph` en Servicios,
  la comprobación antigua (`Person` en la raíz con `inLanguage` en las 4 páginas) fallaría. El `it()` sigue comprobando lo mismo
  (`@type`, `name` y `url` del Perfil del idioma) con `personOf`, y conserva el resto. El plan no lo listaba porque se escribió sin ver
  ese `it()`.
- **D-2 (SD-T11 sobre `OG-T29`)**: es correcta. `web-share-image` (merge `ef37707`) renombró HS-T23 a `OG-T29 (HS-T23, T88)`. Aplicarlo
  sobre ese `it()` conserva las comprobaciones de `og:image` y `twitter:image`, y el nombre lleva toda la cadena.
- **D-3 (SD-T10 dentro de HS-T26)**: es lo que pide el plan («SD-T10 (HS-T26)»). Lo añadido va dentro del bucle y solo afecta a las
  páginas de Servicios.
- **D-4 (más comprobaciones en SD-T5)**: suma valor. El control positivo evita que el test pase porque la salida esté vacía, y comprobar
  `rating` y todos los `SENTINELS` cubre el campo extra que se inyecta. La regex no da falsos positivos con los fixtures.

## Validez schema.org / Google
- **Tipos y propiedades válidos.** `Person` (`name`, `jobTitle`, `url`, `description`, `sameAs` y `address` → `PostalAddress`) y
  `Service` (`name`, `description`, `provider`, `offers`). `provider` admite `Person`. `Offer.priceSpecification` admite
  `PriceSpecification`, con `minPrice`, `priceCurrency` y `valueAddedTaxIncluded`. Se quitó `inLanguage`, que no es propiedad de
  `Person` (D8).
- **`@graph` y `@id`.** Hay un solo documento con `@context` en la raíz y nodos sin `@context`. Los `Service` apuntan a la misma IRI que
  el `Person` (`provider: { "@id" }`), y esa IRI es igual en las 4 páginas. `personId` sale de `SITE_URL`, que `getConfig` normaliza
  sin barra final (`lib/api/config.ts:19`), así que no aparece `//#person`.
- **Nada que Google penalice.** No hay `aggregateRating` ni `review` (lo prohíben las directrices de reseñas autoservidas), ni
  `ProfessionalService`/`LocalBusiness`, que exigen `address` física. Tampoco hay `priceRange`, `areaServed` ni `telephone`. Todo
  coincide con lo visible: títulos, resúmenes y precios de las tarjetas. Google no da resultado enriquecido para `Service` ni para
  `Person`, y el plan lo asume (R7). La validación manual con Schema Markup Validator queda para Julio tras publicar (GS-A6).
- **Render en el servidor.** El JSON-LD sale en el HTML del standalone (SD-T9 y SD-T11 lo leen del HTML), no depende de JS del cliente.

## Privacidad
El `Service` se arma con una lista blanca (`lib/seo/json-ld.ts:82-100`) y el `Person` no cambia salvo `@id` y la salida de
`inLanguage`. No hay email, teléfono, documento, fecha de nacimiento ni `taxID`, como prueban SD-T1, SD-T5, SD-T9 (HS-T25) y SD-T11.
Los datos entran solo por `lib/api` (`services` llega de `getServices`) y los fixtures son ficticios (Ada Ejemplo).

## Skills consultadas
- **`seo-audit`**: sin hallazgos sobre el diff. Un solo `ld+json` por página, renderizado en el servidor, fiel al contenido visible y
  sin marcado de reseñas ni de negocio local. La comprobación de schema con navegador o Rich Results Test queda para producción, como
  dice el plan (`lib/seo/json-ld.ts:103-107`, `components/home-view.tsx:115`).
- **`next-best-practices`**: sin hallazgos. `components/home-view.tsx:115` sigue en el componente de servidor, con un `<script>` inline
  serializado por `serializeJsonLd` (`<` escapado, `lib/seo/json-ld.ts:110`), sin `fetch` y sin `process.env`. Las rutas siguen `ƒ`.
- **`strict-typing`**: hay un hallazgo. `lib/seo/json-ld.test.ts:63` usa
  `ld['@graph'].slice(1) as ServiceNode[]`, un cast evitable: `slice` de la tupla `[PersonNode, ...ServiceNode[]]` da
  `(PersonNode | ServiceNode)[]`, mientras que `const [, ...services] = ld['@graph']` da `ServiceNode[]` sin cast (lo comprobé con
  `tsc --strict` en el scratchpad). El código de producción está bien tipado: la tupla garantiza el `Person` primero, hay un type guard
  en el `filter` y `valueAddedTaxIncluded: false` es literal. `dirtyResume('es') as unknown as Resume`
  (`lib/seo/json-ld.test.ts:110`) se acepta: es deliberado (se mete al builder un resume sin parsear) y tiene precedente aprobado en
  `lib/share-image/model.test.ts:43`.
- **`simplify`** (en modo revisión, sin aplicar cambios; los cuatro ángulos revisados en línea porque el diff es pequeño):
  - Reutilización: `personNode` y `personId` evitan duplicar el `Person`. `pageUrl` y `buildDescription` se reutilizan. En SD-T10 el
    `JSON.parse` en línea está justificado: `ldOf` lee el servidor principal y SD-T10 usa otro servidor con la API vacía.
  - Simplificación: el hallazgo de `servicesOf` ya anotado en `strict-typing`.
  - Eficiencia y altura: sin hallazgos; la elección del JSON-LD está en el único punto de render.
- `ui-ux-pro-max` y `testing-strategy`: no aplican (no hay UI, y el cambio no se centra en tests).

## Checkpoints
- **C1** ✅ lint, typecheck, test y build en verde; páginas, `sitemap.xml` y `robots.txt` en `ƒ`; sin `console.log` ni TODOs.
- **C2** ✅ todos los criterios cubiertos (tablas de arriba); los tests comprueban comportamiento real con fixtures ficticios.
- **C3** ✅ sin teléfono, documento ni fecha de nacimiento; sin datos reales.
- **C4** ✅ datos solo por `lib/api`; con lista vacía, `@graph: [Person]` y 200 (SD-T10); el comportamiento ante fallos de la API no cambia.
- **C5** ✅ JSON-LD `Person` en cada idioma (raíz o `@graph[0]`); `title`, `description`, OG y `hreflang` intactos (HS-T20, SD-T11).
  Sin UI, así que los tokens, el contraste y el diseño no cambian.
- **C6** ⚠️ los informes están en `progress/web-services-jsonld/`. `progress/current.md` no anota la tarea porque el leader lo
  restringió (impl.md); lo actualiza el leader.
- **C7** — no aplica todavía (lo hace el `closer` tras la autorización de Julio).

## Cambios requeridos
1. **Cast evitable en el helper `servicesOf` (`lib/seo/json-ld.test.ts:63`).** Cambiar `ld['@graph'].slice(1) as ServiceNode[]` por
   la desestructuración de la tupla (`const [, ...services] = ld['@graph']; return services;`), que ya da `ServiceNode[]` sin cast. Es
   el mismo patrón que usa `tests/runtime/domain.test.ts` (`const [person, ...services] = …`). No cambia ningún comportamiento ni test.

## Observaciones fuera de alcance
- El árbol de trabajo está en `develop`, sin rama `feature/web-services-jsonld`. Según el flujo del arnés, la rama la crea el `closer`
  al cerrar (C7); que no se trabaje sobre `develop` antes del commit lo tiene que vigilar el leader.
- En `lib/seo/json-ld.test.ts:115`, la alternativa `ratingValue` de la regex es redundante (`rating` ya la cubre). Es cosmético y no
  bloquea; se puede arreglar con el cambio 1.
- SD-T9 y HS-T20 comprueban los dos «un solo `ld+json`» por página. El plan lo pide así (SD-T9), así que no se cambia.

---

# Review — web-services-jsonld (ronda 2, 2026-11-27)

Alcance de la ronda: verificar el único cambio pedido en la ronda 1 y que no rompió nada (protocolo «Rondas»). El resto del diff no
cambió desde la ronda 1 y su revisión sigue vigente.

## Veredicto
**APPROVED**.

## Verificación del cambio 1
- `lib/seo/json-ld.test.ts:63-66`: `servicesOf` ahora hace `const [, ...services] = ld['@graph']; return services;` con tipo de retorno
  `ServiceNode[]`. Ya no hay `.slice(1)` ni `as ServiceNode[]` (`grep` de `slice` y de ` as ` en el archivo: solo quedan los `as const`
  de la línea 30, el `as object` de la 47, el `as unknown as Resume` de la 113, aceptado en la ronda 1, y el `as { '@graph': … }` de la
  128 sobre un `JSON.parse`, todos preexistentes en la ronda 1 y fuera de este cambio).
- `typecheck` en verde confirma que la desestructuración de la tupla `[PersonNode, ...ServiceNode[]]` da `ServiceNode[]` sin cast.
  El import `type ServiceNode` sigue en uso (tipo de retorno del helper).
- No cambia ningún `it()` ni comportamiento: mismos 773 tests y todos en verde.
- La observación cosmética de `ratingValue` (fuera de alcance en la ronda 1) sigue igual; no bloquea.

## Comandos (Node v22.23.1)
| Comando | Resultado |
|---|---|
| `npm run lint` | verde |
| `npm run typecheck` | verde |
| `npm test` | **163 archivos / 773 tests**, verde a la primera (los flakes T53 y T379 no aparecieron) |
| `npm run build` | verde; `/[[...slug]]`, `/og/[image]`, `/robots.txt` y `/sitemap.xml` siguen `ƒ` |

## Trazabilidad, criterios y privacidad
Sin cambios respecto de la ronda 1: SD-T1…SD-T12 siguen en sus `it()`, SD-A1…SD-A7 cubiertos, sin datos privados.

## Skills consultadas
- **`strict-typing`**: sin hallazgos; el cast de `lib/seo/json-ld.test.ts:63` desapareció y la corrección no introduce otros.
- **`simplify`**: sin hallazgos; el helper queda en dos líneas y sigue el patrón de `tests/runtime/domain.test.ts`.
- **`seo-audit`** y **`next-best-practices`**: sin hallazgos; la corrección solo toca un helper de test y no afecta al JSON-LD ni al
  render (la ronda 1 sigue vigente).
- `ui-ux-pro-max` y `testing-strategy`: no aplican.

## Checkpoints
C1 ✅ · C2 ✅ · C3 ✅ · C4 ✅ · C5 ✅ · C6 ⚠️ (igual que en la ronda 1: `progress/current.md` lo actualiza el leader) · C7 — no aplica todavía.

## Cambios requeridos
Ninguno.

## Observaciones fuera de alcance
Las de la ronda 1 siguen vigentes (rama `feature/web-services-jsonld` a crear por el `closer`; `ratingValue` redundante en la regex de
`lib/seo/json-ld.test.ts:118`; doble comprobación de «un solo `ld+json`» pedida por el plan).
