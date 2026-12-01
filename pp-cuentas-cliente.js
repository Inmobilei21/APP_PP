// PP · Cuentas de cliente: acceso real de un cliente (empresa) a SU área, separado de las cuentas del despacho.
// Las cuentas están en la variable PP_CUENTAS_CLIENTE (Railway), sin contraseñas en claro:
//   [{ "usuario": "Inmobilei21", "cliente": "Inmobilei 21, S.L", "despacho": "Asesoría Molinero", "salt": "<hex>", "hash": "<scrypt hex>" }]
// (hash = scrypt(contraseña, salt, 64) en hexadecimal; "cliente" es la ficha de la app o, si el cliente no está
// dado de alta en la app de PP (clientes de Asesoría Molinero), el nombre exacto de su carpeta en CLIENTES/).
// Con esta sesión solo se puede: ver su carpeta del servidor (CLIENTES/<su carpeta>), su ficha, su chat
// con el despacho y enviar documentos a su carpeta. El resto de rutas responden 403.
// El cliente que viaja en la petición lo pone siempre el servidor (no se puede pedir el de otro).
// Copiado al servidor de PP por tools/brand-pp.py.
"use strict";
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

module.exports = function createCuentasCliente({ dataDirectory, loadMetadata, json, davRequest }) {
  const COOKIE = "pp_cliente_session", TTL = 30 * 24 * 60 * 60 * 1000;
  const sessionsFile = path.join(dataDirectory, "pp-cliente-sesiones.json");
  const sessions = new Map();   // token → { usuario, expires }
  try { for (const [k, s] of Object.entries(JSON.parse(fs.readFileSync(sessionsFile, "utf8")))) if (s && Number(s.expires) > Date.now()) sessions.set(k, s); } catch {}
  function guardar() {
    try {
      fs.mkdirSync(dataDirectory, { recursive: true });
      const tmp = `${sessionsFile}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries([...sessions].filter(([, s]) => s.expires > Date.now()))), { mode: 0o600 });
      fs.renameSync(tmp, sessionsFile);
    } catch {}
  }
  const cookie = (v, maxAge) => `${COOKIE}=${v}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
  const token = req => {
    const item = (req.headers.cookie || "").split(";").map(v => v.trim()).find(v => v.startsWith(`${COOKIE}=`));
    return item ? decodeURIComponent(item.slice(COOKIE.length + 1)) : "";
  };
  const norma = v => String(v || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

  function cuentas() {
    try {
      const lista = JSON.parse(process.env.PP_CUENTAS_CLIENTE || "[]");
      return (Array.isArray(lista) ? lista : []).filter(c => c && c.usuario && c.cliente && /^[0-9a-f]{32}$/.test(c.salt || "") && /^[0-9a-f]{128}$/.test(c.hash || ""));
    } catch { console.warn("[cuentas-cliente] PP_CUENTAS_CLIENTE no es un JSON válido"); return []; }
  }
  // Carpeta del cliente en la base de datos de la app: exacto, luego sin mayúsculas/acentos/signos, luego por inicio (si es único).
  function clienteDe(nombre) {
    const todos = (loadMetadata().clients || []).filter(c => c && c.active !== false);
    const exacto = todos.find(c => c.id === nombre || c.name === nombre);
    if (exacto) return exacto;
    const n = norma(nombre);
    const igual = todos.filter(c => norma(c.id) === n || norma(c.name) === n);
    if (igual.length === 1) return igual[0];
    const empieza = todos.filter(c => [c.id, c.name].some(v => { const x = norma(v); return x && (x.startsWith(n + " ") || n.startsWith(x + " ")); }));
    return empieza.length === 1 ? empieza[0] : null;
  }
  function usuarioDe(cuenta) {
    const c = clienteDe(cuenta.cliente) || (cuenta.despacho ? { id: cuenta.cliente, name: cuenta.cliente, office: cuenta.despacho, active: true, appAccessEnabled: true } : null);
    if (!c) {
      const clave = norma(cuenta.cliente).split(" ")[0].slice(0, 5);
      const parecidos = (loadMetadata().clients || []).filter(x => x && [x.id, x.name].some(v => norma(v).replace(/ /g, "").includes(clave)))
        .slice(0, 8).map(x => `«${x.id || ""}» / «${x.name || ""}»${x.active === false ? " (inactivo)" : ""}`);
      console.warn(`[cuentas-cliente] No se encuentra el cliente «${cuenta.cliente}». Parecidos: ${parecidos.join(", ") || "ninguno"} · total de clientes: ${(loadMetadata().clients || []).length}`);
      return null;
    }
    const carpeta = c.id || c.name;
    return { id: `cliente:${norma(cuenta.usuario).replace(/ /g, "")}`, name: c.name || carpeta, role: "cliente", client: carpeta, ficha: c, passwordSet: true };
  }
  function sesion(req) {
    const t = token(req), s = t && sessions.get(t);
    if (!s) return null;
    if (s.expires < Date.now()) { sessions.delete(t); guardar(); return null; }
    const cuenta = cuentas().find(c => norma(c.usuario) === norma(s.usuario));
    const user = cuenta && usuarioDe(cuenta);
    if (!user) { sessions.delete(t); guardar(); return null; }
    return { t, s, user };
  }
  function leer(req, max = 4096) {
    return new Promise((resolve, reject) => {
      let data = "";
      req.on("data", ch => { data += ch; if (data.length > max) { reject(new Error("grande")); req.destroy(); } });
      req.on("end", () => { try { resolve(JSON.parse(data || "{}")); } catch (e) { reject(e); } });
      req.on("error", reject);
    });
  }
  // ¿La ruta del servidor de archivos está dentro de CLIENTES/<su carpeta>?
  function rutaPropia(valor, carpeta) {
    let partes;
    try { partes = String(valor || "").split("/").filter(Boolean).map(p => decodeURIComponent(p)); } catch { return false; }
    if (partes.some(p => p === "." || p === ".." || p.includes("\\") || p.includes("\0"))) return false;
    return partes.length >= 2 && partes[0] === "CLIENTES" && partes[1] === carpeta;
  }

  // Al arrancar: ¿existe la carpeta de cada cuenta en el servidor de archivos? (solo se anota en el registro)
  if (davRequest) setTimeout(() => {
    for (const cuenta of cuentas()) {
      const u = usuarioDe(cuenta); if (!u) continue;
      davRequest(`CLIENTES/${u.client}`, { method: "PROPFIND", headers: { Depth: "0", "Content-Type": "application/xml" } })
        .then(() => console.log(`[cuentas-cliente] ${cuenta.usuario}: carpeta «CLIENTES/${u.client}» encontrada`))
        .catch(e => console.warn(`[cuentas-cliente] ${cuenta.usuario}: carpeta «CLIENTES/${u.client}» no accesible (${e.status || e.message})`));
    }
  }, 5000);

  // Devuelve true si ha respondido. Si deja pasar la petición, marca req.ppCliente (lo devuelve currentUser)
  // y req.ppForzar (readJson lo mezcla en el cuerpo) para que el cliente sea siempre el suyo.
  return function handle(req, res, requestPath) {
    if (!requestPath.startsWith("/api/")) return false;
    if (requestPath === "/api/pp-cliente/login" && req.method === "POST") {
      leer(req).then(({ usuario, password }) => {
        const cuenta = cuentas().find(c => norma(c.usuario) === norma(usuario));
        const salt = cuenta ? cuenta.salt : "00000000000000000000000000000000";
        const calc = crypto.scryptSync(String(password || ""), salt, 64);
        const ok = cuenta && crypto.timingSafeEqual(calc, Buffer.from(cuenta.hash, "hex"));
        if (!ok) return json(res, 401, { error: "Usuario o contraseña incorrectos." });
        const user = usuarioDe(cuenta);
        if (!user) return json(res, 503, { error: "Tu cuenta aún no está enlazada con tu carpeta. Avisa al despacho." });
        const t = crypto.randomBytes(32).toString("hex");
        sessions.set(t, { usuario: cuenta.usuario, expires: Date.now() + TTL }); guardar();
        // Se cierra a la vez cualquier sesión del despacho de este navegador.
        res.setHeader("Set-Cookie", [cookie(t, TTL / 1000), "app_am_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"]);
        json(res, 200, { user });
      }).catch(() => json(res, 400, { error: "No se pudo iniciar sesión." }));
      return true;
    }
    const actual = sesion(req);
    if (!actual) return false;
    const { t, s, user } = actual, carpeta = user.client;
    // Inicio de sesión del despacho en este navegador: la sesión de cliente se cierra.
    if (requestPath === "/api/auth/login") { sessions.delete(t); guardar(); return false; }
    if (requestPath === "/api/auth/status" && req.method === "GET") {
      if (s.expires - Date.now() < TTL - 24 * 60 * 60 * 1000) { s.expires = Date.now() + TTL; guardar(); }
      json(res, 200, { user, needsSetup: false, users: [] }, { "Set-Cookie": cookie(t, TTL / 1000) });
      return true;
    }
    if (requestPath === "/api/auth/logout" && req.method === "POST") {
      sessions.delete(t); guardar();
      json(res, 200, { ok: true }, { "Set-Cookie": cookie("", 0) });
      return true;
    }
    if (requestPath === "/api/version" && req.method === "GET") return false;
    const url = new URL(req.url, "http://localhost");
    if (["/api/webdav/list", "/api/webdav/stat", "/api/webdav/file"].includes(requestPath) && req.method === "GET") {
      if (!rutaPropia(url.searchParams.get("path"), carpeta)) { json(res, 403, { error: "Solo puedes ver los documentos de tu empresa." }); return true; }
      req.ppCliente = user; return false;
    }
    if (requestPath === "/api/metadata/clients" && req.method === "GET") {
      json(res, 200, [user.ficha]);
      return true;
    }
    if (requestPath === "/api/client-chat/messages" && req.method === "GET") {
      url.searchParams.set("client", carpeta); req.url = url.pathname + url.search;
      req.ppCliente = user; return false;
    }
    if (["/api/client-chat/messages", "/api/client-chat/attachments", "/api/client-chat/read", "/api/cliente/documentos"].includes(requestPath) && req.method === "POST") {
      req.ppForzar = { client: carpeta }; req.ppCliente = user; return false;
    }
    req.resume();
    json(res, 403, { error: "Esta parte es solo para el despacho." });
    return true;
  };
};
