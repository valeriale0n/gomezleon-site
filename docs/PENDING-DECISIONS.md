# Decisiones de contenido

Registro de las discrepancias encontradas en la exportación de gomezleon.com (23 nov 2026) y de lo que Valeria decidió.

## Resueltas — 23 nov 2026

| # | Tema | Decisión de Valeria | Aplicado en el sitio |
| --- | --- | --- | --- |
| 1 | Años de experiencia | 8+ en todo el sitio | Sí |
| 2 | "100% Job Success" | El dato real en Upwork es 88% | Retirado. No se muestra el porcentaje (ver nota abajo) |
| 3 | Nombre de la fundadora | Valeria Leon | Sí, de forma uniforme |
| 4 | Courtyard y Allegra | Se presentan como experiencia del estudio | "Our work on Courtyard…" en Hospitality y "At Gomez Leon, we have carried this approach…" en Insights. Se mantienen rol y cliente (OYDECA for CVK Holding Aruba N.V.) en cada proyecto |
| 5 | Collins Apartment | Crédito "With Robert Rionda Interiors" | Publicado en Portfolio |
| 6 | Rosemurgy Residence | Crédito "With Robert Rionda Interiors" | Publicado en Portfolio, sin fila de rol (pendiente) |
| 7 | Cliente de Harrison House | "Private client" | Sí |
| 8 | Destino del formulario | info@gomezleon.com existe | Sí |
| 9 | Campo "Property location" | Aprobado | Sí |
| 10 | Facebook | Se mantiene `facebook.com/arch.ValeriaLe0n` por ahora | Sí. Cuando cambie el username, actualizar `content/site.json` y `src/pages/contact.html` |
| 11 | Mercado comercial | Por ahora no hay proyectos comerciales, solo hospitality | Retirada la mención "commercial" de About |
| 12 | Imágenes con texto incrustado | Mejorar más adelante | Sin cambios |
| 13 | Tipografía Gotham | Sin licencia | Se mantiene el respaldo de la Brand Bible (Aptos / Helvetica) |

**Nota sobre el 88% de Upwork:** no lo publico. Un porcentaje por debajo de 90% no refuerza la confianza en un sitio de estudio boutique, y GL Identity System pide comunicar calidad sin cifras que haya que explicar. Si más adelante el perfil alcanza Top Rated, o hay reseñas de clientes que se puedan citar textualmente con permiso, se puede añadir una sección de testimonios.

## Abiertas

- **Rol en Rosemurgy Residence:** cuando Valeria lo confirme, añadir `"role"` en `content/projects.json`. La ficha muestra la fila automáticamente.
- **Username de Facebook:** se cambia desde la Página en un computador (Configuración → Información de la página → Username). Si es un perfil personal, se cambia en el Centro de cuentas → Perfiles → Username. Después, enviar la nueva URL a Websi.
- **Imágenes del portfolio sin texto incrustado:** sustituir cuando existan.

## Elementos retirados de la versión anterior

- Imágenes de stock sin relación con el estudio: la montaña de Unsplash (hero de Services), Pexels y las imágenes de la plantilla Astra de 2021.
- Botones "Start a Project" que apuntaban a `#` (sin destino). Ahora llevan a `/contact/`.
- Plugins de WordPress: no se migran. El sitio nuevo no los necesita.
