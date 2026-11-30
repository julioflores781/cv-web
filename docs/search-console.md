# Google Search Console — runbook de floreslab.dev

Pasos manuales para dar de alta `floreslab.dev` en Google Search Console, enviar el sitemap y vigilar cómo ve Google la web.
No hace falta tocar código: la verificación es por DNS (registro TXT en Cloudflare), sin meta de verificación ni variables de entorno.
Plan y fuentes: `progress/web-seo-presence/analysis.md` (§0.8 y §4, criterios `GS-A1`…`GS-A6`).

## 1. Alta y verificación del dominio (una vez)

1. Entra en <https://search.google.com/search-console> con tu cuenta de Google → **Añadir propiedad** → tipo **Dominio** →
   `floreslab.dev`. Una propiedad de dominio cubre `http` y `https` y todos los subdominios (`www`, `cv-api`, `padelhub`…).
2. Search Console muestra un valor `google-site-verification=…`. Si te ofrece verificar directamente con Cloudflare, puedes usarlo
   (autoriza y crea el registro por ti). Si no, cópialo y sigue con el paso 3.
3. Cloudflare → `floreslab.dev` → **DNS** → **Records** → **Add record**:
   - Tipo **TXT** · Nombre **`@`** · Contenido: el valor copiado · TTL **Auto**.
4. Vuelve a Search Console y pulsa **Verificar**. Si falla, espera: la propagación va de minutos a dos o tres días. Para comprobar que el
   registro ya se ve:
   ```bash
   dig +short TXT floreslab.dev
   ```
5. **No borres nunca el registro TXT.** Google lo vuelve a comprobar de vez en cuando; si desaparece, avisa y retira el acceso tras un
   periodo de gracia.
6. El valor del token no se guarda en ningún repositorio.

## 2. Enviar el sitemap

Search Console → **Sitemaps** → añade la URL completa (en una propiedad de dominio va entera):

```
https://floreslab.dev/sitemap.xml
```

Lo esperado: estado **Correcto** y **4 URL descubiertas** (`/`, `/perfil/`, `/en/`, `/en/profile/`). `robots.txt` ya anuncia el sitemap.

## 3. Inspeccionar las cuatro páginas

**Inspección de URL** → pega cada una: `https://floreslab.dev/`, `/perfil/`, `/en/` y `/en/profile/` → **Probar URL publicada** →
**Solicitar indexación**. Comprueba:

- La **canónica elegida por Google** coincide con la declarada (la misma URL, con la barra final).
- `https://floreslab.dev/servicios/` y `/en/services/` aparecen como **Página con redirección**: es lo esperado (redirigen 308 a `/` y
  `/en/`).

## 4. Qué mirar después (días o semanas)

- **Páginas (indexación):** las 4 indexadas; las dos URL antiguas de servicios, como redirección; `/admin/` bloqueada por `robots.txt`
  o excluida por `noindex`. Cualquier otro estado (por ejemplo «Rastreada: actualmente sin indexar» o «Duplicada»), al leader.
- **Rendimiento:** qué búsquedas te muestran, clics, impresiones y posición media, por página.
- **Experiencia:** Core Web Vitals y HTTPS.
- **Acciones manuales** y **Problemas de seguridad:** deben estar vacíos.
- **Subdominios:** la propiedad incluye también `cv-api.floreslab.dev` y `padelhub.floreslab.dev`. Filtra por página. Si apareciera
  indexado algo de la API (por ejemplo `cv-api.floreslab.dev/openapi.json`), se resuelve en el repo `cv`, no aquí.
- **hreflang:** Search Console ya no tiene informe de segmentación internacional; se comprueba con la inspección de URL de cada idioma.

## 5. Después de publicar la imagen para compartir (`web-share-image`)

- **LinkedIn Post Inspector** (<https://www.linkedin.com/post-inspector/>) y **Facebook Sharing Debugger**
  (<https://developers.facebook.com/tools/debug/>) sobre `https://floreslab.dev/` y `https://floreslab.dev/perfil/`. Fuerzan a la red a
  volver a leer la página; sin esto, un enlace ya compartido puede seguir días sin imagen.
- Pega el enlace en un chat tuyo de WhatsApp y en Slack, y mira la tarjeta.
- Caché de Cloudflare: toma la URL de `og:image` de la página y pídela dos veces:
  ```bash
  url=$(curl -s https://floreslab.dev/ | grep -o 'https://floreslab.dev/og/[^"]*' | head -1)
  curl -sI "$url" | grep -i -E 'cf-cache-status|cache-control'
  curl -sI "$url" | grep -i -E 'cf-cache-status|cache-control'
  ```
  La segunda debe dar `cf-cache-status: HIT` y `cache-control: public, max-age=31536000, immutable`.
- Anota cuánto tarda la primera petición en el NAS (`curl -s -o /dev/null -w '%{time_total}\n' "$url"` tras un despliegue): no está
  medido y sirve para decidir si hace falta más.

## 6. Después de publicar los datos estructurados de servicios (`web-services-jsonld`)

- **Schema Markup Validator** (<https://validator.schema.org/>) sobre `https://floreslab.dev/`, `/en/` y `/perfil/`: debe ver un `Person`
  y, en Servicios, un `Service` por servicio, sin errores.
- El **Rich Results Test** de Google dirá que la página no tiene elementos aptos para resultados enriquecidos: es lo esperado (Google no
  tiene resultado enriquecido para `Service` ni para `Person`). El valor está en que Google, y los buscadores con IA, entiendan quién eres
  y qué ofreces.
