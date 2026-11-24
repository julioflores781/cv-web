# Review — web-featured-stack (ronda 1, 2026-11-24)

Tarea trivial. Fuentes:
- `progress/web-featured-stack/brief.md`.
- `analysis.md`: plan decidido por Julio («si quita «stack» repetida del proyecto destacado»), con FS-A1, FS-A2, FS-T1, FS-T2 y FS-T3.
- `impl.md`.
- Precedente: `progress/web-featured-facts/`. Referencia de diseño: `design/artifact-v2/project/Main.dc.html:341-360`.

Diff revisado (solo estos cuatro archivos; `git diff --stat`: 64 inserciones y 16 borrados):
- `components/project-featured.tsx`
- `components/project-featured.module.css`
- `components/projects.test.tsx`
- `components/project-featured.module.test.ts`

Quedan fuera porque no son de este slug. Ninguno lo tocó el slug:
- `deploy/docker-compose.yml`: son las etiquetas de Watchtower que añadió Julio (+5 líneas). El archivo no se modifica desde el 23 de noviembre a las 13:01, antes de que empezara este slug.
- `progress/current.md`: lo escribe el leader. El contenido es su estado de sesión («Reviewer ronda 1 en curso», el slug paralelo).
- `progress/web-seo-presence/`: apareció durante esta revisión (23:27:21, a la vez que `current.md`). Es el brief del slug paralelo que lanzó el leader; no lo creó el reviewer.

## Veredicto
**CHANGES_REQUESTED**

El cambio funcional es correcto y sigue el plan al pie de la letra.
- El rótulo aparece una sola vez, antes de la lista y solo si hay stack.
- Tiene los valores del diseño.
- `.boxKey` desaparece del todo.
- No cambia nada más del destacado.

La verificación está en verde y el aspecto coincide con el diseño a 1440 y a 390.

Hay **un** cambio requerido, en los tests: el diff añade una segunda copia literal de un parser de CSS que ya existe (ver «Cambios requeridos»). Por la regla del rol, todo smell accionable sobre el diff obliga a `CHANGES_REQUESTED`.

## Verificación ejecutada (Node 22.23.1 vía nvm)
| Comando | Resultado |
|---|---|
| `npm run lint` | exit 0, sin avisos |
| `npm run typecheck` | exit 0 |
| `npm test` | exit 0: **156 archivos, 732 tests, todos en verde** (26,5 s), los que esperaba el plan. Detalle debajo |
| `npx vitest run components/projects.test.tsx components/project-featured.module.test.ts --reporter=verbose` | 2 archivos, 20 tests en verde. FS-T1, FS-T2 (T414), FS-T3, FF-T1, FF-T2 y CO-T29 aparecen por su nombre |
| `npm run build` (sin `CV_API_URL` ni `SITE_URL`) | exit 0. Salen `ƒ`: `/[[...slug]]`, `/sitemap.xml`, `/robots.txt`, `/api/*`, los dos PDF y todo `/admin*`, más `ƒ Proxy`. Solo `/_not-found` e `/icon.svg` son estáticos, igual que antes |

Detalle del `npm test`:
- La primera pasada dio 1 fallo, en T379 de `components/admin/project-images-block.test.tsx`. Es una aserción `toHaveFocus()` de un componente del panel que el diff no toca (`git diff -- components/admin` vacío).
- Coincidió con la prueba de rojo que corría a la vez contra `HEAD` (siguiente sección), que cargaba la máquina.
- El archivo solo pasó 5/5, y la segunda pasada completa, sin nada en paralelo, dio 156/732 en verde. Lo trato como inestabilidad bajo carga, no como regresión. Va en «Observaciones», punto 5.

Comprobaciones extra:
- **Rojo contra el código viejo, ejecutado sin tocar el árbol.**
  - Método: `git archive HEAD` a un directorio temporal, con los dos archivos de test nuevos encima y una config de vitest sin el `globalSetup` del build.
  - FS-T1 falla con `expected [ …(2) ] to have a length of 1 but got 2`: el `p.boxKey` de cada caja.
  - FS-T3 falla con `expected undefined to be defined`: no existe `.stackLabel`.
  - FS-T2 (T414) pasa también en `HEAD`, como declara `impl.md`. Es una guarda de regresión contra un rótulo puesto fuera de `stack.length > 0`.
  - Resto del archivo: 18 en verde.
- **HTML servido** (dev server temporal en el 3107 contra la API real, ya detenido): `/perfil/`, `/en/profile/`, `/` y `/en/` tienen cada una un `featured-side`, exactamente un `p.stackLabel` con «stack» y 0 `boxKey`. `Projects` se pinta en las dos páginas (`components/home-view.tsx:108`), así que el rótulo sale en los dos modos.
- **Visual y estilos calculados.** Se usó Chrome headless por CDP con un perfil propio, porque el perfil del MCP de Chrome DevTools estaba bloqueado por otra instancia. Se midieron las cuatro páginas a 1440 y a 390:
  - **Estructura:** los hijos de `.side` son, en orden, `p.stackLabel.mono` → `ul.stack` → `img.shot`. Hay un solo elemento con texto «stack». Cada `li` tiene un único hijo (`p.boxName`, 15 px) y no queda ningún `.mono` dentro del `ul`.
  - **Rótulo:** `font-size` 12px; `color` igual al calculado de `var(--muted)` (`rgb(181,202,187)` en perfil y `rgb(72,98,85)` en servicios); `text-transform: uppercase`; `letter-spacing` 0.96px (= 0.08em × 12px); familia mono; margen 0.
  - **Separación:** del borde inferior del rótulo al superior de la lista hay exactamente **24 px**, que da el `gap` de `.side`.
  - **1440:** la rejilla tiene 3 columnas y sin scroll horizontal (`scrollWidth` 1425 = 1440 menos la barra de scroll).
  - **390:** 1 columna, `scrollWidth` 390 = `innerWidth`, ningún `li` desborda.
  - A la vista: «STACK» queda arriba a la izquierda, sobre la malla, alineado con las cajas. Es el rótulo de `Main.dc.html:342`.
- **Sondas de paridad** (`scripts/parity/spec.mjs:223-232`):
  - `featured-side` (`:230`) mide `paddingTop` 40, `borderLeftWidth` 1 y `backgroundSize` `84px 48.5px` en `[data-probe="featured-side"]`. Medidos en el navegador: 40px, 1px y `84px 48.5px` en los dos modos y anchos. **Sin cambios.**
  - Ninguna sonda entra en las cajas ni en el rótulo, y `data-probe="featured-side"` sigue en `components/project-featured.tsx:58`.
- **Referencias:**
  - `grep` de `boxKey`, `boxName`, `stackLabel` y `projects.stack` en `app/`, `components/`, `lib/`, `tests/`, `scripts/`, `docs/`, `AGENTS.md` y `CLAUDE.md`.
  - `boxKey` solo queda en las aserciones negativas de FS-T3.
  - `dict.projects.stack` se sigue usando en `components/project-featured.tsx:61`.
  - `UI.projects.stack` del panel (`components/admin/tag-list-field.tsx:42`) y la sección de skills (`stack-list`, `dict.stack.label`) no aparecen en el diff.
  - `lib/i18n/dictionaries.ts` no cambia.
- **Diseño:** `Main.dc.html:342` es `<p class="m" style="margin: 0; font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em">`. `.stackLabel` (`components/project-featured.module.css:84-89`) más la clase `mono` más el reset global de `p` (`app/globals.css:66-71`, `margin: 0`) reproducen exactamente esos valores. La columna del diseño también usa `gap: 24px` (`:341`), igual que `.side` (`components/project-featured.module.css:81`).

## Trazabilidad Tn ↔ it()
| Tn | `it()` | ¿Hace lo que dice el plan? |
|---|---|---|
| FS-T1 | `components/projects.test.tsx:44` | Sí (detalle debajo) |
| FS-T2 (T414) | `components/projects.test.tsx:167` | Sí: con portada y `stack: []`, la columna existe, tiene `img`, no contiene «stack» y no tiene `ul`. Conserva la aserción original de T414 |
| FS-T3 | `components/project-featured.module.test.ts:26` | Sí (detalle debajo). Ver «Cambios requeridos» sobre el helper que usa |

FS-T1:
- Fija la precondición `own.stack` = `['Lenguaje Uno', 'Marco Dos']`.
- Dentro de `[data-probe="featured-side"]` exige **un** elemento cuyo texto recortado es «stack».
- Exige que el `ul` le siga en el orden del documento (`DOCUMENT_POSITION_FOLLOWING`). Eso también descarta un rótulo dentro del `ul`: daría `CONTAINS|PRECEDING`.
- El `textContent` de los `li` es exactamente `own.stack`, en orden, y ninguno contiene «stack».

FS-T3:
- Busca la regla `.stackLabel` con `rules()` y exige `font-size: 12px`, `color: var(--muted)`, `text-transform: uppercase` y `letter-spacing: 0.08em`.
- Guarda contra el caso vacío: el TSX debe usar `styles.stackLabel`.
- Ni el CSS ni el TSX contienen `boxKey`.

No hay `it()` con T414 a secas ni tests extra fuera del plan.

## Trazabilidad criterios ↔ tests
| Criterio | Tests (verificados) |
|---|---|
| FS-A1: con stack, el rótulo «stack» sale una sola vez, encima de las cajas, y cada caja muestra solo su nombre en el orden de la API | FS-T1 (DOM) y FS-T3 (estilo del rótulo del diseño), más el HTML servido y la medición visual |
| FS-A2: sin stack no hay rótulo (con portada, la columna con imagen; sin portada, sin columna); no queda `boxKey`; lo demás del destacado no cambia | FS-T2 (T414), CO-T29 (`:96`, sin columna, en verde y sin cambios), FS-T3 (sin `boxKey`), FF-T1/FF-T2 y el resto de CO-T2x/T414 en verde, y la sonda `featured-side` sin cambios |

Los dos criterios tienen al menos un test, y FS-T1 y FS-T3 fallan contra el código viejo (comprobado).

## Privacidad
- El diff no añade datos ni campos: mueve una etiqueta del diccionario (`'stack'`) de cada caja a la columna.
- Los fixtures son los ficticios de siempre (`tests/fixtures/content.ts`: «Lenguaje Uno», «Marco Dos»).
- Ni teléfono, ni documento, ni fecha de nacimiento. No hay datos reales del CV en el diff ni en este informe. Las mediciones son estructurales; no se copia contenido.

## Skills consultadas
Se aplicaron como lista de comprobación sobre el diff, en línea, como en el precedente. `simplify` se usó solo como revisión: su receta aplica arreglos y el reviewer no edita código.

- **simplify**:
  - **Reutilización: hallazgo accionable.**
    - `components/project-featured.module.test.ts:4-13` define `properties(body)`, copia literal (mismo JSDoc, mismo cuerpo; solo cambia el `Object.fromEntries` final) de `properties(body)` en `components/trajectory.module.test.ts:6-13`.
    - El repo ya tiene la casa de estas utilidades: `tests/helpers/css.ts` (`readText`, `rules`, `declarations`, `tokensOf`), que importan 19 archivos de test.
    - Con este diff hay dos parsers de CSS escritos a mano y la próxima prueba de valores de CSS haría el tercero. → «Cambios requeridos», punto 1.
  - **Simplificación: sin hallazgos accionables.**
    - El fragmento `<>…</>` (`components/project-featured.tsx:60-69`) deja rótulo y lista como hermanos directos de `.side`, como en el diseño, para que el `gap` los separe sin margen. Un `div` envoltorio rompería eso.
    - La comprobación `boxes.filter((text) => text?.includes('stack'))` de FS-T1 (`components/projects.test.tsx:55`) es redundante tras `toEqual(own.stack)`, pero la pide el plan («ninguno contiene «stack»») → «Observaciones», punto 1.
  - **Eficiencia: sin hallazgos.** Se renderiza un `p` en vez de uno por tecnología. FS-T3 lee dos archivos pequeños.
  - **Altitud: sin hallazgos.** La etiqueta se quita en su origen (el componente), junto con su regla, y el rótulo nuevo vive en el mismo módulo CSS.
- **next-best-practices**: sin hallazgos.
  - `ProjectFeatured` sigue siendo un Server Component, sin directivas, hooks ni manejadores.
  - El fragmento no está en un `map` y no necesita key.
  - `div > p + ul` es HTML válido, así que no hay riesgo de hidratación.
  - Rutas, metadata y build `ƒ` no cambian.
- **strict-typing**: sin hallazgos.
  - Ni `any`, ni `unknown`, ni `@ts-*`. `properties()` devuelve `Record<string, string>` con la tupla tipada.
  - `labels[0]?.compareDocumentPosition(list) ?? 0` y `label?.body ?? ''` cubren los `undefined`.
  - Los `as HTMLElement` de FS-T1/FS-T2 (`components/projects.test.tsx:47`, `:169`) siguen la convención del archivo (`featured()`, `:14`), y FS-T2 comprueba además `not.toBeNull()`.
- **ui-ux-pro-max** (se tocó UI): sin hallazgos.
  - Siete «stack» de relleno pasan a un rótulo de columna, como en el diseño.
  - La jerarquía es rótulo → cajas → portada. Las cajas quedan más limpias: 54 px, o 78 px si el nombre ocupa dos líneas.
  - Contraste del rótulo (12 px, `--muted` sobre `--bg`): **8,85:1** en perfil y **5,99:1** en servicios, AA para texto pequeño. La malla tiene opacidad de 0,07 y 0,09 y no lo altera en la práctica.
  - Solo tokens. A 1440 hay 3 columnas y a 390 una, sin scroll horizontal.
- **testing-strategy** (la mitad del diff son tests): sin hallazgos aparte del helper duplicado.
  - FS-T1 prueba comportamiento sobre el DOM renderizado y es sensible al orden y a la posición.
  - FS-T2 es una guarda de regresión declarada como tal.
  - FS-T3 es una aserción de fuente con precedente (FF-T2). Fija los valores del diseño, cosa que FS-T1 no puede hacer en jsdom.
  - Si alguien reintrodujera una etiqueta por caja con otra clase, FS-T3 no lo vería, pero FS-T1 sí. La cobertura de FS-A1 no depende de FS-T3.
- **seo-audit**: no aplica. No se tocan metadata, JSON-LD, sitemap ni robots.

### Accesibilidad del rótulo (`p` antes del `ul`; pregunta del leader)
Es **adecuado** y no hace falta `aria-labelledby`:
- El orden de lectura ya da el contexto: «stack» y luego «lista, 7 elementos, …».
- Antes era peor: el lector repetía «stack» delante de cada tecnología.
- Dar nombre al `ul` con `aria-labelledby`:
  - haría que NVDA y JAWS dijeran «stack» dos veces en modo lectura (el `p` y el nombre de la lista);
  - en Safari/VoiceOver se perdería a menudo, porque el reset global `list-style: none` (`app/globals.css`) hace que WebKit quite la semántica de lista a estos `ul`;
  - exigiría un id único (`useId`) para un beneficio marginal.
- Un encabezado (`h4`) metería un nodo en el esquema que el diseño no pide.
- `text-transform: uppercase` es solo visual: el texto del DOM sigue siendo «stack», así que los lectores no lo deletrean como sigla.

## Checkpoints
- **C1 Calidad ejecutable**:
  - [x] Lint, typecheck y test en verde (156/732 en una pasada limpia).
  - [x] Build sin API, con las páginas, `sitemap.xml` y `robots.txt` en `ƒ`.
  - [ ] Sin código muerto: `.boxKey` se fue, pero el diff **duplica** un helper de test. Es un smell de reutilización, no código muerto; queda pendiente del «Cambio requerido» 1. Sin `console.*` ni TODO.
- **C2 Cobertura y trazabilidad**:
  - [x] FS-A1 y FS-A2 tienen sus tests, y FS-T1, FS-T2 y FS-T3 sus `it()`. FS-T1 y FS-T3 son rojos contra `HEAD`.
  - [x] Los tests prueban comportamiento real y usan fixtures ficticios.
- **C3 Privacidad y contenido**:
  - [x] Sin teléfono, documento ni fecha de nacimiento.
  - [x] Sin datos reales del CV en el diff.
- **C4 Datos y resiliencia**:
  - [x] Los datos entran solo por `lib/api` (el componente recibe props).
  - [x] Sin stack no hay rótulo ni lista (FS-T2), y sin stack ni portada no hay columna (CO-T29).
- **C5 Diseño, a11y y SEO**:
  - [x] Solo tokens. El rótulo tiene los valores de `Main.dc.html:342`, la sonda `featured-side` está OK y el aspecto es correcto a 1440 y a 390 en los dos modos.
  - [x] a11y: contraste AA, HTML semántico y lectura mejor que antes. SEO sin cambios.
- **C6 Estado del arnés**:
  - [x] `progress/current.md` describe la sesión. El slug paralelo `web-seo-presence` está en fase de analyst, sin código, por decisión explícita de Julio, y así consta en `current.md`.
  - [x] Los informes están en `progress/web-featured-stack/` (`brief.md`, `analysis.md`, `impl.md`, `review.md`).
- **C7 Cierre**: [ ] pendiente. Lo hace el `closer` tras el «cerrá web-featured-stack» de Julio; no le toca al reviewer.

## Cambios requeridos
1. **Helper de CSS duplicado.** `components/project-featured.module.test.ts:4-13` copia literalmente `properties()` de `components/trajectory.module.test.ts:6-13`.
   - **Qué hacer:**
     - Mover esa función una sola vez a `tests/helpers/css.ts`, junto a `declarations`, y exportarla. Firma recomendada: la de entradas, `properties(body: string): Array<[string, string]>`, que es la que itera TR-T18.
     - Importarla desde los dos tests: en FS-T3, `Object.fromEntries(properties(label?.body ?? ''))`.
     - Borrar las dos copias locales.
   - **Alcance:**
     - Añade dos archivos al alcance: `tests/helpers/css.ts` y `components/trajectory.module.test.ts`. En el segundo solo cambian el import y el borrado de la función local; el comportamiento no cambia.
     - Ese refactor es precisamente el arreglo: la alternativa de dejar la copia en FS-T3 es lo que se rechaza.
     - Tienen que seguir en verde FS-T3, TR-T18 y la suite completa, con 156/732.
   - **Comentario de `declarations`:** el JSDoc que acompaña a la función movida debe dejar claro el motivo («`declarations` solo guarda propiedades personalizadas»). Mejor si ese aviso queda también en el propio `declarations`, que hoy no tiene comentario.

## Observaciones fuera de alcance
1. **Comprobación redundante pedida por el plan.** `components/projects.test.tsx:55` (`boxes.filter(… includes('stack'))`) no añade nada tras `toEqual(own.stack)` (`:54`) con la precondición de `:45`. La pide el plan («ninguno contiene «stack»») y no molesta. No bloquea.
2. **`declarations()` de `tests/helpers/css.ts:32` (preexistente).** Con una propiedad estándar con guion devuelve claves truncadas (`font-size` → `-size`), y por eso los tests escribían su propio parser. El cambio requerido lo mitiga con un comentario. Corregir la regex o renombrarla (`customProperties`) sería otra tarea, porque la usan `tokensOf` y otros tests.
3. **Cierre con dos slugs en la misma copia.** El closer de este slug debe añadir solo, con rutas explícitas, los cuatro archivos del diff, los dos del cambio requerido y `progress/web-featured-stack/`. Fuera del commit: `deploy/docker-compose.yml` (de Julio), `progress/web-seo-presence/` (slug paralelo) y lo que el leader decida sobre `progress/current.md`.
4. **Entorno.** El perfil del MCP de Chrome DevTools (`~/.cache/chrome-devtools-mcp/chrome-profile`) estaba bloqueado por otra instancia de Chrome. La comprobación visual se hizo con un Chrome headless aparte (perfil temporal, CDP), ya cerrado, igual que el dev server temporal del 3107.
5. **T379 inestable bajo carga (preexistente, panel).** `components/admin/project-images-block.test.tsx` (T379, `toHaveFocus()`) falló una vez con otra ejecución de vitest en paralelo y pasó solo y en la suite completa. No es de este slug. Si vuelve a pasar en CI, conviene mirar si el foco se mueve en un efecto asíncrono que el test no espera.

---

# Ronda 2 (2026-11-24)

Fuentes:
- `analysis.md`: cambio 4, que el leader añadió tras la ronda 1.
- `impl.md`: sección «Corrección (review r1)».

Alcance del slug ampliado por el leader a seis archivos: los cuatro originales más `tests/helpers/css.ts` y `components/trajectory.module.test.ts`.

## Veredicto
**APPROVED**

## Verificación de la corrección (cambio requerido 1 de la ronda 1)
- **`tests/helpers/css.ts:38-45`** (+9 líneas): exporta una vez `properties(body: string): Array<[string, string]>`, justo después de `declarations`.
  - El cuerpo es idéntico, línea a línea, a la copia que se borró de trayectoria.
  - El JSDoc explica por qué existe: «standard properties included (`declarations` only keeps custom properties)». Eso cumple la parte obligatoria del cambio.
  - El comentario en el propio `declarations` era opcional («mejor si…»). El leader decidió no tocarlo y así se respetó: `declarations` no cambia.
- **`components/trajectory.module.test.ts`** (+1/−10):
  - Solo cambia el import (añade `properties`) y se borra la función local.
  - `colourLeftover`, `maxWidthBlocks`, TR-T18 y TR-T19 no cambian.
- **`components/project-featured.module.test.ts`**:
  - Importa `properties` del helper y la copia local ya no está.
  - FS-T3 usa `Object.fromEntries(properties(label?.body ?? ''))` con las mismas cuatro aserciones de estilo, la guarda `styles.stackLabel` y las dos negativas de `boxKey`.
  - Sigue siendo rojo contra `HEAD`: falta `.stackLabel`, así que `toBeDefined` falla.
- **Una sola definición:** `grep` de `function properties` y de `split(';')` en `app/`, `components/`, `lib/`, `tests/` y `scripts/` → solo `tests/helpers/css.ts:39`. El otro `split(';')` es `lib/admin/csrf.ts:27`, sin relación.
- **El resto del slug no cambió:**
  - `components/project-featured.tsx`, `components/project-featured.module.css` y `components/projects.test.tsx` conservan las horas de la ronda 1 (23:22–23:23, anteriores a la review r1).
  - Sus diffs siguen siendo los revisados: +7/−6, +10/−8 y +20/−2.
- **Fuera del slug, sin tocar:** `deploy/docker-compose.yml` (de Julio), `progress/current.md` (del leader) y `progress/web-seo-presence/` (slug paralelo, que se ignora).

## Verificación ejecutada (Node 22.23.1 vía nvm, sin nada más en paralelo)
| Comando | Resultado |
|---|---|
| `npm run lint` | exit 0, sin avisos |
| `npm run typecheck` | exit 0 |
| `npm test` | exit 0: **156 archivos, 732 tests, todos en verde** (mismo recuento: es un refactor de tests). T379 también en verde |
| `npx vitest run components/trajectory.module.test.ts components/project-featured.module.test.ts components/projects.test.tsx --reporter=verbose` | 3 archivos, 22 tests en verde. FS-T1, FS-T2 (T414), FS-T3, FF-T2, TR-T18 y TR-T19 aparecen por su nombre |
| `npm run build` | exit 0. `ƒ /[[...slug]]`, `ƒ /sitemap.xml` y `ƒ /robots.txt`; estáticos solo `/_not-found` e `/icon.svg`. El cambio solo toca tests y no entra en el build; se repitió por completitud |

## Skills consultadas (sobre el diff de la corrección)
- **simplify**:
  - Reutilización: hallazgo resuelto. El helper vive en `tests/helpers/css.ts`, donde ya están los demás que importan 19 archivos de test, y no queda ninguna copia local.
  - Simplificación, eficiencia y altitud: sin hallazgos. Es un movimiento puro, con el mismo cuerpo.
- **strict-typing**: sin hallazgos. El export tiene el tipo de retorno explícito (`Array<[string, string]>`) y el `map` anota la tupla. Ni `any` ni `unknown`.
- **testing-strategy**: sin hallazgos. Los tres tests que dependen del helper (TR-T18, FS-T3 y, de forma indirecta, FF-T2 en el mismo archivo) siguen en verde con la misma semántica.
- **next-best-practices** y **ui-ux-pro-max**: sin hallazgos. La ronda 2 no toca la UI ni el runtime; lo visual de la ronda 1 sigue valiendo, porque el componente y el CSS no cambiaron.
- **seo-audit**: no aplica.

## Checkpoints (actualización)
- **C1**:
  - [x] Lint, typecheck, test y build en verde.
  - [x] Sin código muerto ni duplicado: `.boxKey` se fue y `properties()` existe una sola vez.
  - [x] Sin `console.*` ni TODO.
- **C2 a C6**: sin cambios respecto a la ronda 1, todos [x].
- **C7**: [ ] pendiente. Lo hace el `closer` tras el «cerrá web-featured-stack» de Julio.

## Cambios requeridos
Ninguno.

## Observaciones fuera de alcance
1. **Cierre: archivos del commit.** Sustituye a la observación 3 de la ronda 1. El closer de este slug añade solo, con rutas explícitas:
   - `components/project-featured.tsx`
   - `components/project-featured.module.css`
   - `components/projects.test.tsx`
   - `components/project-featured.module.test.ts`
   - `tests/helpers/css.ts`
   - `components/trajectory.module.test.ts`
   - `progress/web-featured-stack/`

   Fuera del commit: `deploy/docker-compose.yml` (de Julio), `progress/web-seo-presence/` (slug paralelo) y lo que el leader decida sobre `progress/current.md`.
2. **`declarations()` (`tests/helpers/css.ts:32`), preexistente.** Sigue devolviendo claves truncadas para propiedades estándar con guion (`font-size` → `-size`). Ahora el JSDoc de `properties` avisa del motivo. Corregirlo o renombrarlo queda como posible tarea aparte, como decidió el leader.
3. Las observaciones 1, 4 y 5 de la ronda 1 siguen igual y ninguna bloquea:
   - la comprobación redundante de FS-T1 que pide el plan;
   - el entorno de Chrome DevTools;
   - T379, inestable solo bajo carga, que en esta ronda pasó.
