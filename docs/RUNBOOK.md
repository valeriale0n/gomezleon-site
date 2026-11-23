# Runbook: editar, revisar, publicar y revertir

Este es el flujo estándar para cualquier cambio en gomezleon.com.

## 1. Recibir la solicitud

Anota qué se pide, qué páginas afecta y si incluye datos nuevos (nombres, cifras, roles, clientes). Si un dato no está confirmado, regístralo en `docs/PENDING-DECISIONS.md` y no lo publiques.

## 2. Preparar el cambio en una rama

```bash
git checkout main && git pull
git checkout -b cambio/<descripcion-corta>     # ej. cambio/proyecto-hudson-fotos
```

Qué archivo editar:

| Quiero cambiar… | Archivo |
| --- | --- |
| Textos de una página | `src/pages/<pagina>.html` |
| Título o descripción SEO de una página | Cabecera JSON al inicio de `src/pages/<pagina>.html` |
| Un proyecto del portfolio | `content/projects.json` |
| Un artículo de Insights | `content/insights/<slug>.html` |
| Teléfono, email, redes, menú | `content/site.json` |
| Colores, tipografía, espaciado | Variables `:root` en `src/assets/css/site.css` |
| Redirecciones o cabeceras del servidor | `public/htaccess.template` |
| Destinatario del formulario | Constantes de `public/contact.php` (o `forms-data/config.php` en el servidor) |

El contenido nuevo lleva `"status": "draft"` hasta que Valeria lo aprueba.

## 3. Generar la vista previa y verificar

```bash
npm run preview        # http://localhost:4173, con borradores marcados
npm run build && npm run check
```

Lista de revisión (GL Standards, nivel L1):

- [ ] Se ve bien en escritorio y en móvil (390 px de ancho).
- [ ] Todas las imágenes tienen texto alternativo útil.
- [ ] La voz es calmada y precisa: sin "stunning", "dream home", "elevate" ni promesas sin respaldo.
- [ ] Roles, clientes y cifras coinciden con lo aprobado.
- [ ] `npm run check` termina sin errores.

## 4. Abrir el pull request

Sube la rama y abre un PR. GitHub Actions (`ci.yml`) construye el sitio, ejecuta el control de calidad y adjunta una **vista previa descargable** (artefacto `preview-<n>`). Descomprímela y abre `index.html`. Esa vista previa incluye los borradores.

En la descripción del PR indica qué cambió, qué contenido queda en borrador y qué debe aprobar Valeria.

## 5. Aprobación y publicación

1. Valeria revisa la vista previa y aprueba el PR (nivel L3 de GL Standards).
2. Si aprueba contenido en borrador, cambia `"status": "draft"` a `"published"` en el mismo PR.
3. Al fusionar a `main`, `deploy.yml` publica automáticamente en el **sitio de prueba** y comprueba que las 7 rutas respondan.
4. El **dominio público** solo se actualiza cuando `PRODUCTION_ENABLED=true` y un revisor aprueba el entorno `production` en GitHub.

## 6. Registrar y comprobar

- Añade una línea en `CHANGELOG.md` con fecha, cambio y PR.
- Abre la URL publicada y confirma visualmente el cambio. El job de despliegue también ejecuta `scripts/smoke.mjs`.

## 7. Revertir

Opción A (recomendada): revierte el commit en GitHub con "Revert" sobre el PR, o con `git revert <sha>`, y fusiona. Se vuelve a desplegar solo.

Opción B (inmediata): en GitHub → Actions → **Deploy** → *Run workflow*, pega en `ref` el SHA o tag de la última versión buena y elige `staging` o `production`.

Opción C (sin GitHub): sube por el Administrador de archivos de Hostinger el ZIP de la última versión buena. Conviene etiquetar cada publicación: `git tag v2026.11.23 && git push --tags`.

## Formulario de contacto

`contact.php` envía cada consulta a `info@gomezleon.com` y guarda una copia en `forms-data/inquiries.csv`, una carpeta bloqueada al público. Si un correo no llega, revisa esa copia: la columna final indica `emailed` o `email-failed`. Después de cada despliegue a un dominio nuevo, envía una prueba real.
