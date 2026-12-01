// PP · Servidor de archivos a través de la app de Asesoría Molinero (puente con clave PP_PUENTE_CLAVE).
// Se activa con WEBDAV_POR_PUENTE=1: las operaciones sobre CLIENTES/… (listar, leer, subir, crear carpeta)
// las hace APP.AM (/api/puente/dav) con su propia conexión, y aquí se devuelven como una respuesta normal.
// Sin esa variable se usa la conexión directa de siempre. Copiado al servidor de PP por tools/brand-pp.py.
"use strict";
module.exports = function puenteDav(directo) {
  return async function davRequest(value, options = {}) {
    const url = String(process.env.PP_PUENTE_URL || "").replace(/\/+$/, ""), clave = String(process.env.PP_PUENTE_CLAVE || "");
    const ruta = String(value || "").split("/").filter(Boolean);
    if (process.env.WEBDAV_POR_PUENTE !== "1" || !url || !clave || ruta[0] !== "CLIENTES") return directo(value, options);
    const h = options.headers || {}, body = options.body;
    const datos = body === undefined || options.method === "PROPFIND" ? "" : Buffer.from(body).toString("base64");
    const r = await fetch(`${url}/api/puente/dav`, {
      method: "POST", headers: { "Content-Type": "application/json", "X-Clave": clave },
      body: JSON.stringify({ method: options.method || "GET", path: value, depth: h.Depth ?? h.depth, contentType: h["Content-Type"] || h["content-type"] || "", data: datos }),
      signal: AbortSignal.timeout(60000)
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || `El puente respondió ${r.status}.`); e.status = 502; throw e; }
    if (j.error || !(j.status >= 200 && j.status < 300)) { const e = new Error(j.error || `El servidor WebDAV respondió ${j.status}.`); e.status = j.status || 502; throw e; }
    return new Response(j.status === 204 ? null : Buffer.from(j.data || "", "base64"), { status: j.status, headers: j.contentType ? { "Content-Type": j.contentType } : {} });
  };
};
