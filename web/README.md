# Web de ProPymes Asesores (www.propymesasesores.es)

Web estática generada en Node y servida desde Railway (servicio **web** del proyecto PP).
No depende de Wix: el blog y los formularios van a la app del despacho (Asesoría Molinero).

- `build.mjs` genera `dist/` (páginas, sitemap.xml, robots.txt, llms.txt) a partir de `src/`.
- `servidor.mjs` sirve `dist/` con las direcciones de la web antigua, redirecciones 301, noindex fuera
  del dominio, HSTS y el reenvío de formularios (`/api/consulta`).
- `blog-despacho.mjs` lee cada 5 minutos los artículos publicados en la app del despacho
  (`GET https://app.asesoriamolinero.es/api/web/blog`) y regenera la web. `src/posts.json` es la copia
  de respaldo de los artículos antiguos.

## Formularios

Contacto y «Trabaja con nosotros» están en `src/paginas.mjs` y `static/js/formulario.js`. Se envían a
`/api/consulta`, que los reenvía a `https://app.asesoriamolinero.es/api/web/consulta` con la cabecera
`X-Web-Clave` (variable `WEB_ADJUNTOS_CLAVE`, la misma en el servicio APP.AM). Allí aparecen en
Gestión › Web › Consultas con aviso al móvil; los documentos adjuntos van al servidor de archivos.

## Blog

Se escribe, se corrige (a mano o pidiendo cambios a la IA) y se publica en la app del despacho,
Gestión › Web › Blog. Cada lunes una tarea programada deja un borrador nuevo y llega un aviso.

## Citas

Cal.com (`cal.com/propymesasesores/primera-consulta`), integrado en Contacto (`static/js/cita.js`).
Las reservas avisan a la app del despacho por el webhook `/api/citas/calcom` de APP.AM.

## Variables (Railway, servicio web)

- `WEB_ADJUNTOS_CLAVE`: clave compartida con APP.AM.
- `DESPACHO_URL` (opcional): por defecto `https://app.asesoriamolinero.es`.
- `BLOG_DESPACHO=no` desactiva la lectura del blog (se usa `src/posts.json`).

```
node build.mjs && PORT=8080 node servidor.mjs
```
