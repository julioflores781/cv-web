# Analysis — web-featured-stack (2026-11-24, leader; tarea trivial)

Plan decidido por Julio («si quita «stack» repetida del proyecto destacado»). Prefijo `FS` (libre: en los tests hay BA, CO, FF, HS, HX,
PD, SC y TR).

## Lo verificado
- La etiqueta sale de `components/project-featured.tsx:63`: `<p className={`${styles.boxKey} mono`}>{dict.projects.stack}</p>`, dentro de
  cada `li.box` de `ul.stack`, que solo se pinta con `project.stack.length > 0`.
- `.boxKey` solo se declara en `components/project-featured.module.css` y solo se usa ahí.
- `dict.projects.stack` (`'stack'` en ES y EN, `lib/i18n/dictionaries.ts:178` y `:327`) solo lo usa esa línea. No confundir con
  `UI.projects.stack` del panel (`components/admin/tag-list-field.tsx:42`) ni con `dict.stack.label` (sección de skills): no se tocan.
- **Ningún test** mira hoy la etiqueta ni las cajas: búsqueda de `stack`, `boxKey`, `boxName` y `featured-side` en `components/`, `lib/`,
  `app/`, `tests/` y `scripts/`. Solo CO-T29 (`components/projects.test.tsx:82`, sin stack → sin columna) y T414 (`:153`, portada sin
  stack → columna con imagen) tocan la columna, y no cambian.
- La sonda de paridad `featured-side` (`scripts/parity/spec.mjs:230`) mide padding, borde y fondo de la columna: no le afecta.
- Fixtures: el proyecto propio público de `tests/fixtures/content.ts:109` tiene `stack: ['Lenguaje Uno', 'Marco Dos']`.

## Cambios
1. `components/project-featured.tsx`: dentro de la condición `project.stack.length > 0`, un `<p className={`${styles.stackLabel} mono`}>`
   con `dict.projects.stack` **antes** del `ul.stack` (un fragmento envuelve ambos). Se borra el `<p>` de la etiqueta de cada `li.box`, que
   conserva solo `<p className={styles.boxName}>{item}</p>`. Keys, `data-probe`, la portada y `hasSide` no cambian. El JSDoc del
   componente sigue siendo correcto.
2. `components/project-featured.module.css`: se borra `.boxKey` y se añade `.stackLabel` con los valores del rótulo del diseño
   (`Main.dc.html:342`): `font-size: 12px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.08em`. El `gap: 24px` de
   `.side` ya separa el rótulo de la lista (no hace falta margen). El resto de reglas no cambia.
3. `lib/i18n/dictionaries.ts`: **no cambia** (`projects.stack` sigue en uso).
4. *(Añadido por el leader tras la ronda 1 del reviewer.)* `tests/helpers/css.ts`: se exporta una vez `properties(body): Array<[string, string]>`
   (hoy copiada palabra por palabra en `components/trajectory.module.test.ts:6-13` y en `components/project-featured.module.test.ts`).
   Ambos tests la importan y se borran las dos copias locales. `components/trajectory.module.test.ts` solo cambia el import; TR-T18 y
   FS-T3 siguen igual.

## Criterios
- **FS-A1:** con stack, la columna derecha del destacado muestra el rótulo «stack» **una sola vez**, encima de las cajas, y cada caja
  muestra solo el nombre de su tecnología, en el orden de la API.
- **FS-A2:** sin stack no hay rótulo (con portada, la columna sigue con la imagen; sin portada, no hay columna). No queda CSS muerto
  (`boxKey`) y lo demás del destacado no cambia.

## Tests
- **FS-T1**: **dado** el destacado público con stack `['Lenguaje Uno', 'Marco Dos']` **entonces**, dentro de `[data-probe="featured-side"]`:
  - hay exactamente un elemento con el texto «stack» y va antes del `ul` en el orden del documento;
  - los `li` del `ul` tienen como `textContent` exactamente los nombres del stack, en orden (ninguno contiene «stack»).

  En `components/projects.test.tsx`. *(FS-A1)*
- **FS-T2**: **dado** un destacado con portada y `stack: []` **entonces** la columna existe con su `img` y no contiene el texto «stack» ni
  un `ul`. Puede ser una aserción más en T414 (que pasa a **FS-T2 (T414)**) o un `it()` propio. *(FS-A2)*
- **FS-T3**: **dado** `components/project-featured.module.css` y `components/project-featured.tsx` **entonces** ninguno nombra `boxKey`, y
  `.stackLabel` declara `font-size: 12px`, `color: var(--muted)`, `text-transform: uppercase` y `letter-spacing: 0.08em`. En
  `components/project-featured.module.test.ts` (ya existe, FF-T2). *(FS-A1, FS-A2)*

## Verificación
`npm run lint`, `npm run typecheck`, `npm test` y `npm run build`, con Node 22 (`source ~/.nvm/nvm.sh && nvm use 22`).

## Copia de trabajo
Rama `feature/nas-autodeploy` = `develop` (`8e20fe6`). Sin commitear y fuera de este slug: `deploy/docker-compose.yml` (de Julio, no
tocar) y `progress/current.md` (del leader).
