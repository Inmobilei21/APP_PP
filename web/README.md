# Web de ProPymes Asesores (Wix Headless)

Sitio de Wix **«ProPymes Asesores (web nueva)»** · id `863e167d-fa64-4337-a34e-240bce02c1e8`
· cliente OAuth `9b3ccce3-8c44-42d5-adda-4c3bfd1b4e0c`.

- Dirección provisional: https://headless-evohtvkrczn-alvaro561-1409.wix-site-host.com
- Panel: https://manage.wix.com/dashboard/863e167d-fa64-4337-a34e-240bce02c1e8

La web antigua (Editor clásico, sitio «Propymes Asesores») sigue intacta.

## Qué sale de Wix y qué está en el código

| Parte | Dónde se cambia |
|---|---|
| Artículos del blog | Panel de Wix → Blog (la web los lee solos) |
| Formularios «Contacto» y «Trabaja con nosotros» (campos, mensaje de gracias, avisos por correo) | Panel de Wix → Formularios |
| Textos, servicios, diseño | `src/` (datos, plantilla, páginas) y `static/` (css, js) |
| Imágenes | Wix Media del sitio nuevo (`MEDIA` en `src/datos.mjs`) |

## Generar y revisar

```bash
node web/build.mjs          # web/dist, con las imágenes locales (para revisar)
node web/build.mjs --wix    # además web/wix/web.zip, con las imágenes de Wix Media
```

## Publicar

1. Subir `web/wix/web.zip` a Wix Media del sitio (o los archivos cambiados con `UploadHeadlessWebsiteFiles`).
2. `ExecuteWixAPI`: `generate-file-download-url` del zip → `fetch` → `wix.unzip` → `wix.multipart` → POST
   `headless-business/<siteId>/drop`.
3. `wix.headless.modules.install({ siteId, clientId, solutions: ["blog", "forms"] })` (los módulos `/js/wix/`).
