// Cabecera, pie y estructura común de todas las páginas.
import { EMPRESA as E, SERVICIOS } from "./datos.mjs";
import { R } from "./rutas.mjs";
import { icono, WHATSAPP } from "./iconos.mjs";

export const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const V = "7";   // versión de css/js (caché)

// ruta: dirección pública de la página («/», «/fiscal», «/post/…»). La canónica es siempre el dominio definitivo.
export function pagina({ ruta, titulo, descripcion, activo = "", cuerpo, scripts = [], claseBody = "", jsonLd = null, indexar = true, tipo = "website", imagen = "" }) {
  const url = `${E.web}${encodeURI(ruta)}`;
  const tituloCompleto = titulo.includes("ProPymes") || `${titulo} | ProPymes Asesores`.length > 60 ? titulo : `${titulo} | ProPymes Asesores`;
  const rutasJs = { privacidad: R.privacidad, blog: R.blog, limpias: R.limpias };
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="google-site-verification" content="cV9Rz6IoJyGHmCGfFzMxw2FuWvw9qWhZWVDpRInAfEI">
<title>${esc(tituloCompleto)}</title>
<meta name="description" content="${esc(descripcion)}">
${indexar ? `<link rel="canonical" href="${url}">\n<link rel="alternate" type="text/markdown" href="${E.web}${encodeURI(ruta === "/" || ruta === "/index.html" ? "/index.md" : ruta.replace(/\.html$/, "") + ".md")}">` : '<meta name="robots" content="noindex, follow">'}
<link rel="describedby" type="text/plain" href="${E.web}/llms.txt">
<meta name="agent:endpoint" content="${E.web}/.well-known/search">
<meta name="agent:method" content="GET">
<meta name="agent:query-param" content="q">
<meta name="agent:response-format" content="text/markdown">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="es_ES">
<meta property="og:site_name" content="ProPymes Asesores">
<meta property="og:title" content="${esc(tituloCompleto)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${imagen || `${E.web}/img/compartir.jpg`}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b2340">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="192x192" href="/img/icono.png?v=2">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/web.css?v=${V}">
${[].concat(jsonLd || []).map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, "\\u003c")}</script>`).join("\n")}
<script>window.PP_R=${JSON.stringify(rutasJs)}</script>
</head>
<body class="${claseBody}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
${cabecera(activo)}
<main id="contenido">
${cuerpo}
</main>
${pie()}
<a class="wa-flotante" href="https://wa.me/${E.whatsapp}?text=${encodeURIComponent("Hola, quería hacer una consulta.")}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${WHATSAPP}<span>WhatsApp</span></a>
<script src="/js/web.js?v=${V}" defer></script>
${scripts.map(s => `<script type="module" src="${s}?v=${V}"></script>`).join("\n")}
</body>
</html>
`;
}

function cabecera(activo) {
  const a = n => (n === activo ? ' aria-current="page"' : "");
  const menuServicios = SERVICIOS.map(s => `<a href="${R.srv(s)}">${icono(s.icono)}<b>${esc(s.nombre)}</b></a>`).join("");
  return `<header class="cab">
  <div class="cab-in">
    <a class="cab-logo" href="${R.inicio}" aria-label="ProPymes Asesores, inicio"><img src="/img/logo-horizontal.png" alt="ProPymes Asesores Legales" width="220" height="56"></a>
    <nav class="cab-nav" aria-label="Principal">
      <a href="${R.inicio}"${a("inicio")}>Inicio</a>
      <div class="cab-desp">
        <a href="${R.servicios}"${a("servicios")} aria-haspopup="true">Servicios ${icono("abajo", "ic ic-s")}</a>
        <div class="cab-mega"><div class="cab-mega-in">${menuServicios}</div><a class="cab-mega-todo" href="${R.servicios}">Ver todos los servicios ${icono("flecha", "ic ic-s")}</a></div>
      </div>
      <a href="${R.nosotros}"${a("nosotros")}>Nosotros</a>
      <a href="${R.blog}"${a("blog")}>Blog</a>
      <a href="${R.trabajo}"${a("trabajo")}>Empleo</a>
      <a href="${R.contacto}"${a("contacto")}>Contacto</a>
    </nav>
    <div class="cab-acc">
      <a class="btn btn-linea btn-p" href="${E.areaCliente}" target="_blank" rel="noopener">${icono("usuario")}<span>Área de cliente</span></a>
      <a class="btn btn-arena btn-p" href="${R.contacto}#cita">${icono("calendario")}<span>Pedir cita</span></a>
      <button class="cab-menu" type="button" aria-expanded="false" aria-controls="menu-movil" aria-label="Abrir menú">${icono("menu")}</button>
    </div>
  </div>
  <div class="movil" id="menu-movil" hidden>
    <nav aria-label="Menú">
      <a href="${R.inicio}">Inicio</a>
      <details><summary>Servicios ${icono("abajo", "ic ic-s")}</summary>${SERVICIOS.map(s => `<a href="${R.srv(s)}">${icono(s.icono)}${esc(s.nombre)}</a>`).join("")}<a href="${R.servicios}">Todos los servicios</a></details>
      <a href="${R.nosotros}">Nosotros</a>
      <a href="${R.blog}">Blog</a>
      <a href="${R.trabajo}">Trabaja con nosotros</a>
      <a href="${R.contacto}">Contacto</a>
    </nav>
    <div class="movil-acc">
      <a class="btn btn-arena" href="${R.contacto}#cita">${icono("calendario")}Pedir cita</a>
      <a class="btn btn-linea" href="${E.areaCliente}" target="_blank" rel="noopener">${icono("usuario")}Área de cliente</a>
      <a class="btn btn-linea" href="tel:${E.telefonoLink}">${icono("telefono")}${E.telefono}</a>
    </div>
  </div>
</header>`;
}

function pie() {
  return `<footer class="pie">
  <div class="pie-cta">
    <div class="pie-cta-in">
      <div><p class="eyebrow eyebrow-claro">Hablemos</p><h2>¿Le ayudamos con su empresa?</h2><p>Primera consulta sin compromiso, en la oficina, por teléfono o por videollamada.</p></div>
      <div class="pie-cta-btns">
        <a class="btn btn-arena" href="${R.contacto}#cita">${icono("calendario")}Pedir cita</a>
        <a class="btn btn-claro" href="https://wa.me/${E.whatsapp}" target="_blank" rel="noopener">${WHATSAPP}WhatsApp</a>
      </div>
    </div>
  </div>
  <div class="pie-in">
    <div class="pie-marca">
      <img src="/img/logo-vertical-blanco.png" alt="ProPymes Asesores Legales" width="170" height="102" loading="lazy" decoding="async">
      <p>${esc(E.lema)}.</p>
    </div>
    <div>
      <h3>Contacto</h3>
      <ul class="pie-lista">
        <li>${icono("ubicacion")}<a href="${E.mapa}" target="_blank" rel="noopener">${esc(E.direccion)}<br>${E.cp} ${E.ciudad}</a></li>
        <li>${icono("telefono")}<a href="tel:${E.telefonoLink}">${E.telefono}</a></li>
        <li>${WHATSAPP}<a href="https://wa.me/${E.whatsapp}" target="_blank" rel="noopener">${E.movil}</a></li>
        <li>${icono("correo")}<a href="mailto:${E.email}">${E.email}</a></li>
        <li><svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg><a href="${E.instagram}" target="_blank" rel="noopener">Instagram @propymesasesores</a></li>
        <li>${icono("reloj")}<span>${esc(E.horario)}</span></li>
      </ul>
    </div>
    <div>
      <h3>Servicios</h3>
      <ul class="pie-enlaces">${SERVICIOS.slice(0, 6).map(s => `<li><a href="${R.srv(s)}">${esc(s.nombre)}</a></li>`).join("")}<li><a href="${R.servicios}">Todos los servicios</a></li></ul>
    </div>
    <div>
      <h3>ProPymes</h3>
      <ul class="pie-enlaces">
        <li><a href="${R.nosotros}">Nosotros</a></li>
        <li><a href="${R.blog}">Blog</a></li>
        <li><a href="${R.trabajo}">Trabaja con nosotros</a></li>
        <li><a href="${E.areaCliente}" target="_blank" rel="noopener">Área de cliente</a></li>
        <li><a href="${R.app}">App para el móvil</a></li>
      </ul>
    </div>
  </div>
  <div class="pie-legal">
    <p>© <span data-anio>2026</span> ${esc(E.razon)} · NIF ${E.nif}</p>
    <nav aria-label="Legal"><a href="${R.aviso}">Aviso legal</a><a href="${R.privacidad}">Política de privacidad</a><a href="${R.cookies}">Política de cookies</a></nav>
  </div>
</footer>`;
}

// Bloque reutilizable: cabecera de página interior.
export const cabeceraPagina = ({ eyebrow, titulo, texto = "", extra = "" }) => `<section class="ph">
  <div class="ph-in">
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h1>${titulo}</h1>
    ${texto ? `<p class="ph-texto">${texto}</p>` : ""}
    ${extra}
  </div>
</section>`;
