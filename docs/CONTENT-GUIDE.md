# Guía de contenido

## Borradores

Proyectos, artículos y páginas (`src/pages/*.html`, en la cabecera JSON) tienen un campo `status`:

- `"draft"`: aparece en la vista previa (`npm run preview` y artefacto de PR) con la etiqueta **Draft** y un aviso amarillo. No aparece en el sitio de prueba ni en el dominio público, y queda fuera del sitemap.
- `"published"`: aparece en todas las versiones.

Usa `"draftNote"` para explicar qué falta confirmar. Ese texto se muestra en el aviso.

## Añadir un proyecto

1. Prepara las imágenes (ver abajo).
2. Añade un objeto a `content/projects.json`, en el orden en que debe mostrarse:

```json
{
  "slug": "nombre-del-proyecto",
  "status": "draft",
  "sector": "hospitality",
  "title": "Nombre del proyecto",
  "location": "Ciudad, Estado",
  "type": "Boutique hotel",
  "summary": "Una o dos frases: qué es y qué se logró.",
  "role": "Rol exacto aprobado",
  "client": "Cliente exacto aprobado",
  "scope": "Alcance en pocas palabras",
  "cover": "slug-de-imagen",
  "body": ["Párrafo 1", "Párrafo 2"],
  "highlights": ["Punto 1", "Punto 2"],
  "gallery": [{ "image": "slug-de-imagen", "caption": "Pie de foto" }],
  "draftNote": "Qué falta confirmar"
}
```

`sector` puede ser `hospitality`, `residential` o `commercial`. Los filtros del portfolio se crean solos. Con `"span": 2` en una imagen de galería, esa imagen ocupa el ancho completo (útil para láminas horizontales). Con `"coverPosition": "0% 50%"` ajustas el encuadre de la portada.

**Créditos:** copia el rol y el cliente exactamente como Valeria los aprobó. Nunca los infieras.

## Añadir un artículo de Insights

Crea `content/insights/<slug>.html` con una cabecera JSON y el cuerpo en HTML:

```html
<!--
{
  "slug": "mi-articulo",
  "status": "draft",
  "title": "Título del artículo",
  "seoTitle": "Título SEO | Gomez Leon",
  "category": "Hospitality · Educational",
  "date": "2026-12-01",
  "dateLabel": "December 2026",
  "image": "slug-de-imagen",
  "excerpt": "Resumen de una o dos frases.",
  "description": "Meta descripción (50–160 caracteres)."
}
-->
<p>Texto…</p>
<h2>Subtítulo</h2>
{{img slug-de-imagen sizes="(min-width: 860px) 860px, 100vw"}}
```

El artículo aparece en `/insights/` y en Home, ordenado por fecha.

## Imágenes

1. Añade la entrada en `content/images.json`: `source` (ruta original), `widths` (p. ej. `[540, 1080]` o `[800, 1600]`) y `alt` (descripción concreta del espacio, sin palabras de relleno).
2. Ejecuta `python3 scripts/optimize_images.py <carpeta-de-originales>` (requiere Pillow). Se generan WebP en `src/assets/img/` y se actualiza `content/image-sizes.json`.
3. En una página, usa `{{img slug sizes="..."}}`. Añade `eager` solo en la imagen principal de la parte superior.

Criterios de marca: la arquitectura antes que la decoración, luz cálida y neutra, materiales legibles, sin HDR ni gran angular extremo. Si una imagen se ve genérica, no se usa.

## Componentes disponibles en las páginas

| Token | Resultado |
| --- | --- |
| `{{img slug sizes="..." eager}}` | Imagen responsiva con alt del manifiesto |
| `{{projects}}` | Rejilla de proyectos. Opciones: `filter="hospitality"`, `exclude="slug"`, `limit="3"`, `cols="3"`, `compact`, `filters` |
| `{{insights limit="2"}}` | Tarjetas de artículos |
| `{{contact-form}}` | Formulario de contacto |
| `{{site.email}}`, `{{site.phone}}`, `{{site.location}}` | Datos de `content/site.json` |

Los enlaces internos se escriben con ruta absoluta (`/portfolio/`). El generador los convierte en relativos para que funcionen en cualquier carpeta o subdominio.

## Voz (GL Voice System)

Enseña antes de vender. Usa párrafos cortos y claridad antes que ingenio. Palabras preferidas: *intentional, timeless, materiality, proportion, craftsmanship, experience, hospitality*. Evita: *stunning, breathtaking, dream home, elevate your space, world-class, next level, luxury lifestyle*. CTA calmados: *Begin your project*, *Tell us about your space*, *Start the conversation*.
