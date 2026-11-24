# web-featured-stack (2026-11-24)

Decisión de Julio («si quita «stack» repetida del proyecto destacado»): en la columna derecha del proyecto destacado
(`components/project-featured.tsx`), cada caja de tecnología lleva encima la misma etiqueta «stack» (seis cajas, seis «stack»). En el
diseño v2 (`design/artifact-v2/project/Main.dc.html:341-360`) la columna tiene **un solo** rótulo arriba («Plano del sistema», mono 12 px,
mayúsculas, `letter-spacing: 0.08em`) y cada caja una etiqueta con sentido («entrada», «núcleo», «salida»); la API solo da los nombres
(`stack: string[]`), así que la etiqueta por caja quedó como relleno repetido.

**Qué se hace:** la etiqueta sale de cada caja y queda **una vez**, como rótulo de la lista, con el estilo del rótulo del diseño. Cada caja
muestra solo el nombre de la tecnología. Sin stack (solo portada), no hay rótulo.

**Descartado:** etiquetas reales por caja (cambiaría el contrato de la API, el panel y el contenido), igual que en `web-featured-facts`.

**Fuera de alcance:** las tarjetas del resto de proyectos (`project-card.tsx`, que ya muestran el stack en una línea), la sección de
skills (`stack-list.tsx`), la API, el contenido y el PDF.

Tarea trivial: sin analyst (tabla de escalado de `leader.md`). El plan corto está en `analysis.md`; implementer + reviewer siempre.
