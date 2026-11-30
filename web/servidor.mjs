// Servidor de la web de ProPymes: sirve web/dist con las mismas URL que la web antigua de Wix
// (/fiscal, /jurídico, /post/…), redirige con 301 las direcciones antiguas y las .html, y da un 404 propio.
//   node web/build.mjs && PORT=8080 node web/servidor.mjs
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, join, normalize, extname } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "dist");
// Los formularios usan los módulos de Wix Headless (/js/wix/…), que Wix instala en el sitio «ProPymes Asesores (web nueva)».
const WIX_SITIO = process.env.WIX_SITIO || "https://headless-evohtvkrczn-alvaro561-1409.wix-site-host.com";
const modulos = new Map();
async function moduloWix(ruta) {
  const c = modulos.get(ruta);
  if (c && Date.now() - c.at < 3600e3) return c.body;
  const r = await fetch(WIX_SITIO + ruta);
  if (!r.ok) return c?.body ?? null;
  const body = Buffer.from(await r.arrayBuffer());
  modulos.set(ruta, { at: Date.now(), body });
  return body;
}
const TIPOS = { ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8", ".ico": "image/x-icon" };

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

// Documentos adjuntos del formulario de contacto: se reenvían a la app del despacho (Asesoría Molinero),
// que los guarda en «CONSULTAS WEB» y avisa al equipo. Clave compartida: WEB_ADJUNTOS_CLAVE.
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
async function adjuntos(req, res) {
  const responder = (s, b) => res.writeHead(s, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }).end(JSON.stringify(b));
  if (req.method !== "POST") return responder(405, { error: "Solo POST" });
  if (!process.env.WEB_ADJUNTOS_CLAVE) return responder(503, { error: "Envío de documentos no disponible" });
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  if (!limiteIp(ip)) return responder(429, { error: "Demasiados envíos. Inténtelo dentro de un rato." });
  const trozos = []; let tam = 0;
  for await (const c of req) { tam += c.length; if (tam > MAX_CUERPO) return responder(413, { error: "Los archivos superan los 20 MB en total." }); trozos.push(c); }
  try {
    const r = await fetch(`${DESPACHO}/api/web/adjuntos`, { method: "POST", body: Buffer.concat(trozos),
      headers: { "Content-Type": "application/json", "X-Web-Clave": process.env.WEB_ADJUNTOS_CLAVE }, signal: AbortSignal.timeout(90e3) });
    const datos = await r.json().catch(() => ({}));
    responder(r.status, r.ok ? { ok: true, archivos: datos.archivos || [] } : { error: datos.error || "No se pudieron enviar los documentos." });
  } catch (e) {
    console.warn("Adjuntos:", e.message);
    responder(502, { error: "No se pudieron enviar los documentos." });
  }
}

// Dominio definitivo. En cualquier otra dirección (la provisional de Railway) se pide a Google que no indexe.
const DOMINIO = "www.propymesasesores.es";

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
    if (ruta === "/api/adjuntos") { await adjuntos(req, res); return; }
    if (ruta.startsWith("/js/wix/") && /^[\w./-]+\.js$/.test(ruta) && !ruta.includes("..")) {
      const body = await moduloWix(ruta).catch(() => null);
      if (body) { res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "public, max-age=3600" }).end(body); return; }
    }
    const f = await archivo(ruta === "/" ? "index.html" : ruta);
    if (!f) {
      const pagina404 = await readFile(join(DIST, "404")).catch(() => "Página no encontrada");
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(pagina404);
      return;
    }
    const ext = extname(f).toLowerCase();
    const html = !ext || ext === ".html";
    res.writeHead(200, {
      "Content-Type": html ? "text/html; charset=utf-8" : TIPOS[ext] || "application/octet-stream",
      "Cache-Control": html ? "public, max-age=300" : "public, max-age=604800",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(await readFile(f));
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT) || 8080;
  crearServidor().listen(port, () => console.log(`Web de ProPymes en http://localhost:${port}`));
  // Blog en vivo desde Wix (si falla, se queda la versión generada con src/posts.json).
  if (process.env.BLOG_WIX !== "no") {
    const { actualizarBlog } = await import("./blog-wix.mjs");
    const ciclo = () => actualizarBlog().then(n => console.log(`Blog actualizado desde Wix: ${n} artículos`)).catch(e => console.warn("Blog de Wix:", e.message));
    ciclo(); setInterval(ciclo, 30 * 60e3);
  }
}
