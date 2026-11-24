# Impl — web-featured-stack (ronda 1, 2026-11-24)

Tarea trivial; plan en `progress/web-featured-stack/analysis.md`, decidido por Julio («si quita «stack» repetida del proyecto destacado»).
Prefijo `FS`. Sin operaciones git de escritura. `deploy/docker-compose.yml` (cambio de Julio) y `progress/current.md` (del leader) ya estaban
modificados antes de empezar y no se tocaron; por eso tampoco se anotó «Tarea en curso» en `current.md` (restricción explícita del leader).

## Resultado
`done`. FS-T1, FS-T2 (T414) y FS-T3 pasan. Lint, typecheck, test y build en verde con Node 22 (v22.23.1). Sin tests extra fuera del plan.
Sin desviaciones del plan.

## Re-chequeo previo de dependencias (antes de tocar código)
Se repitió la búsqueda del plan y se amplió, buscando tests o scripts que dependieran de la etiqueta por caja o del marcado de las cajas:
- `boxKey`, `boxName`, `stackLabel`, `featured-side`, `projects.stack`: solo en el componente, su CSS, CO-T29/T414 y la sonda de paridad
  `featured-side` (`scripts/parity/spec.mjs:230`, mide padding, borde y `background-size` de la columna; no entra en las cajas).
- Textos `'stack'`, `>stack<`, `Lenguaje Uno`, `Marco Dos` en tests: `components/home-view.test.tsx:74/80` (BA-A9) solo exige que el Perfil
  contenga «Lenguaje Uno» y Servicios no: sigue igual. `lib/pdf/cv-document.test.tsx:79` es el PDF (no usa el componente). `stack-list.test.tsx`
  es la sección de skills (`label="stack"` propio). `tests/runtime/pages.test.ts:343` crea un proyecto con `stack: ['TypeScript']` y solo mira
  `#projects img`.
- Tests que aplican reglas a todo `.module.css`: `app/globals.test.ts` (BA-T10 sin hex/rgb fuera de tokens, sin `prefers-reduced-motion`,
  BA-T17 anchos fijos), `components/contact-form.module.test.ts:21` (CO-T73, lista `project-featured` solo para exigir que no tenga
  `prefers-reduced-motion`) y `components/ui/ui.test.tsx` (BA-T38, dueño del marco). `.stackLabel` (12px, `var(--muted)`, uppercase,
  0.08em) cumple todas.
- Sin snapshots (`*.snap` / `__snapshots__`) en el repo.

Conclusión: la afirmación del plan se sostiene; ningún test ni archivo fuera del alcance depende de la etiqueta por caja ni del marcado de las cajas.

## Archivos tocados
- `components/project-featured.tsx`: dentro de `project.stack.length > 0`, un fragmento con `<p className={`${styles.stackLabel} mono`}>`
  (`dict.projects.stack`) antes del `ul.stack`. Se borra el `<p>` de la etiqueta de cada `li.box`, que conserva solo
  `<p className={styles.boxName}>{item}</p>`. Keys, `data-probe`, la portada y `hasSide` no cambian; el JSDoc sigue siendo correcto.
- `components/project-featured.module.css`: nueva regla `.stackLabel` (`font-size: 12px; color: var(--muted); text-transform: uppercase;
  letter-spacing: 0.08em`, valores de `Main.dc.html:342`), justo antes de `.stack`. Se borra `.boxKey`. Sin margen: el `gap: 24px` de `.side`
  separa rótulo y lista, y el reset global de `p` ya pone `margin: 0`.
- `components/projects.test.tsx`: FS-T1 nuevo (tras FF-T1); T414 «cover but no stack» pasa a FS-T2 (T414) con las aserciones nuevas.
- `components/project-featured.module.test.ts`: FS-T3 nuevo, con un helper local `properties()` (mismo patrón que
  `components/trajectory.module.test.ts`, porque `declarations` del helper solo guarda propiedades personalizadas).
- `lib/i18n/dictionaries.ts`: sin cambios (`projects.stack` sigue en uso).

`git diff --stat` de los cuatro: 64 inserciones, 16 borrados.

## Mapa Tn → `it()`

| Tn | `it()` en archivo |
|---|---|
| FS-T1 | `components/projects.test.tsx` · «FS-T1: the featured side column shows the «stack» label once, before the list, and each box holds only its technology name in API order» |
| FS-T2 (T414) | `components/projects.test.tsx` · «FS-T2 (T414): a featured project with a cover but no stack still gets its side column with the image, and no «stack» label nor list» |
| FS-T3 | `components/project-featured.module.test.ts` · «FS-T3: neither file names boxKey (the per-box «stack» label is gone with its rule) and .stackLabel is the design column label: 12px, muted, uppercase, 0.08em» |

Detalle:
- **FS-T1** fija que el fixture `own` tiene `stack: ['Lenguaje Uno', 'Marco Dos']`; dentro de `[data-probe="featured-side"]` exige
  exactamente un elemento cuyo `textContent` recortado es «stack», que el `ul` le siga en el orden del documento
  (`compareDocumentPosition` & `DOCUMENT_POSITION_FOLLOWING`, que también excluye que el rótulo esté dentro del `ul`), que el `textContent`
  de los `li` sea exactamente `own.stack` en orden y que ninguno contenga «stack».
- **FS-T2 (T414)** con portada y `stack: []`: la columna existe, tiene `img`, no contiene el texto «stack» y no tiene `ul`. Conserva la
  aserción original de T414 (columna con la imagen).
- **FS-T3** lee los dos archivos con `readText`; exige que `.stackLabel` exista y declare `font-size: 12px`, `color: var(--muted)`,
  `text-transform: uppercase` y `letter-spacing: 0.08em`; que el TSX use `styles.stackLabel` (para no pasar en vacío); y que ninguno
  contenga `boxKey`.

**Rojo comprobado:** con los tests escritos y el componente y el CSS aún sin cambiar, FS-T1 falla (`expected [ …(2) ] to have a length of 1
but got 2`: el `p.boxKey` de cada caja) y FS-T3 falla (`expected undefined to be defined`: no hay `.stackLabel`). FS-T2 ya pasaba (sin stack
no se pintaba la etiqueta): es una guarda de regresión contra un rótulo puesto fuera de la condición `stack.length > 0`. Con el cambio, los
tres pasan.

## Mapa criterio → tests

| Criterio | Tests |
|---|---|
| FS-A1: con stack, el rótulo «stack» aparece una sola vez, encima de las cajas, y cada caja muestra solo su nombre, en el orden de la API | FS-T1, FS-T3 (estilo del rótulo del diseño) |
| FS-A2: sin stack no hay rótulo (con portada, columna con imagen; sin portada, sin columna); no queda `boxKey`; lo demás no cambia | FS-T2 (T414), CO-T29 (sin columna, sin cambios), FS-T3 (sin `boxKey`) |

## Verificación (Node v22.23.1, `source ~/.nvm/nvm.sh && nvm use 22`)
- `npm run lint`: verde (exit 0, sin avisos).
- `npm run typecheck`: verde (exit 0).
- `npm test`: **antes 156 archivos / 730 tests; después 156 archivos / 732 tests**, todos en verde. +2 tests: FS-T1 y FS-T3 nuevos; FS-T2
  reescribe T414 en su sitio (no suma). Sin archivos nuevos.
- `npm run build`: verde (exit 0). `/[[...slug]]`, `/sitemap.xml`, `/robots.txt`, `/api/*`, los PDF y todo `/admin*` salen `ƒ`; estáticos
  solo `/_not-found` y `/icon.svg`, igual que antes.
- `grep` de `boxKey` en todo el repo (sin `node_modules`, `.next` ni `progress`): solo aparece en el propio FS-T3.

## Corrección (review r1)
`review.md` ronda 1: **CHANGES_REQUESTED** con un cambio requerido, que el leader añadió al plan como cambio 4 de `analysis.md`: el
`properties()` local de FS-T3 era copia literal del de `components/trajectory.module.test.ts:6-13`.

Qué se hizo (alcance ampliado por el leader a `tests/helpers/css.ts` y `components/trajectory.module.test.ts`):
- `tests/helpers/css.ts`: se exporta una vez `properties(body: string): Array<[string, string]>`, justo después de `declarations`, con el mismo
  cuerpo que la copia de trayectoria y un JSDoc que explica por qué existe («standard properties included (`declarations` only keeps custom
  properties)»). `declarations()` **no se toca** (instrucción del leader: arreglarlo es otra tarea). Por eso no se aplicó la sugerencia
  opcional del reviewer de comentar también `declarations`.
- `components/trajectory.module.test.ts`: solo cambia el import (añade `properties`) y se borra la función local. TR-T18 y TR-T19 no cambian.
- `components/project-featured.module.test.ts`: importa `properties` del helper y se borra la copia local; FS-T3 usa
  `Object.fromEntries(properties(label?.body ?? ''))` con las mismas aserciones.
- `grep` de `function properties` en `tests/`, `components/`, `app/` y `lib/`: una sola definición, en `tests/helpers/css.ts:39`.

Verificación (Node v22.23.1):
- `npm run lint`: verde (exit 0).
- `npm run typecheck`: verde (exit 0).
- `npx vitest run components/trajectory.module.test.ts components/project-featured.module.test.ts`: 2 archivos / 4 tests en verde (FF-T2,
  FS-T3, TR-T18, TR-T19).
- `npm test`: **156 archivos / 732 tests**, todos en verde (sin cambio de recuento: es un refactor de tests).
- `npm run build`: no se repitió. El cambio solo toca tests y su helper, que no entran en el build; el build de la ronda 1 sigue valiendo.

No se tocaron `deploy/docker-compose.yml`, `progress/current.md`, `progress/history.md` ni `progress/web-seo-presence/`.
