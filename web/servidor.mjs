// Servidor de la web de ProPymes: sirve web/dist con las mismas URL que la web antigua de Wix
// (/fiscal, /jurídico, /post/…), redirige con 301 las direcciones antiguas y las .html, y da un 404 propio.
//   node web/build.mjs && PORT=8080 node web/servidor.mjs
import { createServer } from "node:http";
import { readFile, stat, readdir } from "node:fs/promises";
import { dirname, join, normalize, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, gzipSync, constants as zc } from "node:zlib";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "dist");
const TIPOS = { ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon",
  ".ics": "text/calendar; charset=utf-8", ".pdf": "application/pdf", ".woff2": "font/woff2" };
// Comprimidos en memoria (brotli o gzip) para que la web pese menos en el móvil.
const COMPRIMIBLE = new Set(["", ".html", ".css", ".js", ".svg", ".xml", ".txt", ".md", ".json", ".ics"]);
const cacheZ = new Map();

// Direcciones antiguas que ya no existen como página (redirecciones que tenía la web de Wix y páginas retiradas).
export const REDIRECCIONES = {
  "/blank": "/", "/home": "/", "/inicio": "/", "/index.html": "/",
  "/blank-3": "/servicios", "/blank-4": "/contacto",
  "/asesoramiento-fiscal": "/fiscal", "/asesoramiento-contable": "/contable", "/asesoramiento-laboral": "/laboral",
  "/asesoramiento-jurídico": "/jurídico", "/asesoramiento-financiero": "/financiero", "/protección-de-datos": "/protección",
  "/book-online": "/contacto", "/cart-page": "/", "/webinar-registration": "/contacto",
  "/servicios.html": "/servicios", "/nosotros.html": "/nosotros", "/blog.html": "/blog", "/contacto.html": "/contacto",
  "/trabaja-con-nosotros.html": "/trabajo", "/app.html": "/app", "/aviso-legal.html": "/aviso-legal",
  "/privacidad.html": "/política-de-privacidad", "/cookies.html": "/política-de-cookies",
  "/servicio-fiscal.html": "/fiscal", "/servicio-contable.html": "/contable", "/servicio-laboral.html": "/laboral",
  "/servicio-juridico.html": "/jurídico", "/servicio-proteccion-de-datos.html": "/protección", "/servicio-auditoria.html": "/auditoría",
  "/servicio-financiero.html": "/financiero", "/servicio-administrativo.html": "/administrativo", "/servicio-personalizado.html": "/personalizado",
  "/servicio-seguros.html": "/seguros", "/servicio-emprendedores.html": "/emprendedores", "/servicio-subvenciones.html": "/subvenciones",
};
// Secciones enteras de Wix que desaparecen: todo lo que cuelga de ellas va a la página indicada.
const GRUPOS = [["/blog/", "/blog"], ["/service-page/", "/contacto"], ["/booking-calendar/", "/contacto"], ["/account/", "/"], ["/category/", "/blog"]];
// Páginas de reserva de Wix (/service-page/asesoramiento-laboral, /booking-calendar/…): cada una a su servicio
// según las palabras de la dirección; si no se reconoce ninguna, a Contacto.
const CLAVES_SERVICIO = [["fiscal", "/fiscal"], ["contab", "/contable"], ["laboral", "/laboral"], ["juridic", "/jurídico"],
  ["proteccion", "/protección"], ["rgpd", "/protección"], ["auditor", "/auditoría"], ["financ", "/financiero"],
  ["administra", "/administrativo"], ["personaliz", "/personalizado"], ["seguro", "/seguros"], ["emprend", "/emprendedores"], ["subvenc", "/subvenciones"], ["subvn", "/subvenciones"], ["ayuda", "/subvenciones"]];
function servicioDeReserva(ruta) {
  if (!/^\/(service-page|booking-calendar)\//.test(ruta)) return null;
  const t = ruta.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return CLAVES_SERVICIO.find(([k]) => t.includes(k))?.[1] || null;
}

async function archivo(ruta) {
  const f = normalize(join(DIST, ruta));
  if (!f.startsWith(DIST)) return null;
  try { const s = await stat(f); if (s.isFile()) return f; } catch {}
  return null;
}

// Formularios de contacto y de candidaturas (con sus documentos): se reenvían a la app del despacho
// (Asesoría Molinero, Gestión › Web), que los guarda y avisa al equipo. Clave compartida: WEB_ADJUNTOS_CLAVE.
const DESPACHO = (process.env.DESPACHO_URL || "https://app.asesoriamolinero.es").replace(/\/+$/, "");
const MAX_CUERPO = 30 * 1024 * 1024;
const envios = new Map();   // ip → [instantes] (como mucho 6 envíos por hora)
function limiteIp(ip) {
  const ahora = Date.now(), lista = (envios.get(ip) || []).filter(t => ahora - t < 3600e3);
  if (lista.length >= 6) return false;
  lista.push(ahora); envios.set(ip, lista);
  if (envios.size > 5000) envios.clear();
  return true;
}
async function consulta(req, res) {
  const responder = (s, b) => res.writeHead(s, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }).end(JSON.stringify(b));
  if (req.method !== "POST") return responder(405, { error: "Solo POST" });
  if (!process.env.WEB_ADJUNTOS_CLAVE) return responder(503, { error: "El formulario no está disponible ahora mismo." });
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  if (!limiteIp(ip)) return responder(429, { error: "Demasiados envíos. Inténtelo dentro de un rato." });
  const trozos = []; let tam = 0;
  for await (const c of req) { tam += c.length; if (tam > MAX_CUERPO) return responder(413, { error: "Los archivos superan los 20 MB en total." }); trozos.push(c); }
  let cuerpo;
  try { cuerpo = JSON.parse(Buffer.concat(trozos).toString("utf8")); } catch { return responder(400, { error: "Datos no válidos." }); }
  if (cuerpo.web) return responder(201, { ok: true });   // campo trampa relleno: un robot
  try {
    const r = await fetch(`${DESPACHO}/api/web/consulta`, { method: "POST", body: JSON.stringify(cuerpo),
      headers: { "Content-Type": "application/json", "X-Web-Clave": process.env.WEB_ADJUNTOS_CLAVE }, signal: AbortSignal.timeout(90e3) });
    const datos = await r.json().catch(() => ({}));
    responder(r.status, r.ok ? { ok: true, archivos: datos.archivos || [] } : { error: datos.error || "No se pudo enviar el formulario." });
  } catch (e) {
    console.warn("Formulario:", e.message);
    responder(502, { error: "No se pudo enviar el formulario." });
  }
}

// Dominio definitivo. En cualquier otra dirección (la provisional de Railway) se pide a Google que no indexe.
const DOMINIO = "www.propymesasesores.es";

const E_WEB = "https://www.propymesasesores.es";
// Índice de búsqueda con las versiones Markdown de las páginas (se rehace cada 5 minutos por si cambia el blog).
let indice = { t: 0, docs: [] };
const plano = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
async function cargarIndice() {
  if (Date.now() - indice.t < 5 * 60e3 && indice.docs.length) return indice.docs;
  const docs = [];
  const recorrer = async dir => {
    for (const e of await readdir(join(DIST, dir), { withFileTypes: true }).catch(() => [])) {
      const rel = dir ? `${dir}/${e.name}` : e.name;
      if (e.isDirectory()) { if (!/^(img|css|js|descargas)$/.test(rel)) await recorrer(rel); continue; }
      if (!e.name.endsWith(".md")) continue;
      const texto = await readFile(join(DIST, rel), "utf8").catch(() => "");
      const titulo = (texto.match(/^# (.+)$/m) || [])[1] || rel;
      const resumen = (texto.match(/^> (.+)$/m) || [])[1] || "";
      const ruta = "/" + rel.replace(/\.md$/, "").replace(/^index$/, "");
      docs.push({ titulo, resumen, url: `${E_WEB}${encodeURI(ruta)}`, md: `${E_WEB}${encodeURI("/" + rel)}`, texto, plano: plano(texto), planoTitulo: plano(titulo) });
    }
  };
  await recorrer("");
  indice = { t: Date.now(), docs };
  return docs;
}
async function buscarParaAgentes(req, res) {
  let q = new URL(req.url, "http://x").searchParams.get("q") || "";
  if (!q && ["POST", "QUERY"].includes(req.method)) {
    const cuerpo = await new Promise(ok => { let d = ""; req.on("data", c => { d += c; if (d.length > 4000) req.destroy(); }); req.on("end", () => ok(d)); req.on("error", () => ok("")); });
    try { q = JSON.parse(cuerpo).q || ""; } catch { q = cuerpo; }
  }
  q = String(q).trim().slice(0, 200);
  const cab = { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=300", "Access-Control-Allow-Origin": "*" };
  if (!q) {
    res.writeHead(200, cab).end(`# Buscador de ProPymes Asesores para agentes\n\nBusca en las páginas y artículos de ${E_WEB}.\n\nUso: \`GET ${E_WEB}/.well-known/search?q=su+pregunta\` (también \`POST\` con \`{"q": "..."}\`). Devuelve los resultados en Markdown con enlace a cada página y a su versión .md.\n`);
    return;
  }
  const palabras = plano(q).split(/[^a-z0-9ñ]+/).filter(w => w.length > 2);
  const docs = await cargarIndice();
  const puntuados = docs.map(d => {
    let p = 0;
    for (const w of palabras) { p += (d.planoTitulo.split(w).length - 1) * 6; p += Math.min(10, d.plano.split(w).length - 1); }
    return { d, p };
  }).filter(x => x.p > 0).sort((a, b) => b.p - a.p).slice(0, 6);
  const fragmento = d => {
    const i = palabras.map(w => d.plano.indexOf(w)).filter(n => n > 0).sort((a, b) => a - b)[0] ?? 0;
    return d.texto.slice(Math.max(0, i - 120), i + 220).replace(/\s+/g, " ").replace(/[#>*]/g, "").trim();
  };
  const cuerpo = puntuados.length
    ? puntuados.map((x, n) => `${n + 1}. [${x.d.titulo}](${x.d.url}) · [Markdown](${x.d.md})\n   ${x.d.resumen || fragmento(x.d)}\n   > …${fragmento(x.d)}…`).join("\n\n")
    : "No hay resultados. Pruebe con otras palabras o consulte el índice: " + E_WEB + "/llms.txt";
  res.writeHead(200, cab).end(`# Resultados para «${q.replace(/[\r\n]/g, " ")}»\n\n${cuerpo}\n\n---\nProPymes Asesores · Tel. 953 24 40 01 · Cita: ${E_WEB}/contacto#cita\n`);
}
export function crearServidor() {
  return createServer(async (req, res) => {
    const host = String(req.headers.host || "").toLowerCase();
    if (host === "propymesasesores.es") { res.writeHead(301, { Location: `https://${DOMINIO}${req.url}` }).end(); return; }
    if (host !== DOMINIO) res.setHeader("X-Robots-Tag", "noindex");
    else res.setHeader("Strict-Transport-Security", "max-age=31536000");
    let ruta;
    try { ruta = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400).end(); return; }
    const query = new URL(req.url, "http://x").search;
    if (ruta.length > 1 && ruta.endsWith("/")) ruta = ruta.replace(/\/+$/, "");
    const destino = REDIRECCIONES[ruta] || REDIRECCIONES[ruta.toLowerCase()] || servicioDeReserva(ruta) || GRUPOS.find(([p]) => ruta.startsWith(p))?.[1];
    if (destino && destino !== ruta) {
      res.writeHead(301, { Location: encodeURI(destino) + query, "Cache-Control": "public, max-age=86400" }).end();
      return;
    }
    if (ruta === "/api/consulta") { await consulta(req, res); return; }
    // Buscador para agentes de IA: GET /.well-known/search?q=… (o POST {"q": …}) → resultados en Markdown.
    if (ruta === "/.well-known/search") { await buscarParaAgentes(req, res); return; }
    if (ruta === "/api/blog/ultimos") {
      const todos = new URL(req.url, "http://x").searchParams.has("todos");
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300", "Access-Control-Allow-Origin": "*" })
        .end(JSON.stringify({ articulos: (todos ? globalThis.blogTodos : globalThis.blogUltimos) || [] }));
      return;
    }
    // Un artículo completo, para leerlo dentro de la app de clientes sin salir al navegador.
    if (ruta === "/api/blog/articulo") {
      const a = globalThis.blogArticulos?.get(new URL(req.url, "http://x").searchParams.get("slug") || "");
      res.writeHead(a ? 200 : 404, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300", "Access-Control-Allow-Origin": "*" })
        .end(JSON.stringify(a || { error: "Artículo no encontrado" }));
      return;
    }
    // La app del despacho avisa al publicar o retirar un artículo: el blog se actualiza al momento.
    if (ruta === "/api/blog/actualizar" && req.method === "POST") {
      if (!process.env.WEB_ADJUNTOS_CLAVE || req.headers["x-web-clave"] !== process.env.WEB_ADJUNTOS_CLAVE) { res.writeHead(401).end(); return; }
      res.writeHead(202, { "Content-Type": "application/json" }).end('{"ok":true}');
      globalThis.actualizarBlogYa?.();
      return;
    }
    let f = await archivo(ruta === "/" ? "index.html" : ruta);
    // Agentes de IA: si piden Markdown («Accept: text/markdown»), se da la versión .md de la página.
    const quiereMd = /text\/markdown/i.test(String(req.headers.accept || "")) && !/\.[a-z0-9]+$/i.test(ruta);
    const md = !/\.[a-z0-9]+$/i.test(ruta) || ruta.endsWith(".html") ? (ruta === "/" || ruta === "/index.html" ? "/index.md" : `${ruta.replace(/\.html$/, "")}.md`) : "";
    if (quiereMd && md) { const fm = await archivo(md); if (fm) f = fm; }
    // Portada PNG de un artículo que aún no se ha descargado: se da la imagen general de la web.
    if (!f && /^\/img\/portadas\/[^/]+\.png$/.test(ruta)) f = await archivo("/img/compartir.jpg");
    if (!f) {
      const pagina404 = await readFile(join(DIST, "404")).catch(() => "Página no encontrada");
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(pagina404);
      return;
    }
    const ext = extname(f).toLowerCase();
    const html = !ext || ext === ".html";
    // Cabeceras «Link» (RFC 8288): dónde están el mapa del sitio, el resumen para IA y la versión en Markdown.
    const enlaces = [`<${E_WEB}/sitemap.xml>; rel="sitemap"; type="application/xml"`, `<${E_WEB}/llms.txt>; rel="describedby"; type="text/plain"`];
    if (html && md && await archivo(md)) enlaces.push(`<${E_WEB}${encodeURI(md)}>; rel="alternate"; type="text/markdown"`);
    if (html || ext === ".md") { res.setHeader("Link", enlaces.join(", ")); res.setHeader("Vary", "Accept"); }
    const cab = {
      "Content-Type": html ? "text/html; charset=utf-8" : ext === ".md" ? "text/markdown; charset=utf-8" : ext === ".txt" ? "text/plain; charset=utf-8" : TIPOS[ext] || "application/octet-stream",
      "Cache-Control": html ? "public, max-age=300" : ext === ".woff2" ? "public, max-age=31536000, immutable" : "public, max-age=604800",
      "X-Content-Type-Options": "nosniff",
    };
    let cuerpo = await readFile(f);
    if (COMPRIMIBLE.has(ext) && cuerpo.length > 1024) {
      const ae = String(req.headers["accept-encoding"] || "");
      const enc = /\bbr\b/.test(ae) ? "br" : /\bgzip\b/.test(ae) ? "gzip" : "";
      res.setHeader("Vary", res.hasHeader("Vary") ? "Accept, Accept-Encoding" : "Accept-Encoding");
      if (enc) {
        const clave = `${enc}:${f}`, st = await stat(f), c = cacheZ.get(clave);
        if (c && c.t === st.mtimeMs) cuerpo = c.b;
        else {
          cuerpo = enc === "br" ? brotliCompressSync(cuerpo, { params: { [zc.BROTLI_PARAM_QUALITY]: 9 } }) : gzipSync(cuerpo, { level: 9 });
          if (cacheZ.size > 500) cacheZ.clear();
          cacheZ.set(clave, { t: st.mtimeMs, b: cuerpo });
        }
        cab["Content-Encoding"] = enc;
      }
    }
    res.writeHead(200, cab);
    res.end(req.method === "HEAD" ? undefined : cuerpo);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT) || 8080;
  crearServidor().listen(port, () => console.log(`Web de ProPymes en http://localhost:${port}`));
  // Blog en vivo desde la app del despacho (si falla, se queda la versión generada con src/posts.json).
  if (process.env.BLOG_DESPACHO !== "no") {
    const { actualizarBlog } = await import("./blog-despacho.mjs");
    const ciclo = () => actualizarBlog().then(r => r.cambios && console.log(`Blog actualizado desde la app del despacho: ${r.n} artículos`)).catch(e => console.warn("Blog:", e.message));
    ciclo(); setInterval(ciclo, 5 * 60e3);
    globalThis.actualizarBlogYa = () => setTimeout(ciclo, 500);
  }
}
