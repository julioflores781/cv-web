# Review — web-share-image (ronda 2, 2026-11-26)

## Veredicto
**APPROVED**

Esta ronda verifica las tres correcciones de la ronda 1 y que no rompieron nada (protocolo «Rondas»). Las tres están hechas y la
corrección no introdujo hallazgos nuevos. Ningún cambio es visual, así que `SHARE_IMAGE_REVISION` sigue en 1, que es lo correcto.

## Ejecución (Node v22.23.1)
| Comando | Resultado |
|---|---|
| `npm run lint` | verde (exit 0) |
| `npm run typecheck` | verde (exit 0) |
| `npm test` | **163 archivos / 764 tests, todo verde**. Los flakes T53 y T379 no fallaron, así que no hubo que repetirlos solos. |
| `npm run build` | verde, sin avisos; `ƒ /og/[image]` |

No había nada escuchando en `:3100` (`lsof`) y no toqué ese puerto. No hice ninguna operación git de escritura.

## Verificación de los cambios requeridos (ronda 1)
| # | Pedido | Estado |
|---|---|---|
| 1 | `fonts.ts` sin copia del buffer ni `as ArrayBuffer` | ✅ `readFace` (`lib/share-image/fonts.ts:35-39`) devuelve el `Buffer` de `readFile` tal cual. Ya no hay `slice` ni `as`. `ShareFont.data` es `Buffer` (`fonts.ts:21-26`), que es la segunda opción que daba la ronda 1. El `typecheck` comprueba contra el tipo de Satori que `ShareFont[]` es asignable a `fonts` de `ImageResponse` (`render.ts:46-50`), así que la interfaz no puede apartarse del tipo de la librería sin que falle. El comentario está ajustado. |
| 2 | Sin `as` evitables en `card.tsx` y `render.ts` | ✅ `card.tsx:24-25` define `Point` y `Hexagon` (una tupla de 6). `vertices()` devuelve `Hexagon` y `middle[4]` (`card.tsx:57`) se tipa sin `as`. Los vértices son los mismos que antes, así que el dibujo no cambia. `render.ts:57-61` expulsa con `oldest.done`/`oldest.value`, sin `as string`. En `lib/share-image/` (fuera de los tests) solo queda `as const`. |
| 3 | Helper PNG en `tests/helpers/png.ts` | ✅ `tests/helpers/png.ts` define `decodePng` y `distance`, como hace `tests/helpers/pdf.ts`. Lo importan `lib/share-image/render.test.ts:6` y `tests/runtime/share-image.test.ts:8`. `pngjs` ya solo se importa en el helper. |

## Trazabilidad
No cambió ningún `it()`: no se agregó, quitó ni renombró ninguno, y las aserciones siguen siendo las mismas. Solo se movieron líneas.
Los `it()` de `render.test.ts` están ahora en OG-T11:37, T12:51, T13:71, T14:79, T15:121 y T16:129. Los de `tests/runtime/share-image.test.ts`, en
OG-T21:53, T22:81, T23:106, T24:123, T25:135 y T26:164. El resto de la tabla de la ronda 1 sigue igual. Todos los criterios
OG-A1…A11 siguen cubiertos.

## Privacidad
Sin cambios respecto de la ronda 1. La corrección no toca el modelo, la plantilla ni el contenido de la imagen.

## Skills consultadas
- **`strict-typing`**: sin hallazgos. Ya no quedan las tres aserciones de la ronda 1.
  - `tests/helpers/png.ts:12` lleva el `as number` que antes estaba en los dos tests. Viene de `noUncheckedIndexedAccess`, va en código de test y sigue el patrón de los demás helpers, igual que se aceptó en la ronda 1.
- **`simplify`**: sin hallazgos. La duplicación de `distance`/decodificación PNG ya no está, y `fonts.ts` pierde la copia del buffer y la conversión.
- **`next-best-practices`**: sin hallazgos. `readFile` mantiene el `turbopackIgnore` (D-1), y el build sale sin avisos y con el standalone bien.
- **`testing-strategy`**: sin hallazgos. El helper es puro y está en `tests/helpers/`. Las sondas y los umbrales (±12) siguen igual.

## Checkpoints
- **C1** ✅ Lint, typecheck, tests y build en verde.
- **C2** ✅ La trazabilidad no cambia.
- **C3** ✅ Sin datos privados.
- **C4** ✅ Sin cambios en el acceso a datos.
- **C5** ✅ Sin cambios visuales ni de SEO.
- **C6** ✅ `impl.md` (ronda 2) y `review.md` están al día.
- **C7** ⏳ Lo cierra el `closer` cuando Julio lo autorice. Siguen vigentes las notas de la ronda 1 para D11 (D-4, la ceja de `services-es` y el espaciado de «SOFTWARE DE»).

## Cambios requeridos
Ninguno.

## Observaciones fuera de alcance
Las mismas de la ronda 1: la clave `'/[[...slug]]'`, la LRU repetida con el PDF, el `png.slice()` de `response.ts` y las notas para D11.

---

# Review — web-share-image (ronda 1, 2026-11-26)

## Veredicto
**CHANGES_REQUESTED**

El slug cumple el plan (`progress/web-seo-presence/analysis.md` §2, D1–D12 con D4 cambiada): los 31 `OG-T*` existen y hacen lo que
dicen, los criterios OG-A1…OG-A11 están cubiertos, la privacidad está bien, y lint, typecheck, tests y build pasan. Lo que impide
aprobar son tres smells pequeños y concretos de tipado y duplicación (ver «Cambios requeridos»). Ninguno cambia el comportamiento
ni la imagen, así que no hace falta subir `SHARE_IMAGE_REVISION`.

Alcance revisado: todo el diff sin commitear de `feature/nas-autodeploy` salvo `deploy/docker-compose.yml` (Julio),
`docs/search-console.md` + `progress/web-search-console/` (slug hermano) y `progress/current.md`, `progress/history.md`,
`progress/web-seo-presence/` (leader).

## Ejecución (Node v22.23.1)
| Comando | Resultado |
|---|---|
| `npm run lint` | verde (exit 0) |
| `npm run typecheck` | verde (exit 0) |
| `npm test` | **163 archivos / 764 tests, todo verde** (27 s). Los flakes de tiempos que reportó el implementer (`lib/api/health.test.ts` T53, `components/admin/project-images-block.test.tsx` T379) **no fallaron** en esta ejecución, así que no hubo que repetirlos solos. |
| `npm run build` | verde, 0 avisos (ni «Dynamic filesystem access»); `ƒ /og/[image]`, `ƒ /[[...slug]]`, `ƒ /sitemap.xml`, `ƒ /robots.txt`. El standalone solo tiene `node_modules`, `package.json`, `public`, `server.js` y lleva los `LICENSE` de `@fontsource`. |

Comprobación manual (D11, con datos del diseño): standalone en `:3201` contra `scripts/parity/design-api.mjs` en `:4031`, los dos
parados al terminar. Las 4 páginas declaran su `og:image`; las 4 URLs dan 200 `image/png` (96–104 KB), y el `h1` de `/perfil/` es
«Software de principio a fin para sistemas que no pueden fallar.». Vistas `services-es` y `profile-es`: se parecen a la portada de
LinkedIn, tienen buen contraste y nada se corta. No vi ningún `next dev` escuchando en `:3100` al empezar la revisión (lo comprobé con
`lsof`, que no devolvió nada) y no toqué ese puerto.

## Trazabilidad Tn ↔ it()
| Tn | `it()` | ¿Hace lo que dice el plan? |
|---|---|---|
| OG-T1 | `lib/share-image/model.test.ts:24` | Sí. Ceja y titular por página, `AE`/`Ada Ejemplo`/host y `Object.keys` exactas. |
| OG-T2 | `model.test.ts:41` | Sí. `dirtyResume` sin centinelas, email, ciudad ni país; con `label` en blanco, la ceja queda `''`. |
| OG-T3 | `model.test.ts:56` | Sí. Ida y vuelta de los 4 nombres y los 8 nombres inválidos del plan. |
| OG-T4 | `model.test.ts:68` | Sí. 16 hex, mismo resultado con otro orden de claves, y cambia con name/host/revision/lang. El label solo cambia la del Perfil. |
| OG-T5 | `model.test.ts:89` | Sí. |
| OG-T6 | `lib/seo/metadata.test.ts:62` | Sí. Una imagen, `twitter` exacto, 4 URLs distintas y OG con los mismos title/description/url. |
| OG-T7 | `lib/i18n/i18n.test.ts:65` | Sí, más la paridad de claves (BA-T42). |
| OG-T8 | `lib/share-image/theme.test.ts:14` | Sí. Tokens con `tokensOf`, y la malla existe y la usa `globals.css`. |
| OG-T9 | `lib/share-image/fonts.test.ts:9` | Sí. 4 `.woff`, OFL-1.1 + `LICENSE`, `app/fonts` con 7 `.woff2` y carga única. |
| OG-T10 | `lib/share-image/card.test.tsx:19` | Sí, con `lineClamp` 4 en el titular (desviación D-4, ver abajo). |
| OG-T11 | `lib/share-image/render.test.ts:48` | Sí. Firma PNG, 1200×630, ≤300 KB y sondas de fondo/núcleo ±12. |
| OG-T12 | `render.test.ts:62` | Sí, con la variante D-3 (ver abajo). |
| OG-T13 | `render.test.ts:82` | Sí. |
| OG-T14 | `render.test.ts:90` | Sí. Peticiones secuenciales y simultáneas, cambio de nombre y LRU con expulsión de la menos usada. |
| OG-T15 | `render.test.ts:132` | Sí. |
| OG-T16 | `render.test.ts:140` | Sí. |
| OG-T17 | `lib/share-image/response.test.ts:23` | Sí. |
| OG-T18 | `response.test.ts:43` | Sí. |
| OG-T19 | `next.config.test.ts:49` | Sí, con la clave escapada (D-2). |
| OG-T20 | `tests/source.test.ts:180` | Sí. |
| OG-T21 | `tests/runtime/share-image.test.ts:60` | Sí, más el orden crudo de atributos que busca el smoke. |
| OG-T22 | `share-image.test.ts:88` | Sí. Incluye `HEAD`. |
| OG-T23 | `share-image.test.ts:113` | Sí. |
| OG-T24 | `share-image.test.ts:130` | Sí. Incluye el 308 con `Location: /og/services-es.png`. |
| OG-T25 | `share-image.test.ts:142` | Sí. 5xx sin URL ni host de la API, `render_error` con `route_path /og/[image]`, `api_call`, recuperación y `resume` basura. |
| OG-T26 | `share-image.test.ts:171` | Sí. |
| OG-T27 | `tests/runtime/build.test.ts:33` | Sí. |
| OG-T28 | `tests/runtime/docker-layout.test.ts:43` | Sí. |
| OG-T29 (HS-T23) | `tests/runtime/domain.test.ts:42` | Sí. Reescribe HS-T23 con el id nuevo y cita el viejo. |
| OG-T30 | `tests/deploy/deploy-files.test.ts:254` | Sí. |
| OG-T31 | `tests/source.test.ts:123` | Sí. |

Extras fuera del plan, los dos útiles: el titular D4 fijado en ES y EN (`i18n.test.ts:77`) y el standalone sin fuentes del proyecto
(`docker-layout.test.ts:59`, que vigila que D-1 no se rompa).

## Trazabilidad criterios ↔ tests
OG-A1 → T5, T6, T7, T21, T29 · A2 → T4, T23 · A3 → T11, T22 · A4 → T1, T2, T10, T13 · A5 → T14, T17, T20, T22 ·
A6 → T3, T15, T16, T18, T22, T24, T25 · A7 → T12 · A8 → T9, T19, T20, T27, T28 (+extra), T30 · A9 → T8, T11 · A10 → T26 · A11 → T31.
D4 (titular del Perfil) → extra D4, OG-T1 y OG-T21. Todos los criterios tienen cobertura.

## Desviaciones del implementer
| Id | Evaluación |
|---|---|
| D-1 `turbopackIgnore` en `fonts.ts` | **Correcta y justificada.** Lo documenta Next 16.4.5 (`docs/…/08-turbopack.md:135`, `lazy-loading.md:181`). Sin él, el standalone copiaba el repo entero. Lo vigilan OG-T28 y el test extra, y el build sale sin avisos. |
| D-2 clave `'/og/\\[image\\]'` | **Correcta y justificada.** Es el ejemplo de `node_modules/next/dist/docs/…/output.md:105` (`'/api/login/\\[\\[\\.\\.\\.slug\\]\\]'`), y OG-T28 comprueba el efecto real (los `LICENSE` llegan al standalone). |
| D-3 OG-T12 deja pasar `data:` | **Correcta.** El `fetch` de `data:` del wasm no sale a la red, y el test sigue exigiendo cero URL que no sean `data:`, que es lo que pide OG-A7. |
| D-4 `lineClamp: 4` en el titular | **Justificada**, aunque se aparta de un detalle visual del plan (3). Con 88 px, el titular de D4 aprobado por Julio necesita 4 líneas; con 3 se cortaba. La imagen renderizada lo confirma: 4 líneas sin recorte y la ceja entra. **Julio debe confirmarla en D11**, porque la alternativa (≈76 px con 3 líneas) también es válida. |
| D-5 sonda del núcleo | Correcta. Evita el trazo de las iniciales. |
| D-6 OG-T7 en `i18n.test.ts` | Correcta. §2.5 lo nombra («existente»). |
| D-7 idioma de las docs | Correcta. Cada documento sigue en el idioma en que ya estaba (D9/R9), y los comentarios de código están en inglés. |

## Privacidad
- `shareCardModel` usa una lista blanca de 7 campos (OG-T1). Ni con `dirtyResume` salen centinelas, email, ciudad o país (OG-T2).
  Contenido de la imagen y del `alt`: nombre, iniciales, `label`, textos del diccionario y host. No aparecen teléfono, documento ni
  fecha de nacimiento.
- Los fixtures son solo «Ada Ejemplo». El titular nuevo es texto de la interfaz (diccionario), no datos del CV.
- El 5xx de la imagen no filtra la URL ni el host de la API (OG-T25). No hay eventos de log nuevos (T424 en verde).

## Skills consultadas
- **`strict-typing`**: hay aserciones evitables en código de producción (las piden los cambios 1 y 2).
  - `lib/share-image/fonts.ts:39`: `bytes.buffer.slice(…) as ArrayBuffer`.
  - `lib/share-image/card.tsx:55`: `middle[4] as [number, number]`.
  - `lib/share-image/render.ts:56`: `cache.keys().next().value as string`.
  - No hay `any` ni `@ts-ignore`. Los `as unknown as` de los tests siguen el patrón que ya usa el repo.
- **`simplify`** (solo revisión, sin aplicar cambios):
  - Reuso: `distance()` y la decodificación PNG están copiadas tal cual en `lib/share-image/render.test.ts:28-37` y en
    `tests/runtime/share-image.test.ts:44-49,95` (cambio 3). La LRU de `render.ts` repite la del PDF, pero es el precedente que aprobó el plan (ver fuera de alcance).
  - Simplificación: `fonts.ts:20-26,38-39` vuelve a escribir el tipo de fuente de `next/og` y copia el buffer sin necesidad (cambio 1).
  - Eficiencia: sin hallazgos que bloqueen (`response.ts:21`, ver fuera de alcance).
  - Altitud: D-1 y D-2 corrigen la causa en la configuración, no el síntoma. Sin hallazgos.
- **`next-best-practices`**: sin hallazgos.
  - `app/og/[image]/route.ts`: runtime Node (sin `edge`), usa `next/og` (no `@vercel/og`), `params` asíncrono y `force-dynamic`.
  - La regla «OG images can't access searchParams» es de la convención `opengraph-image`, no de un route handler: aquí leer `?v=` es válido.
  - `outputFileTracingIncludes` y `turbopackIgnore` siguen la documentación de 16.4.5.
- **`seo-audit`**: sin hallazgos.
  - `og:image` y `twitter:image` son absolutas desde `SITE_URL`, 1200×630, con `type` y `alt` descriptivo, y `summary_large_image`.
  - Canonical, hreflang y título no cambian (HS-T13 en verde). `/og/` no está en el sitemap y no está bloqueada en robots (OG-T26). Sin `X-Robots-Tag`.
  - El `h1` del Perfil sigue siendo uno solo.
- **`ui-ux-pro-max`**: sin hallazgos que bloqueen (`lib/share-image/card.tsx`).
  - Contraste: `accentInk` sobre `accent` y `muted` sobre `bg` como en la web, AA o mejor.
  - El texto más pequeño mide 24 px. Hay jerarquía por tamaño y peso, el dominio nunca se recorta y `alt` = «nombre: titular».
  - Hay notas visuales para D11 en «Observaciones».

## Checkpoints
- **C1** ✅ Lint, typecheck, tests y build en verde. Las páginas, `sitemap.xml`, `robots.txt` y `/og/[image]` salen `ƒ`. Sin `console.log` ni TODOs.
- **C2** ✅ Cada criterio tiene al menos un `OG-T*`. Los tests prueban comportamiento real (PNG decodificado, píxeles, cabeceras, logs) con fixtures ficticios.
- **C3** ✅ Sin datos privados. Ningún dato real del CV en el repo.
- **C4** ✅ Los datos solo entran por `lib/api` (`getResume`). La plantilla no hace `fetch`. Si la API cae, la imagen da 5xx aunque esté en memoria.
- **C5** ✅ Tokens espejo de `globals.css` con test. OG, hreflang y JSON-LD intactos más la imagen nueva. Un solo `h1`.
- **C6** ✅ Informes en `progress/web-share-image/` (`impl.md`, `review.md`). `current.md` es del leader y está fuera de este slug.
- **C7** ⏳ No aplica todavía: el cierre lo hace el `closer` cuando Julio lo autorice. `history.md` y `close.md` deben mencionar el cambio de titular visible del Perfil (indicación del plan).

## Cambios requeridos
1. **`lib/share-image/fonts.ts:20-26,38-39`: quitar la copia del buffer y la aserción `as ArrayBuffer`.**
   - `next/og` acepta el `Buffer` que devuelve `readFile`: `SatoriOptions['fonts']` tiene `data: Buffer | ArrayBuffer`
     (`node_modules/next/dist/compiled/@vercel/og/satori/index.d.ts:28`).
   - Pasar `bytes` tal cual y derivar `ShareFont` del tipo de la librería, por ejemplo
     `NonNullable<ConstructorParameters<typeof ImageResponse>[1]>['fonts']`, o declarar `data: Buffer`, en lugar de reescribir la interfaz.
   - Ajustar el comentario y, si hace falta, OG-T9 (`byteLength` sigue sirviendo).
2. **Aserciones de tipo evitables en `lib/share-image/card.tsx:24,55` y `lib/share-image/render.ts:56`.**
   - `card.tsx`: que `vertices()` devuelva una tupla fija de 6 puntos (`type Hexagon = [Point, Point, Point, Point, Point, Point]`), así
     `middle[4]` se tipa sin `as`. No cambia el dibujo.
   - `render.ts`: expulsar la entrada más antigua sin `as string`, por ejemplo
     `const oldest = cache.keys().next(); if (oldest.done) break; cache.delete(oldest.value);`.
3. **Helper de PNG duplicado en los tests.**
   - `distance()` y `PNG.sync.read(Buffer.from(…))` están copiados en `lib/share-image/render.test.ts:28-37` y en
     `tests/runtime/share-image.test.ts:44-49,95`.
   - Moverlos a `tests/helpers/png.ts`, como hace ya `tests/helpers/pdf.ts`, e importarlos desde los dos tests.

Ninguno cambia la imagen: **no** hace falta subir `SHARE_IMAGE_REVISION` (que además aún no está publicada).

## Observaciones fuera de alcance
- **`next.config.ts`, clave `'/[[...slug]]'` (preexistente):** con Turbopack probablemente no hace nada, igual que le pasaba a la clave
  sin escapar de D-2. Hoy no importa porque el trazado natural ya lleva los `.woff` del PDF. Conviene una tarea aparte para escaparla o
  quitarla; OG-T19 exige que siga igual.
- **`lib/share-image/render.ts`:** la memo LRU repite la de `lib/pdf/build-cv-pdf.ts:34` (incluido el `as string`). El plan aprobó ese
  precedente; un helper genérico de memo con LRU para los dos quedaría para otra tarea. `fonts.ts:loadShareFonts` y `render.ts:gridOf`
  repiten además el patrón «promesa una vez, se descarta si falla».
- **`lib/share-image/response.ts:21`:** `png.slice()` copia ≈100 KB por respuesta para proteger la memo. Es defensivo y barato; no bloquea.
- **Para D11 (Julio):**
  - Confirmar el titular en 4 líneas (D-4).
  - En `services-es`, la ceja ocupa 2 líneas y su caja llega al ancho de la columna.
  - En `profile-es`, «SOFTWARE DE» parece tener algo más de espacio entre palabras que el resto de las líneas. Es un detalle cosmético de Satori que conviene mirar.
- **Flakes de tiempos** (T53, T379): no aparecieron en esta ronda.
