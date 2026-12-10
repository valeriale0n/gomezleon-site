# Despliegue en Hostinger

> **Estado (10 dic 2026) — reemplaza lo de abajo:** el plan Premium anterior venció y gomezleon.com se movió al plan Premium activo (vence 2027-11-22).
> - Ya no hay FTP ni staging: `preview.gomezleon.com` se eliminó con el plan viejo.
> - Cada push a `main` compila el sitio y actualiza la rama `hostinger-deploy` (workflow *Deploy*). Hostinger (hPanel → Advanced → GIT) tiene auto-deploy sobre esa rama y la copia a `public_html`.
> - No edites `hostinger-deploy` a mano: el workflow la sobrescribe.
> - Volver atrás: ejecuta *Deploy* a mano con el SHA o tag anterior en `ref`.
> - Los secretos `FTP_*` y las variables `STAGING_*` / `PRODUCTION_DIR` ya no se usan.

> **Estado (30 nov 2026):** staging en `https://preview.gomezleon.com` y producción en `https://gomezleon.com`, ambos automáticos al integrar en `main`.
> - El interruptor del dominio público es `deploy.json` (`"production": true`). Websi lo cambia solo con la aprobación de Valeria en el chat. La variable `PRODUCTION_ENABLED` ya no se usa.
> - Antes de cada publicación en producción, el workflow descarga una copia de `public_html` (sin `preview/`) y la guarda 90 días como artefacto `public_html-backup-<run>` en GitHub Actions. Incluye `wp-config.php`: el repositorio debe seguir siendo privado.
> - WordPress no se borra ni se mueve: sus archivos siguen en `public_html`, pero el nuevo `.htaccess` sirve `index.html` primero y bloquea `wp-admin`, `wp-login.php`, `xmlrpc.php` y `wp-json`.
> - **Volver a WordPress:** descarga el artefacto de respaldo de la primera publicación (30 nov 2026), restaura su `.htaccess` en `public_html` y borra `index.html`. La base de datos no se modifica.
> - Si un envío por FTP se corta, el workflow lo reintenta una vez automáticamente.


## Resumen

| Entorno | Cuándo se actualiza | Indexación | Estado |
| --- | --- | --- | --- |
| Vista previa | Cada pull request (artefacto descargable) | — | Listo |
| **Staging** (sitio de prueba en Hostinger) | Automático en cada fusión a `main` | `noindex` | Listo para configurar |
| **Producción** (`gomezleon.com`) | Solo si `PRODUCTION_ENABLED=true` + aprobación en GitHub | Indexable | **Pendiente de aprobación de Valeria** |

## 1. Crear el sitio de prueba en Hostinger (una sola vez)

Recomendado: un subdominio, por ejemplo `preview.gomezleon.com`.

1. hPanel → **Domains → Subdomains** → crea `preview`. Hostinger crea una carpeta como `public_html/preview` (o `domains/gomezleon.com/public_html/preview`, según el plan).
2. hPanel → **Security → SSL**: activa SSL para el subdominio.
3. Sube el contenido del ZIP `gomezleon-hostinger.zip` (versión staging) a esa carpeta desde el **Administrador de archivos** (Upload → Extract) o deja que lo haga GitHub Actions (paso 2).
4. Abre `https://preview.gomezleon.com`, revisa las 7 páginas y envía una prueba del formulario.

El WordPress actual en `public_html` no se toca en este paso.

## 2. Activar el despliegue automático (GitHub Actions)

1. Crea un repositorio privado en GitHub (p. ej. `gomezleon/gomezleon-site`) y sube este proyecto (`git push`).
2. hPanel → **Files → FTP Accounts**: crea una cuenta FTP limitada a la carpeta del subdominio de prueba. Anota servidor, usuario y contraseña.
3. GitHub → Settings → **Secrets and variables → Actions**:

   **Secrets**
   - `FTP_SERVER`: p. ej. `ftp.gomezleon.com` o la IP que indique hPanel.
   - `FTP_USERNAME`
   - `FTP_PASSWORD`

   **Variables**
   - `STAGING_DIR`: carpeta remota relativa a la cuenta FTP, terminada en `/` (p. ej. `./` si la cuenta FTP ya apunta a la carpeta del subdominio).
   - `STAGING_URL`: `https://preview.gomezleon.com`
   - `FTP_PROTOCOL`: `ftps` (por defecto). Usa `ftp` solo si Hostinger rechaza FTPS.
   - `PRODUCTION_ENABLED`: `false`. **No lo cambies hasta que Valeria apruebe el dominio.**

4. GitHub → Settings → **Environments**: crea `staging` y `production`. En `production` activa **Required reviewers** y añade a Valeria.
5. GitHub → Settings → **Branches**: protege `main` (requiere PR, una aprobación y que pase el check de CI).

A partir de aquí, cada PR aprobado y fusionado se publica en staging en unos 2 minutos y el job verifica que las rutas respondan.

## 3. Conectar el dominio público (PENDIENTE: requiere aprobación de Valeria)

No ejecutar sin aprobación explícita. Lista para el día del cambio:

1. **Respaldo:** en WordPress, crea un respaldo completo con Duplicator (o con el respaldo de hPanel) y descárgalo. Exporta también `Herramientas → Exportar → Todo el contenido`.
2. **Formulario:** confirma el correo de destino (`info@gomezleon.com`) y que el buzón existe en hPanel → Emails. Opcional: crea `forms-data/config.php` en el servidor con otro destinatario.
3. **Mover WordPress fuera de la raíz:** en el Administrador de archivos, mueve el contenido de `public_html` a una carpeta de archivo (p. ej. `public_html/_wordpress-2026-11`) y bloquea el acceso con un `.htaccess` que contenga `Require all denied`. No lo borres durante al menos 30 días.
4. **Publicar:** en GitHub, crea una cuenta FTP/variable `PRODUCTION_DIR` apuntando a `public_html/`, cambia `PRODUCTION_ENABLED` a `true` y ejecuta *Deploy* con `target = production`. Valeria aprueba el entorno `production`. Alternativa manual: sube y extrae el ZIP de producción en `public_html/`.
5. **Verificar:** las 7 rutas, las redirecciones (`/about-2/` → `/about/`), `https://gomezleon.com/sitemap.xml`, el formulario con un envío real y la vista en móvil.
6. **Buscadores:** en Google Search Console, envía el nuevo sitemap y revisa la cobertura durante dos semanas.
7. **Desactivar plugins residuales:** Hostinger Reach, LiteSpeed Cache, AIOSEO y Site Kit dejan de aplicar. Revisa en hPanel que no haya caché de LiteSpeed sirviendo páginas antiguas (Purge All).

### Volver atrás tras el cambio de dominio

Mueve los archivos estáticos a otra carpeta y restaura el contenido de `_wordpress-2026-11` en `public_html`. La base de datos de WordPress no se modifica en ningún paso, así que el sitio anterior vuelve a funcionar tal cual.

## Subida manual con ZIP (sin GitHub)

```bash
npm run zip                                   # producción → gomezleon-hostinger.zip
node scripts/build.mjs --env=staging && (cd dist && zip -qr ../gomezleon-staging.zip .)
```

En el Administrador de archivos: carpeta destino → **Upload** → selecciona el ZIP → clic derecho → **Extract**. Comprueba que `.htaccess` quedó en la raíz (activa "mostrar archivos ocultos").
