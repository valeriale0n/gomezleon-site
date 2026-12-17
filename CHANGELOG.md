# Changelog

## 2026-12-17 — v1.3.0 (Review: Courtyard by Marriott Aruba, fotografía nueva)

- Ficha de Courtyard by Marriott Aruba con fotografía profesional nueva (carpeta de Drive de Valeria): llegada, lobby y The Market, front desk, lounge cubierto, zona de estar del lobby, kids club interior y jardín, y habitación king. Galería de 9 imágenes, con la pareja antes/después.
- Se retiran de la ficha y de las páginas las láminas con texto incrustado y marca Gomez Leon (`courtyard-entrance`, `courtyard-guest-room`, `courtyard-highlights`). Sus archivos se conservan para las redirecciones de URLs antiguas de WordPress.
- Recortes verticales 4:5 nuevos: front desk en Home, kids club en Hospitality y habitación king en Services.
- Portada del proyecto: lobby (`coverPosition` 78% 50%). También es la imagen para redes (Open Graph).
- `scripts/optimize_images.py` admite `--only slug-a,slug-b` para generar solo imágenes nuevas sin tener todos los originales.
- Pendiente de Valeria: crédito de fotografía, imagen "antes" (aún con texto incrustado) y alcance de habitaciones y llegada.

## 2026-11-30 — v1.2.0 Publicación en gomezleon.com

- Valeria aprobó publicar en el dominio público. Interruptor en `deploy.json`.
- Respaldo automático de `public_html` antes de cada publicación en producción (artefacto de 90 días).
- Reintento automático si la conexión FTP se corta (staging y producción).
- La verificación posterior incluye `/studio-support/`.

## 2026-11-30 — CI

- El despliegue a staging se omite sin marcar error mientras falte la variable `STAGING_URL` en GitHub.
- `actions/checkout` y `actions/setup-node` pasan a v5 (Node 24).

## 2026-11-30 — v1.1.4 (Studio Support aprobada)

- Valeria aprobó **Studio Support & Design Partnerships**: la página pasa a `published`. Aparece en el footer, en Services y en el sitemap. URL: `https://gomezleon.com/studio-support/`.
- Se retira la franja "Preview — not the public site" de la vista previa y de staging, a petición de Valeria. Staging sigue con `noindex` (meta robots, cabecera X-Robots-Tag y robots.txt).
- Crédito de los detalles de carpintería: Allegra Bistro; jardinera del lobby de Courtyard by Marriott Aruba. Ambos como experiencia previa de Valeria.

## 2026-11-30 — v1.1.0 (Review: Studio Support en borrador)

Nueva sección **Studio Support & Design Partnerships** (`/studio-support/`), en borrador hasta la aprobación de Valeria. Origen: Master Brief de diciembre 2026, textos de Linda (Editorial Package v01, aprobado por el Creative Director) y mini portafolio B2B v03.

- Página con hero, 5 servicios (S01–S05) con imagen real, capacidad técnica, modelos de colaboración, white-label, perfil de Valeria, "How it starts" y formulario.
- Formulario B2B: empresa, tipo de empresa, servicios S01–S05, tiempos y detalles. Llega a info@gomezleon.com con el asunto `[Studio Support]` y se guarda en `forms-data/studio-support.csv`. El formulario general no cambia.
- PDF del portafolio optimizado para descarga (de 11.6 MB a 1.8 MB).
- Las páginas admiten `"status": "draft"`: solo se generan en la vista previa, con aviso y `noindex`, y quedan fuera del sitemap.
- El enlace del footer y el bloque de Services hacia Studio Support aparecen solo cuando la página está publicada.
- Créditos en los pies de imagen desde `content/images.json` (`credit`).

Decisiones de Valeria del 30 nov:
- Courtyard by Marriott Aruba se presenta como experiencia previa de Valeria como Senior Project Architect, antes de fundar el estudio (Home, Hospitality, Insights y ficha del proyecto). Reemplaza la decisión 4 del 23 nov.
- About: Cornell Hotel Planning & Design Certificate.

## 2026-11-23 — v1.0.1 (Review)

Decisiones de Valeria aplicadas (ver docs/PENDING-DECISIONS.md):
- Courtyard y Allegra se presentan como experiencia del estudio. Rol y cliente se mantienen visibles.
- Collins Apartment y Rosemurgy Residence publicados con el crédito "With Robert Rionda Interiors". La fila de rol se oculta cuando no hay dato.
- Harrison House: cliente "Private client".
- About: retirada la mención a proyectos comerciales.
- Confirmados: 8+ años, Valeria Leon, info@gomezleon.com, campo "Property location".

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
