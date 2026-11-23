# Decisiones pendientes para Valeria

Discrepancias encontradas en la exportación de gomezleon.com (23 nov 2026) y en los documentos de marca. Ninguna se publica en el dominio público hasta que Valeria la confirme.

| # | Tema | Qué encontré | Qué hice en la nueva versión | Necesito |
| --- | --- | --- | --- | --- |
| 1 | **Años de experiencia** | About dice "8+ Years"; Services decía "7+ Years Experience". | Uso **8+** en todo el sitio. | Confirmar la cifra. |
| 2 | **"100% Job Success"** | Aparecía en Services sin fuente (parece una métrica de plataforma freelance). | **Lo retiré.** GL Standards pide que toda afirmación tenga respaldo. | Confirmar si se omite o indicar su fuente. |
| 3 | **Nombre de la fundadora** | Aparece como "Valeria Leon" (SEO, Home, Services), "Valeria León" (About) y "Valeria Gomez Leon" (GL Core). | Uso **Valeria Leon** de forma uniforme. | Elegir la forma pública definitiva. |
| 4 | **Créditos de Courtyard y Allegra** | Portfolio da el rol "Senior Project Architect…" y "Lead Architect…" con cliente "OYDECA for CVK Holding Aruba N.V.", pero Hospitality e Insights decían "Our work…" / "At Gomez Leon, we've carried…", como si fueran encargos del estudio. | Conservé rol y cliente exactos y los muestro junto al proyecto. Cambié "Our work" por "The work on…" y "At Gomez Leon, we've carried this approach" por "This approach has been carried across…". | Confirmar cómo presentar trabajos hechos para OYDECA (¿como experiencia de Valeria o del estudio?). |
| 5 | **Collins Apartment** | Solo estaba en Insights, con crédito "with Robert Rionda Interiors". | Lo añadí al Portfolio como **borrador**. | Aprobar su publicación y la redacción del crédito. |
| 6 | **Rosemurgy Residence** | Solo estaba en Insights; el sitio no indica rol ni cliente. | Lo añadí al Portfolio como **borrador** con "To be confirmed". | Rol, cliente y permiso de publicación. |
| 7 | **Cliente "A. Harrison"** | Nombre de un cliente particular publicado en Harrison House. | Lo mantuve tal cual estaba. | Confirmar que el cliente está de acuerdo, o cambiarlo por "Private client". |
| 8 | **Destino del formulario** | SureForms no tenía un destinatario configurado (usaba el correo de administrador de WordPress). | `contact.php` envía a **info@gomezleon.com** y guarda una copia privada. | Confirmar el buzón y que existe en Hostinger. |
| 9 | **Campo nuevo en el formulario** | El formulario tenía Name, Email, Message y Project type. | Añadí **"Property location" (opcional)**, en línea con los criterios de calificación de GL Methodology. | Aprobar o retirar. |
| 10 | **Facebook** | El enlace apunta a un perfil personal (`arch.ValeriaLe0n`). | Lo mantuve en Contact y en el pie. | Confirmar si sigue siendo el canal oficial. |
| 11 | **Mercado comercial** | La Brand Bible dice "Hospitality and commercial first"; el sitio actual no menciona proyectos comerciales. | Solo lo nombro en About ("hospitality, commercial and residential"), sin crear servicios nuevos. | Decidir si se añade una línea comercial. |
| 12 | **Imágenes con texto incrustado** | Las imágenes del portfolio (1080×1350) traen títulos y marca de agua incrustados ("A NEW WELCOME EXPERIENCE"). | Las uso tal cual. | Si existen versiones sin texto, sustituirlas mejora el sitio. |
| 13 | **Tipografía Gotham** | La Brand Bible pide Gotham Light, que requiere licencia web. | Uso el respaldo oficial de la Brand Bible (Aptos / Helvetica). | Si hay licencia web de Gotham, se añade en `src/assets/fonts`. |

## Elementos retirados de la versión anterior

- Imágenes de stock sin relación con el estudio: la montaña de Unsplash (hero de Services), Pexels y las imágenes de la plantilla Astra de 2021.
- Botones "Start a Project" que apuntaban a `#` (sin destino). Ahora llevan a `/contact/`.
- Plugins de WordPress: no se migran. El sitio nuevo no los necesita.
