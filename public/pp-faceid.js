/* PP · Face ID (o Touch ID) opcional en la app de iPhone.
   - La sesión sigue abierta como siempre; si el cliente lo activa, cada 30 días la app le pide Face ID al abrirse.
   - Se ofrece una vez, después de crear su contraseña, y se puede activar o quitar en Mi perfil › Cuenta.
   - Los datos de la cara los guarda el iPhone (Apple); la app solo recibe «sí» o «no». ProPymes nunca los recibe.
   Componente nativo: @aparajita/capacitor-biometric-auth (plugin «BiometricAuthNative»). En el navegador no hace nada. */
(() => {
  "use strict";
  if (window.__ppFaceId) return; window.__ppFaceId = true;
  const Cap = window.Capacitor;
  if (!Cap?.isNativePlatform?.()) return;
  const BIO = () => Cap.Plugins?.BiometricAuthNative;
  const PERIODO = 30 * 24 * 60 * 60 * 1000;
  const CLAVE = "ppFaceId";
  const usuario = () => { try { return signedInUser || null; } catch { return null; } };
  const quien = () => { const u = usuario(); return u && u.role === "cliente" ? String(u.id || u.usuario || u.client || "") : ""; };
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || "{}") || {}; } catch { return {}; } };
  const guardar = d => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch {} };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let tipo = null; // { disponible, nombre: "Face ID" | "Touch ID" }
  async function comprobar() {
    if (tipo) return tipo;
    try { const r = await BIO()?.checkBiometry(); tipo = { disponible: !!r?.isAvailable, nombre: r?.biometryType === 1 ? "Touch ID" : "Face ID" }; }
    catch { tipo = { disponible: false, nombre: "Face ID" }; }
    return tipo;
  }
  async function verificar(motivo) {
    await BIO().internalAuthenticate({ reason: motivo, cancelTitle: "Cancelar", allowDeviceCredential: true, iosFallbackTitle: "Usar código" });
  }
  // Face ID correcto en este móvil: renueva su confianza en el servidor (así no se le pide el código por correo).
  const renovar = () => fetch("/api/pp-cliente/dispositivo/renovar", { method: "POST", credentials: "same-origin" }).catch(() => {});
  const ICONO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9v1.5M15 9v1.5M12 9v4h-1M9.5 16c1.5 1 3.5 1 5 0"/></svg>';

  const css = document.createElement("style");
  css.textContent = `
.pfi-capa{position:fixed;inset:0;z-index:200000;display:flex;align-items:flex-end;justify-content:center;background:rgba(7,33,61,.5);font-family:Inter,system-ui,sans-serif}
.pfi-hoja{width:100%;max-width:520px;background:#fff;border-radius:26px 26px 0 0;padding:24px 22px calc(env(safe-area-inset-bottom,0px) + 22px);color:#07213d;text-align:center;animation:pfiSube .26s cubic-bezier(.2,.8,.2,1)}
@keyframes pfiSube{from{transform:translateY(100%)}to{transform:none}}
.pfi-ic{width:64px;height:64px;border-radius:20px;background:#07213d;color:#e9d6b6;display:grid;place-items:center;margin:0 auto 14px}.pfi-ic svg{width:34px;height:34px}
.pfi-hoja h3{margin:0 0 8px;font-size:20px}.pfi-hoja p{margin:0 0 12px;color:#475569;font-size:15px;line-height:1.5}
.pfi-priv{display:flex;gap:10px;text-align:left;background:#f4f8f5;border:1px solid #d5eadb;border-radius:14px;padding:12px 14px;margin:6px 0 18px;font-size:14px;line-height:1.45;color:#14532d}
.pfi-priv b{display:block;margin-bottom:2px}
.pfi-si{display:block;width:100%;padding:15px;border:0;border-radius:16px;background:#07213d;color:#fff;font:700 16px Inter,system-ui,sans-serif;cursor:pointer}
.pfi-no{display:block;width:100%;padding:13px;border:0;border-radius:16px;background:none;color:#475569;font:600 15px Inter,system-ui,sans-serif;margin-top:6px;cursor:pointer}
.pfi-err{color:#b91c1c;font-size:14px;min-height:1em;margin:10px 0 0}
.pfi-bloqueo{position:fixed;inset:0;z-index:200001;background:#0a243f;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif;color:#fff;text-align:center;padding:24px}
.pfi-bloqueo img{width:min(240px,60vw);margin:0 auto 34px;display:block}
.pfi-bloqueo .pfi-ic{background:rgba(233,214,182,.12)}
.pfi-bloqueo p{color:#d8c7a8;margin:0 0 22px;font-size:15px}
.pfi-bloqueo .pfi-si{background:#e9d6b6;color:#07213d;max-width:320px;margin:0 auto}
.pfi-bloqueo .pfi-no{color:#c7d2e0;max-width:320px;margin:8px auto 0}`;
  document.head.appendChild(css);

  const aviso = nombre => `<div class="pfi-priv"><span style="font-size:20px">🔒</span><span><b>Tus datos de ${esc(nombre)} los guarda tu iPhone.</b>ProPymes nunca los recibe ni los guarda: es Apple quien los protege dentro de tu móvil, y la app solo recibe un «sí» o «no».</span></div>`;

  // ---------- Activar (oferta tras crear la contraseña o desde el perfil) ----------
  function pedirActivar({ desdePerfil = false } = {}) {
    return new Promise(async resolve => {
      const t = await comprobar(); if (!t.disponible) return resolve(false);
      document.querySelector(".pfi-capa")?.remove();
      const capa = document.createElement("div"); capa.className = "pfi-capa";
      capa.innerHTML = `<div class="pfi-hoja" role="dialog" aria-modal="true"><div class="pfi-ic">${ICONO}</div>
        <h3>¿Quieres proteger la app con ${esc(t.nombre)}?</h3>
        <p>Seguirás con la sesión abierta. Cada 30 días, al abrir la app, te pediremos ${esc(t.nombre)} para comprobar que eres tú.</p>
        ${aviso(t.nombre)}
        <button type="button" class="pfi-si">Activar ${esc(t.nombre)}</button>
        <button type="button" class="pfi-no">${desdePerfil ? "Cancelar" : "Ahora no"}</button><p class="pfi-err"></p></div>`;
      document.body.appendChild(capa);
      const fin = v => { capa.remove(); resolve(v); };
      capa.querySelector(".pfi-no").onclick = () => fin(false);
      capa.querySelector(".pfi-si").onclick = async () => {
        try { await verificar(`Activar ${t.nombre} en ProPymes`); guardar({ on: true, usuario: quien(), ultima: Date.now() }); renovar(); fin(true); }
        catch (e) { if (e?.code !== "userCancel" && e?.code !== "appCancel") capa.querySelector(".pfi-err").textContent = `No se pudo activar ${t.nombre}. Inténtalo de nuevo.`; }
      };
    });
  }
  // Oferta una sola vez por usuario, cuando ya tiene su contraseña (no hay pantalla de crear contraseña abierta).
  async function ofrecer() {
    const id = quien(); if (!id) return;
    const u = usuario(); if (u.cambiarClave || document.querySelector(".ppf-clave,.pfi-capa,.pfi-bloqueo,.login2")) return;
    const d = leer(); if (d.on && d.usuario === id) return;
    const ofrecidos = (() => { try { return JSON.parse(localStorage.getItem("ppFaceIdOfrecido") || "[]"); } catch { return []; } })();
    if (ofrecidos.includes(id)) return;
    const t = await comprobar(); if (!t.disponible) return;
    try { localStorage.setItem("ppFaceIdOfrecido", JSON.stringify([...ofrecidos, id].slice(-10))); } catch {}
    pedirActivar();
  }

  // ---------- Bloqueo cada 30 días ----------
  let bloqueando = false;
  async function revisar() {
    const id = quien(), d = leer();
    if (!id || !d.on || d.usuario !== id || bloqueando) return;
    if (Date.now() - Number(d.ultima || 0) < PERIODO) { if (!usuario()?.dosPasos) renovar(); return; }
    const t = await comprobar();
    if (!t.disponible) return; // Face ID quitado del iPhone: no se puede pedir; la sesión sigue protegida por la contraseña
    bloqueando = true;
    const capa = document.createElement("div"); capa.className = "pfi-bloqueo";
    capa.innerHTML = `<div><img src="/splash-logo.png?v=pp7" alt="ProPymes"><div class="pfi-ic">${ICONO}</div><p>Por tu seguridad, confirma que eres tú.</p>
      <button type="button" class="pfi-si">Desbloquear con ${esc(t.nombre)}</button><button type="button" class="pfi-no">Entrar con mi contraseña</button></div>`;
    document.body.appendChild(capa);
    const abrir = async () => {
      try { await verificar("Desbloquear tu área de cliente"); guardar({ ...leer(), ultima: Date.now() }); renovar(); capa.remove(); bloqueando = false; } catch {}
    };
    capa.querySelector(".pfi-si").onclick = abrir;
    capa.querySelector(".pfi-no").onclick = async () => {
      try { await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }); } catch {}
      location.reload();
    };
    setTimeout(abrir, 400);
  }

  // ---------- Interruptor en Mi perfil › Cuenta ----------
  async function enPerfil() {
    const fila = document.querySelector(".ppf-card .ppf-cambiar");
    if (!fila || fila.parentElement.querySelector(".pfi-fila") || !quien()) return;
    const t = await comprobar(); if (!t.disponible || fila.parentElement.querySelector(".pfi-fila")) return;
    const d = leer(), on = d.on && d.usuario === quien();
    const l = document.createElement("label"); l.className = "ppf-row pfi-fila";
    l.innerHTML = `<span class="ppf-ic">${ICONO}</span><span class="ppf-tx"><strong>${esc(t.nombre)}</strong><small>Se pide al abrir la app cada 30 días. Tus datos los guarda el iPhone.</small></span><input class="ppf-sw" type="checkbox"${on ? " checked" : ""}>`;
    fila.after(l);
    const sw = l.querySelector("input");
    sw.addEventListener("change", async () => {
      if (sw.checked) { sw.checked = false; if (await pedirActivar({ desdePerfil: true })) sw.checked = true; }
      else if (confirm(`¿Quitar ${t.nombre}? La app seguirá con la sesión abierta sin pedírtelo.`)) guardar({ on: false });
      else sw.checked = true;
    });
  }

  let ultimoUsuario = "";
  setInterval(() => {
    const id = quien();
    if (id !== ultimoUsuario) { ultimoUsuario = id; if (id) { revisar(); setTimeout(ofrecer, 1500); } }
    else if (id) ofrecer();
    enPerfil();
  }, 1200);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) revisar(); });
  Cap.Plugins?.App?.addListener?.("resume", () => revisar());
})();
