// PP · Documentos (PDF y fotos) que el cliente envía desde su área (web o app del móvil: «Subir documento» o «Compartir»).
// Se guardan en su carpeta del servidor (WebDAV):
//   CLIENTES/<cliente>/ENVIADO POR EL CLIENTE/<carpeta elegida>/<fecha hora> <archivo>.pdf|.jpg|.png|.heic|.webp
// Al ser un archivo nuevo en la carpeta del cliente, la aplicación del despacho lo marca como pendiente
// (el aviso ⚠ de portal-docs.js) y además se avisa a los administradores con una notificación.
// La cuenta de demostración no envía nada: el documento se queda solo en su dispositivo.
// Copiado al servidor de PP por tools/brand-pp.py.
"use strict";

const CARPETA = "ENVIADO POR EL CLIENTE";
const CARPETAS = ["Facturas emitidas", "Facturas recibidas", "Bancos", "Laboral", "Otros documentos"];
const MAX = 20 * 1024 * 1024;
// Tipo real por los primeros bytes (no por el nombre): PDF, JPG, PNG, WebP y HEIC/HEIF de iPhone.
function tipoReal(b) {
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return { ext: "pdf", mime: "application/pdf" };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" };
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return { ext: "webp", mime: "image/webp" };
  if (b.subarray(4, 8).toString("latin1") === "ftyp" && /^(heic|heix|hevc|heim|heis|mif1|msf1)$/.test(b.subarray(8, 12).toString("latin1"))) return { ext: "heic", mime: "image/heic" };
  return null;
}

module.exports = function createEnvios({ davRequest, portalDocs, push, adminIds, loadMetadata, cleanText, readJson, json, requireUser }) {
  const seguro = value => cleanText(value, 140).replace(/[\\/:*?"<>|%\u0000-\u001f]/g, "_").replace(/^\.+/, "").trim();
  const identidad = client => client?.id || client?.name || "";
  const dos = n => String(n).padStart(2, "0");
  const sello = (d = new Date()) => {
    const madrid = new Date(d.toLocaleString("en-US", { timeZone: "Europe/Madrid" }));
    return `${madrid.getFullYear()}-${dos(madrid.getMonth() + 1)}-${dos(madrid.getDate())} ${dos(madrid.getHours())}${dos(madrid.getMinutes())}`;
  };
  // El nombre que llega de la app puede no coincidir letra a letra con el de la carpeta
  // («Inmobilei» → «INMOBILEI 21 S.L.»): exacto, luego sin mayúsculas/acentos/signos, luego por inicio (si es único).
  const norma = v => String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  function buscarCliente(nombre) {
    const activos = (loadMetadata().clients || []).filter(c => c && c.active !== false);
    const exacto = activos.find(c => identidad(c) === nombre || c.name === nombre);
    if (exacto || !nombre) return exacto || null;
    const n = norma(nombre);
    const igual = activos.filter(c => norma(c.id) === n || norma(c.name) === n);
    if (igual.length === 1) return igual[0];
    const empieza = activos.filter(c => [c.id, c.name].some(v => { const x = norma(v); return x && (x.startsWith(n + " ") || n.startsWith(x + " ")); }));
    return empieza.length === 1 ? empieza[0] : null;
  }
  async function carpeta(ruta) {
    try { await davRequest(ruta, { method: "MKCOL" }); }
    catch (error) { if (error.status !== 405) throw error; }   // 405: ya existe
  }

  async function guardar(user, { client, folder, note, name, data }) {
    // Cuenta de cliente: su ficha la pone el servidor (puede no estar en la lista de clientes de la app de PP).
    const cliente = user && user.role === "cliente" && user.ficha ? user.ficha : buscarCliente(cleanText(client, 200));
    if (!cliente) { console.warn(`[envios] Sin carpeta para «${cleanText(client, 80)}»`); const e = new Error("No se encuentra la carpeta de este cliente."); e.status = 404; throw e; }
    const buffer = Buffer.from(String(data || ""), "base64");
    if (!buffer.length) { const e = new Error("El archivo está vacío."); e.status = 400; throw e; }
    if (buffer.length > MAX) { const e = new Error("El archivo supera los 20 MB."); e.status = 413; throw e; }
    const tipo = tipoReal(buffer);
    if (!tipo) { const e = new Error("Solo se pueden enviar PDF o fotos (JPG, PNG, HEIC)."); e.status = 415; throw e; }
    const sub = CARPETAS.includes(folder) ? folder : "Otros documentos";
    let archivo = seguro(name) || (tipo.ext === "pdf" ? "documento" : "foto");
    archivo = archivo.replace(/\.(pdf|jpe?g|png|webp|heic|heif)$/i, "") + "." + tipo.ext;
    const base = `CLIENTES/${identidad(cliente)}`;
    await carpeta(`${base}/${CARPETA}`);
    await carpeta(`${base}/${CARPETA}/${sub}`);
    const ruta = `${base}/${CARPETA}/${sub}/${sello()} ${archivo}`;
    await davRequest(ruta, { method: "PUT", headers: { "Content-Type": tipo.mime, "Content-Length": String(buffer.length) }, body: buffer });
    portalDocs.invalidate(identidad(cliente));
    const nota = cleanText(note, 120);
    push.notify(adminIds(user.id), "clientes", {
      title: `${identidad(cliente)} · documento nuevo`,
      body: `${archivo} → ${sub}${nota ? ` · ${nota}` : ""}`.slice(0, 140),
      url: "/", tag: `envio-${identidad(cliente)}`
    });
    return { saved: true, path: ruta, folder: sub, name: archivo };
  }

  return {
    handle(req, res, requestPath) {
      if (requestPath !== "/api/cliente/documentos" || req.method !== "POST") return false;
      const user = requireUser(req, res); if (!user) return true;
      if (user.role === "demo") { json(res, 200, { saved: false, demo: true }); return true; }
      readJson(req, Math.ceil(MAX * 1.4)).then(body => guardar(user, body))
        .then(result => json(res, 201, result))
        .catch(error => json(res, error.status && error.status < 600 ? error.status : 502, { error: error.message || "No se pudo enviar el documento." }));
      return true;
    }
  };
};
