# Changelog

## 2026-11-23 — v1.0.0 (Review: pendiente de aprobación)

Rediseño completo de gomezleon.com a partir de la exportación de WordPress del 23 nov 2026 y del GL Identity System v1.0.0.

- Sitio estático sin dependencias, en lugar de WordPress, Astra y Spectra.
- Hospitality como prioridad: hero, caso Courtyard by Marriott Aruba, recorrido del huésped y criterios de preparación de un proyecto.
- Ruta residencial explícita en Home, Services (`#residential`) y Portfolio (filtro).
- Se conservan las 7 rutas públicas, títulos SEO, meta descripciones y canonicals. Se añaden las redirecciones del plugin Redirection y las de URLs antiguas de imágenes.
- Nuevas fichas de proyecto (`/portfolio/<slug>/`) y artículos separados (`/insights/<slug>/`).
- Créditos (rol y cliente) visibles en cada proyecto.
- Collins Apartment y Rosemurgy Residence añadidos como **borradores**.
- Formulario PHP para Hostinger con antispam y copia privada.
- Marcado schema.org (ProfessionalService, CreativeWork, Article), sitemap, robots y `noindex` automático en staging.
- Imágenes convertidas a WebP responsivo (de 270 MB de uploads a unos 4 MB). Playfair Display alojada en el propio sitio.
- CI con vista previa por PR y despliegue automático a staging. Producción bloqueada hasta la aprobación.
