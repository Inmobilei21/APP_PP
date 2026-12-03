// PP · Cuentas de cliente: acceso real de un cliente (empresa) a SU área, separado de las cuentas del despacho.
// Las crea el despacho desde Gestión › Usuarios clientes (APP.AM → /api/puente/cuentas-cliente) y se guardan en
// DATA_DIR/pp-cuentas.json. También se pueden poner a mano en la variable PP_CUENTAS_CLIENTE, sin contraseñas en claro:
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

// Perfil del cliente: foto (se guarda también en su carpeta como «.foto-perfil.jpg», que ve la app del despacho)
// y avisos que quiere recibir en el móvil: blog, declaraciones presentadas, chat y plazos.
// Avisos que no se pueden desactivar (documentos importantes para firmar).
const SIEMPRE = { firmas: "Documentos para firmar" };
const AVISOS = { blog: "Artículos del blog", declaraciones: "Declaraciones presentadas", chat: "Mensajes del despacho", plazos: "Plazos y vencimientos" };
// Vencimientos trimestrales y Renta: aviso 5 días antes y el mismo día (9:00, hora de Madrid).
const PLAZOS = [
  { mes: 1, dia: 30, texto: "Declaraciones del 4.º trimestre y resúmenes anuales (303, 390, 130, 111, 115…)" },
  { mes: 4, dia: 20, texto: "Declaraciones del 1.er trimestre (303, 130, 111, 115…)" },
  { mes: 6, dia: 30, texto: "Declaración de la Renta" },
  { mes: 7, dia: 20, texto: "Declaraciones del 2.º trimestre (303, 130, 111, 115…)" },
  { mes: 10, dia: 20, texto: "Declaraciones del 3.er trimestre (303, 130, 111, 115…)" }
];

module.exports = function createCuentasCliente({ dataDirectory, loadMetadata, json, davRequest, push }) {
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

  // Cuentas: las de la variable PP_CUENTAS_CLIENTE y las que crea el despacho al invitar (pp-cuentas.json).
  // Campos: usuario (el correo de acceso), cliente (carpeta), despacho, salt, hash, provisional (debe cambiarla),
  // bloqueado, creado, ultimoAcceso.
  const cuentasFile = path.join(dataDirectory, "pp-cuentas.json");
  const valida = c => c && c.usuario && c.cliente && /^[0-9a-f]{32}$/.test(c.salt || "") && /^[0-9a-f]{128}$/.test(c.hash || "");
  const cuentasArchivo = () => { try { const l = JSON.parse(fs.readFileSync(cuentasFile, "utf8")); return Array.isArray(l) ? l.filter(valida) : []; } catch { return []; } };
  const guardarCuentas = l => { fs.mkdirSync(dataDirectory, { recursive: true }); const tmp = `${cuentasFile}.tmp`; fs.writeFileSync(tmp, JSON.stringify(l, null, 1), { mode: 0o600 }); fs.renameSync(tmp, cuentasFile); };
  function cuentas() {
    let env = [];
    try { const l = JSON.parse(process.env.PP_CUENTAS_CLIENTE || "[]"); env = (Array.isArray(l) ? l : []).filter(valida); }
    catch { console.warn("[cuentas-cliente] PP_CUENTAS_CLIENTE no es un JSON válido"); }
    const archivo = cuentasArchivo(), usados = new Set(archivo.map(c => norma(c.usuario)));
    return [...archivo, ...env.filter(c => !usados.has(norma(c.usuario)))];
  }
  // Cambia (o crea en el archivo, si venía de la variable) la cuenta de ese usuario.
  function actualizarCuenta(usuario, cambios) {
    const l = cuentasArchivo(), i = l.findIndex(c => norma(c.usuario) === norma(usuario));
    if (i >= 0) Object.assign(l[i], cambios);
    else { const base = cuentas().find(c => norma(c.usuario) === norma(usuario)); if (!base) return; l.push({ ...base, ...cambios }); }
    guardarCuentas(l);
  }
  const hashDe = (clave, salt = crypto.randomBytes(16).toString("hex")) => ({ salt, hash: crypto.scryptSync(String(clave), salt, 64).toString("hex") });
  // Contraseña provisional legible (sin 0/O, 1/l/I): 4 letras, 4 números y 2 letras.
  function provisional() {
    const L = "abcdefghjkmnpqrstuvwxyz", N = "23456789", r = (set, n) => Array.from(crypto.randomBytes(n), b => set[b % set.length]).join("");
    return `${r(L, 4)}-${r(N, 4)}-${r(L, 2)}`;
  }
  const cerrarSesionesDe = usuario => { let c = false; for (const [k, v] of sessions) if (norma(v.usuario) === norma(usuario)) { sessions.delete(k); c = true; } if (c) guardar(); };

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
    return { id: `cliente:${norma(cuenta.usuario).replace(/ /g, "")}`, name: c.name || carpeta, role: "cliente", client: carpeta, ficha: c, usuario: cuenta.usuario, cambiarClave: Boolean(cuenta.provisional), passwordSet: true };
  }
  function sesion(req) {
    const t = token(req), s = t && sessions.get(t);
    if (!s) return null;
    if (s.expires < Date.now()) { sessions.delete(t); guardar(); return null; }
    const cuenta = cuentas().find(c => norma(c.usuario) === norma(s.usuario));
    const user = cuenta && !cuenta.bloqueado && usuarioDe(cuenta);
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
  // ---- Perfil: avisos y foto ----
  const perfilesFile = path.join(dataDirectory, "pp-cliente-perfiles.json");
  const fotosDir = path.join(dataDirectory, "pp-cliente-fotos");
  const perfiles = () => { try { return JSON.parse(fs.readFileSync(perfilesFile, "utf8")) || {}; } catch { return {}; } };
  const guardarPerfiles = d => { fs.mkdirSync(dataDirectory, { recursive: true }); const tmp = `${perfilesFile}.tmp`; fs.writeFileSync(tmp, JSON.stringify(d), { mode: 0o600 }); fs.renameSync(tmp, perfilesFile); };
  const avisosDe = id => ({ ...Object.fromEntries(Object.keys(AVISOS).map(k => [k, true])), ...((perfiles()[id] || {}).avisos || {}) });
  const fotoFile = id => path.join(fotosDir, id.replace(/[^a-z0-9]/gi, "_") + ".jpg");
  // Usuarios (cuentas de cliente) de una carpeta, o de todas si no se indica.
  const usuariosDe = carpeta => cuentas().map(usuarioDe).filter(u => u && (!carpeta || norma(u.client) === norma(carpeta)));
  function avisar(carpeta, tipo, { title, body, url = "/" } = {}) {
    if (!push || !(AVISOS[tipo] || SIEMPRE[tipo])) return 0;
    const ids = usuariosDe(carpeta).filter(u => SIEMPRE[tipo] || avisosDe(u.id)[tipo] !== false).map(u => u.id);
    if (ids.length) push.notify(ids, "clientes", { title, body, url, tag: `cliente-${tipo}` });
    return ids.length;
  }
  // Respuestas del despacho en el chat de un cliente (destinatario «client:<carpeta>») → al móvil de su cuenta.
  // Los avisos «clientes» para el equipo (documento enviado por un cliente…) van a la app de Asesoría Molinero,
  // que es donde trabaja el despacho, si el puente está configurado.
  if (push && !push.__cuentasCliente) {
    const original = push.notify.bind(push);
    push.notify = (userIds, type, payload = {}) => {
      const lista = [].concat(userIds).filter(Boolean), normales = lista.filter(i => !String(i).startsWith("client:"));
      const puente = String(process.env.PP_PUENTE_URL || "").replace(/\/+$/, ""), clave = String(process.env.PP_PUENTE_CLAVE || "");
      if (normales.length && type === "clientes" && puente && clave) {
        fetch(`${puente}/api/puente/aviso-despacho`, { method: "POST", headers: { "Content-Type": "application/json", "X-Clave": clave }, body: JSON.stringify({ titulo: payload.title, texto: payload.body }), signal: AbortSignal.timeout(10000) }).catch(() => {});
      } else if (normales.length) original(normales, type, payload);
      for (const i of lista.filter(i => String(i).startsWith("client:"))) avisar(String(i).slice(7), "chat", { title: `${payload.title || "Tu asesor"} te ha escrito`, body: payload.body, url: "/#ir=chat" });
    };
    push.__cuentasCliente = true;
  }
  // Plazos: comprobación cada hora; cada aviso se manda una sola vez.
  const plazosFile = path.join(dataDirectory, "pp-cliente-plazos.json");
  function revisarPlazos() {
    try {
      const ahora = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Madrid" }));
      if (ahora.getHours() < 9) return;
      let hechos = {}; try { hechos = JSON.parse(fs.readFileSync(plazosFile, "utf8")) || {}; } catch {}
      const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
      for (const p of PLAZOS) {
        const fecha = new Date(ahora.getFullYear(), p.mes - 1, p.dia), dias = Math.round((fecha - hoy) / 86400000);
        if (dias !== 5 && dias !== 0) continue;
        const clave = `${fecha.toISOString().slice(0, 10)}-${dias}`;
        if (hechos[clave]) continue;
        hechos[clave] = Date.now();
        const fechaTxt = fecha.toLocaleDateString("es-ES", { day: "numeric", month: "long" });
        avisar("", "plazos", { title: dias ? `Quedan 5 días · ${fechaTxt}` : `Hoy termina el plazo · ${fechaTxt}`, body: `${p.texto}. Si nos falta algún documento, envíanoslo desde la app.`, url: "/" });
      }
      fs.mkdirSync(dataDirectory, { recursive: true }); fs.writeFileSync(plazosFile, JSON.stringify(hechos));
    } catch (e) { console.warn("[cuentas-cliente] plazos:", e.message); }
  }
  setInterval(revisarPlazos, 60 * 60 * 1000).unref?.(); setTimeout(revisarPlazos, 30000).unref?.();
  const claveValida = req => {
    const clave = String(process.env.PP_PUENTE_CLAVE || ""), dada = Buffer.from(String(req.headers["x-clave"] || ""));
    return Boolean(clave) && dada.length === Buffer.byteLength(clave) && crypto.timingSafeEqual(dada, Buffer.from(clave));
  };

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
        if (cuenta.bloqueado) return json(res, 403, { error: "Tu acceso está desactivado. Ponte en contacto con el despacho." });
        const user = usuarioDe(cuenta);
        if (!user) return json(res, 503, { error: "Tu cuenta aún no está enlazada con tu carpeta. Avisa al despacho." });
        const t = crypto.randomBytes(32).toString("hex");
        sessions.set(t, { usuario: cuenta.usuario, expires: Date.now() + TTL }); guardar();
        try { actualizarCuenta(cuenta.usuario, { ultimoAcceso: new Date().toISOString() }); } catch {}
        // Se cierra a la vez cualquier sesión del despacho de este navegador.
        res.setHeader("Set-Cookie", [cookie(t, TTL / 1000), "app_am_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"]);
        json(res, 200, { user });
      }).catch(() => json(res, 400, { error: "No se pudo iniciar sesión." }));
      return true;
    }
    // Avisos que manda la app del despacho (blog publicado, declaración presentada…), con la clave del puente.
    if (requestPath === "/api/puente/avisos-clientes" && req.method === "POST") {
      if (!claveValida(req)) { req.resume(); json(res, 403, { error: "No autorizado." }); return true; }
      leer(req, 16 * 1024).then(input => {
        const tipo = String(input.tipo || ""), title = String(input.titulo || "").slice(0, 90), body = String(input.texto || "").slice(0, 160);
        if (!(AVISOS[tipo] || SIEMPRE[tipo]) || !title) return json(res, 400, { error: "Aviso no válido." });
        json(res, 200, { enviados: avisar(String(input.carpeta || ""), tipo, { title, body, url: String(input.url || "/").startsWith("/") ? String(input.url || "/") : "/" }) });
      }).catch(() => json(res, 400, { error: "Petición no válida." }));
      return true;
    }
    // Gestión de cuentas desde la app del despacho (Gestión › Usuarios clientes), con la clave del puente.
    //   invitar {carpeta, correo, despacho} → crea o rehace la cuenta con contraseña provisional (la devuelve para el correo)
    //   bloquear {carpeta, bloqueado} · estado → lista de cuentas (sin contraseñas)
    if (requestPath === "/api/puente/cuentas-cliente" && req.method === "POST") {
      if (!claveValida(req)) { req.resume(); json(res, 403, { error: "No autorizado." }); return true; }
      leer(req, 8 * 1024).then(input => {
        const accion = String(input.accion || ""), carpeta = String(input.carpeta || "").trim().slice(0, 200);
        if (accion === "estado") {
          return json(res, 200, cuentas().map(c => ({ carpeta: c.cliente, usuario: c.usuario, bloqueado: Boolean(c.bloqueado), provisional: Boolean(c.provisional), creado: c.creado || "", ultimoAcceso: c.ultimoAcceso || "" })));
        }
        if (!carpeta || /[\\/]|^\.+$/.test(carpeta)) return json(res, 400, { error: "Cliente no válido." });
        if (accion === "invitar") {
          const correo = String(input.correo || "").trim().toLowerCase().slice(0, 160);
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return json(res, 400, { error: "El correo de acceso no es válido." });
          if (cuentas().some(c => norma(c.usuario) === norma(correo) && norma(c.cliente) !== norma(carpeta))) return json(res, 409, { error: "Ese correo ya es el acceso de otro cliente." });
          const clave = provisional(), l = cuentasArchivo().filter(c => norma(c.cliente) !== norma(carpeta));
          l.push({ usuario: correo, cliente: carpeta, despacho: String(input.despacho || "ProPymes Asesores").slice(0, 60), ...hashDe(clave), provisional: true, bloqueado: false, creado: new Date().toISOString(), ultimoAcceso: "" });
          guardarCuentas(l);
          for (const c of cuentas()) if (norma(c.cliente) === norma(carpeta)) cerrarSesionesDe(c.usuario);
          return json(res, 200, { usuario: correo, password: clave });
        }
        if (accion === "bloquear") {
          const l = cuentasArchivo(); let n = 0;
          for (const c of l) if (norma(c.cliente) === norma(carpeta)) { c.bloqueado = Boolean(input.bloqueado); n++; if (c.bloqueado) cerrarSesionesDe(c.usuario); }
          if (!n) return json(res, 404, { error: "Este cliente aún no tiene cuenta. Invítalo primero." });
          guardarCuentas(l); return json(res, 200, { bloqueado: Boolean(input.bloqueado) });
        }
        json(res, 400, { error: "Acción no válida." });
      }).catch(() => json(res, 400, { error: "Petición no válida." }));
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
    if (requestPath === "/api/pp-cliente/perfil" && req.method === "GET") {
      const p = perfiles()[user.id] || {};
      json(res, 200, { avisos: avisosDe(user.id), tipos: AVISOS, foto: Boolean(p.foto), fotoAt: p.foto || 0, despacho: user.ficha?.office || "ProPymes Asesores" });
      return true;
    }
    if (requestPath === "/api/pp-cliente/clave" && req.method === "PUT") {
      leer(req).then(({ actual: vieja, nueva }) => {
        const cuenta = cuentas().find(c => norma(c.usuario) === norma(s.usuario));
        if (!cuenta || !crypto.timingSafeEqual(crypto.scryptSync(String(vieja || ""), cuenta.salt, 64), Buffer.from(cuenta.hash, "hex"))) return json(res, 400, { error: "La contraseña actual no es correcta." });
        nueva = String(nueva || "");
        if (nueva.length < 8 || nueva.length > 128) return json(res, 400, { error: "La contraseña nueva debe tener al menos 8 caracteres." });
        if (nueva === String(vieja)) return json(res, 400, { error: "La contraseña nueva debe ser distinta de la actual." });
        actualizarCuenta(cuenta.usuario, { ...hashDe(nueva), provisional: false });
        // Se cierran las demás sesiones de esta cuenta (otros dispositivos); esta sigue abierta.
        for (const [k, v] of sessions) if (k !== t && norma(v.usuario) === norma(cuenta.usuario)) sessions.delete(k);
        guardar();
        json(res, 200, { ok: true });
      }).catch(() => json(res, 400, { error: "No se pudo cambiar la contraseña." }));
      return true;
    }
    if (requestPath === "/api/pp-cliente/avisos" && req.method === "PUT") {
      leer(req).then(input => {
        const d = perfiles(), p = d[user.id] = d[user.id] || {}, avisos = avisosDe(user.id);
        for (const k of Object.keys(AVISOS)) if (typeof input[k] === "boolean") avisos[k] = input[k];
        p.avisos = avisos; guardarPerfiles(d); json(res, 200, { avisos });
      }).catch(() => json(res, 400, { error: "No se pudieron guardar los avisos." }));
      return true;
    }
    if (requestPath === "/api/pp-cliente/foto" && req.method === "GET") {
      fs.readFile(fotoFile(user.id), (err, buf) => {
        if (err) return json(res, 404, { error: "Sin foto." });
        res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=60" }); res.end(buf);
      });
      return true;
    }
    if (requestPath === "/api/pp-cliente/foto" && ["PUT", "DELETE"].includes(req.method)) {
      const borrar = req.method === "DELETE";
      (borrar ? (req.resume(), Promise.resolve({})) : leer(req, 1.5 * 1024 * 1024)).then(async input => {
        const buf = borrar ? null : Buffer.from(String(input.data || ""), "base64");
        if (!borrar && !(buf.length > 100 && buf[0] === 0xff && buf[1] === 0xd8)) return json(res, 415, { error: "La foto debe ser una imagen JPG." });
        if (!borrar && buf.length > 1024 * 1024) return json(res, 413, { error: "La foto es demasiado grande." });
        fs.mkdirSync(fotosDir, { recursive: true });
        if (borrar) fs.rmSync(fotoFile(user.id), { force: true }); else fs.writeFileSync(fotoFile(user.id), buf);
        const d = perfiles(), p = d[user.id] = d[user.id] || {}; p.foto = borrar ? 0 : Date.now(); guardarPerfiles(d);
        // Copia en su carpeta para que la vea el despacho (si falla, la foto queda igualmente en su perfil).
        if (davRequest) {
          const ruta = `CLIENTES/${carpeta}/.foto-perfil.jpg`;
          const op = borrar ? davRequest(ruta, { method: "DELETE" }) : davRequest(ruta, { method: "PUT", headers: { "Content-Type": "image/jpeg", "Content-Length": String(buf.length) }, body: buf });
          await op.catch(e => console.warn(`[cuentas-cliente] foto en la carpeta: ${e.status || e.message}`));
        }
        json(res, 200, { foto: !borrar, fotoAt: p.foto });
      }).catch(() => json(res, 400, { error: "No se pudo guardar la foto." }));
      return true;
    }
    // Notificaciones en el móvil (registro del dispositivo de la app nativa).
    if (requestPath === "/api/push/nativo" || requestPath === "/api/push/nativo/baja" || requestPath === "/api/push/config") {
      req.ppCliente = user; return false;
    }
    const url = new URL(req.url, "http://localhost");
    if (["/api/webdav/list", "/api/webdav/stat", "/api/webdav/file"].includes(requestPath) && req.method === "GET") {
      if (!rutaPropia(url.searchParams.get("path"), carpeta)) { json(res, 403, { error: "Solo puedes ver los documentos de tu empresa." }); return true; }
      req.ppCliente = user; return false;
    }
    if (requestPath === "/api/metadata/clients" && req.method === "GET") {
      json(res, 200, [user.ficha]);
      return true;
    }
    // Chat con el despacho: se lleva en la app de Asesoría Molinero (puente). Sin puente, en esta app.
    const esChat = (requestPath === "/api/client-chat/messages" && ["GET", "POST"].includes(req.method))
      || (requestPath === "/api/client-chat/unread" && req.method === "GET")
      || (["/api/client-chat/attachments", "/api/client-chat/read"].includes(requestPath) && req.method === "POST")
      || (requestPath.startsWith("/api/chat/attachments/") && req.method === "GET")
      || (requestPath.startsWith("/api/doc-notas") && ["GET", "POST", "DELETE"].includes(req.method))
      || (requestPath.startsWith("/api/firmas/") && ["GET", "POST"].includes(req.method));
    const puente = String(process.env.PP_PUENTE_URL || "").replace(/\/+$/, ""), clavePuente = String(process.env.PP_PUENTE_CLAVE || "");
    if (esChat && puente && clavePuente) {
      (async () => {
        const cuerpo = ["POST", "DELETE"].includes(req.method) ? await new Promise((ok, ko) => { const t = []; let n = 0; req.on("data", c => { n += c.length; if (n > 30 * 1024 * 1024) { ko(new Error("grande")); req.destroy(); } else t.push(c); }); req.on("end", () => ok(Buffer.concat(t))); req.on("error", ko); }) : undefined;
        const r = await fetch(puente + req.url, { method: req.method, body: cuerpo, signal: AbortSignal.timeout(60000),
          headers: { "X-Clave": clavePuente, "X-Pp-Cliente": encodeURIComponent(carpeta), ...(cuerpo ? { "Content-Type": req.headers["content-type"] || "application/json" } : {}) } });
        const datos = Buffer.from(await r.arrayBuffer()), cab = { "Content-Type": r.headers.get("content-type") || "application/json", "Cache-Control": "no-store" };
        if (r.headers.get("content-disposition")) cab["Content-Disposition"] = r.headers.get("content-disposition");
        res.writeHead(r.status, cab); res.end(datos);
      })().catch(e => { console.warn("[cuentas-cliente] chat por el puente:", e.message); if (!res.headersSent) json(res, 502, { error: "No se pudo conectar con el despacho. Inténtalo de nuevo." }); });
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
