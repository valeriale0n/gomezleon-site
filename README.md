# gomezleon.com

Sitio web de **Gomez Leon Design & Build**: un sitio estático (HTML, CSS y una pequeña capa de JS) generado con un script de Node sin dependencias y publicado en Hostinger.

Hospitality es la prioridad del sitio. Lo residencial tiene su propia ruta, clara y secundaria. Se conservan las rutas públicas de la versión anterior en WordPress.

## Rutas públicas

| Ruta | Página | Fuente |
| --- | --- | --- |
| `/` | Home | `src/pages/home.html` |
| `/hospitality/` | Hospitality | `src/pages/hospitality.html` |
| `/portfolio/` | Portfolio (con filtros) | `src/pages/portfolio.html` + `content/projects.json` |
| `/portfolio/<proyecto>/` | Ficha de cada proyecto *(nueva)* | `content/projects.json` |
| `/services/` | Services | `src/pages/services.html` |
| `/about/` | About | `src/pages/about.html` |
| `/insights/` | Insights | `src/pages/insights.html` |
| `/insights/<artículo>/` | Cada artículo *(nueva)* | `content/insights/*.html` |
| `/contact/` | Contact + formulario | `src/pages/contact.html` + `public/contact.php` |

Las redirecciones 301 (`/about-2/`, `/services-2/`, `/contact-2/`, `/home-2/`, URLs antiguas de imágenes en `wp-content/uploads/...`) viven en `public/htaccess.template`.

## Uso rápido

Necesitas Node 18 o superior. No hay `npm install`: el proyecto no tiene dependencias.

```bash
npm run preview         # genera la vista previa con borradores y la sirve en http://localhost:4173
npm run build           # genera dist/ para el dominio público (indexable)
npm run build:staging   # genera dist/ para el sitio de prueba (noindex)
npm run check           # control de calidad: enlaces, imágenes, alt, títulos, borradores
npm run zip             # genera gomezleon-hostinger.zip listo para subir a Hostinger
```

## Estructura

```
content/            Datos editables: site.json, projects.json, images.json, insights/*.html
src/pages/          Una página por archivo (cabecera JSON con ruta, título y descripción SEO)
src/assets/         CSS, JS, fuentes (Playfair Display, OFL), imágenes optimizadas y marca
public/             Archivos de servidor: contact.php y htaccess.template
scripts/            build.mjs, check.mjs, serve.mjs, smoke.mjs, optimize_images.py
docs/               Manual de operación, guía de contenido, despliegue y decisiones pendientes
.github/workflows/  CI (vista previa por PR) y despliegue automático a Hostinger
```

## Documentación

- [docs/RUNBOOK.md](docs/RUNBOOK.md): cómo editar, revisar, publicar y revertir cambios.
- [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md): cómo añadir proyectos, artículos e imágenes, y cómo funcionan los borradores.
- [docs/DEPLOY-HOSTINGER.md](docs/DEPLOY-HOSTINGER.md): configuración del despliegue, sitio de prueba y cambio de dominio (pendiente de aprobación).
- [docs/PENDING-DECISIONS.md](docs/PENDING-DECISIONS.md): datos, roles y alcance que Valeria debe confirmar antes de publicar.
- [CHANGELOG.md](CHANGELOG.md): registro de cambios.

## Reglas del proyecto

1. Todo cambio se prepara en una rama y entra a `main` mediante un pull request aprobado.
2. El contenido nuevo se crea con `"status": "draft"`. Solo aparece en la vista previa hasta que Valeria lo aprueba.
3. Una fusión a `main` despliega automáticamente al **sitio de prueba**. El **dominio público** queda desactivado hasta que Valeria lo apruebe (ver `docs/DEPLOY-HOSTINGER.md`).
4. Cualquier discrepancia sobre datos, roles, créditos o alcance se eleva a Valeria antes de publicarse.
5. La voz y el sistema visual siguen el GL Identity System (Brand Bible v1.0.0).
