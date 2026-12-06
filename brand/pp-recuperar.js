/* PP · «He olvidado mi contraseña».
   1) En la pantalla de acceso, enlace bajo «Entrar» → el cliente escribe su correo y le llega un enlace.
   2) El enlace (https://app.propymesasesores.es/recuperar?t=…) abre la app del iPhone (enlace universal) o, si no,
      la misma pantalla en el navegador: escribe la contraseña nueva dos veces y ya puede entrar.
   Servidor: pp-cuentas-cliente.js (/api/pp-cliente/recuperar…); el correo lo manda la app del despacho. */
(() => {
  "use strict";
  if (window.__ppRecuperar) return; window.__ppRecuperar = true;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const post = async (url, body) => {
    const r = await fetch(url, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "No se pudo completar."); return d;
  };
  const css = document.createElement("style");
  css.textContent = `
.prc-enlace{display:block;margin:14px auto 0;padding:8px 10px;border:0;background:none;color:#94713e;font:600 14px Inter,system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
html:has(.login2) body>#prc-capa.prc.prc.prc,html body>#prc-capa.prc.prc.prc{visibility:visible!important}
.prc{position:fixed;inset:0;z-index:200003;background:linear-gradient(160deg,#0a243f,#07213d);display:grid;place-items:center;padding:24px;font-family:Inter,system-ui,sans-serif;color:#fff;overflow:auto}
.prc>div{width:100%;max-width:380px;text-align:center}.prc img{width:min(200px,55vw);margin:0 auto 26px;display:block}
.prc h2{margin:0 0 8px;font-size:22px}.prc p{margin:0 0 18px;color:#d8c7a8;font-size:15px;line-height:1.5}
.prc label{display:block;text-align:left;font-size:13px;font-weight:700;color:#e9d6b6;margin:0 0 6px}
.prc input{width:100%;box-sizing:border-box;padding:14px;border-radius:14px;border:2px solid rgba(233,214,182,.3);background:rgba(255,255,255,.06);color:#fff;font:16px Inter,system-ui,sans-serif;outline:none;margin-bottom:14px}
.prc input:focus{border-color:#e9d6b6}
.prc .prc-si{display:block;width:100%;padding:16px;border:0;border-radius:16px;background:#e9d6b6;color:#07213d;font:700 16px Inter,system-ui,sans-serif;cursor:pointer}.prc .prc-si:disabled{opacity:.6}
.prc .prc-no{display:block;width:100%;margin-top:10px;padding:10px;border:0;background:none;color:#c7d2e0;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}
.prc .prc-msg{min-height:1.2em;font-size:14px;margin:12px 0 0;color:#fca5a5}.prc .prc-ok{color:#86efac}
.prc .ok{width:70px;height:70px;border-radius:50%;background:rgba(134,239,172,.15);color:#86efac;display:grid;place-items:center;font-size:36px;margin:0 auto 16px}`;
  document.head.appendChild(css);
  const LOGO = '<img src="/splash-logo.png?v=pp7" alt="ProPymes">';
  function capa(html) { document.querySelector(".prc")?.remove(); const w = document.createElement("div"); w.className = "prc"; w.id = "prc-capa"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.innerHTML = `<div>${LOGO}${html}</div>`; document.body.appendChild(w); return w; }

  // ---------- 1) Pedir el enlace ----------
  function pedirEnlace() {
    const correoLogin = document.querySelector(".login2 input[name=username]")?.value || "";
    const w = capa(`<h2>¿Has olvidado tu contraseña?</h2><p>Escribe el correo con el que entras en la app y te enviaremos un enlace para crear una nueva.</p>
      <label for="prcCorreo">Correo electrónico</label><input id="prcCorreo" type="email" inputmode="email" autocomplete="email" value="${esc(/@/.test(correoLogin) ? correoLogin : "")}" placeholder="tu@correo.com">
      <button type="button" class="prc-si">Enviar enlace</button><p class="prc-msg" role="status"></p><button type="button" class="prc-no">Volver</button>`);
    const input = w.querySelector("input"), boton = w.querySelector(".prc-si"), msg = w.querySelector(".prc-msg");
    setTimeout(() => input.focus(), 250);
    w.querySelector(".prc-no").onclick = () => w.remove();
    const enviar = async () => {
      msg.className = "prc-msg"; msg.textContent = "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) { msg.textContent = "Escribe un correo válido."; return; }
      boton.disabled = true; boton.textContent = "Enviando…";
      try {
        const d = await post("/api/pp-cliente/recuperar", { correo: input.value.trim() });
        w.querySelector("div").innerHTML = `${LOGO}<div class="ok">✉</div><h2>Revisa tu correo</h2><p>${esc(d.mensaje)}</p><p>El enlace caduca en 30 minutos.</p><button type="button" class="prc-si">Volver a entrar</button>`;
        w.querySelector(".prc-si").onclick = () => w.remove();
      } catch (e) { msg.textContent = e.message; boton.disabled = false; boton.textContent = "Enviar enlace"; }
    };
    boton.onclick = enviar; input.addEventListener("keydown", e => { if (e.key === "Enter") enviar(); });
  }
  // El enlace «¿Olvidaste la contraseña?» que ya tiene la pantalla de acceso abre ahora la recuperación por correo.
  document.addEventListener("click", e => {
    const b = e.target.closest?.(".login2 .l2-olvido");
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation(); pedirEnlace();
  }, true);
  setInterval(() => { const a = document.querySelector(".login2 .l2-ayuda"); if (a && !a.dataset.prc) { a.dataset.prc = "1"; a.hidden = true; } }, 500);

  // ---------- 2) Crear la contraseña nueva desde el enlace ----------
  async function nuevaContrasena(token) {
    const w = capa(`<h2>Comprobando el enlace…</h2>`);
    let estado = { valido: false };
    try { estado = await (await fetch(`/api/pp-cliente/recuperar/estado?t=${encodeURIComponent(token)}`, { credentials: "same-origin" })).json(); } catch {}
    const salir = () => { history.replaceState(null, "", "/"); w.remove(); location.href = "/"; };
    if (!estado.valido) {
      w.querySelector("div").innerHTML = `${LOGO}<h2>Enlace caducado</h2><p>Este enlace ya no sirve: caduca a los 30 minutos y solo se puede usar una vez. Pide uno nuevo desde «He olvidado mi contraseña».</p><button type="button" class="prc-si">Ir a la pantalla de acceso</button>`;
      w.querySelector(".prc-si").onclick = salir; return;
    }
    w.querySelector("div").innerHTML = `${LOGO}<h2>Crea tu contraseña nueva</h2><p>Para ${esc(estado.correo)}. Mínimo 8 caracteres.</p>
      <label for="prcN">Contraseña nueva</label><input id="prcN" type="password" autocomplete="new-password">
      <label for="prcR">Repite la contraseña</label><input id="prcR" type="password" autocomplete="new-password">
      <button type="button" class="prc-si">Guardar contraseña</button><p class="prc-msg" role="status"></p><button type="button" class="prc-no">Cancelar</button>`;
    const n = w.querySelector("#prcN"), r = w.querySelector("#prcR"), boton = w.querySelector(".prc-si"), msg = w.querySelector(".prc-msg");
    setTimeout(() => n.focus(), 250);
    w.querySelector(".prc-no").onclick = salir;
    boton.onclick = async () => {
      msg.className = "prc-msg"; msg.textContent = "";
      if (n.value.length < 8) { msg.textContent = "La contraseña debe tener al menos 8 caracteres."; return; }
      if (n.value !== r.value) { msg.textContent = "Las dos contraseñas no coinciden."; return; }
      boton.disabled = true; boton.textContent = "Guardando…";
      try {
        await post("/api/pp-cliente/recuperar/confirmar", { t: token, nueva: n.value });
        w.querySelector("div").innerHTML = `${LOGO}<div class="ok">✓</div><h2>Contraseña cambiada</h2><p>Ya puedes entrar con tu correo y tu contraseña nueva.</p><button type="button" class="prc-si">Entrar</button>`;
        w.querySelector(".prc-si").onclick = salir;
      } catch (e) { msg.textContent = e.message; boton.disabled = false; boton.textContent = "Guardar contraseña"; }
    };
  }
  const desdeUrl = url => { try { const u = new URL(url, location.origin); if (u.pathname.replace(/\/+$/, "") === "/recuperar" && /^[0-9a-f]{64}$/.test(u.searchParams.get("t") || "")) return u.searchParams.get("t"); } catch {} return ""; };
  const inicial = desdeUrl(location.href);
  if (inicial) setTimeout(() => nuevaContrasena(inicial), 600);
  // En la app del iPhone: el enlace universal llega por el componente App (appUrlOpen).
  try { window.Capacitor?.Plugins?.App?.addListener?.("appUrlOpen", e => { const t = desdeUrl(e?.url || ""); if (t) nuevaContrasena(t); }); } catch {}
  // Si la app estaba cerrada, el enlace con el que se abrió se lee al arrancar.
  try { window.Capacitor?.Plugins?.App?.getLaunchUrl?.().then(r => { const t = desdeUrl(r?.url || ""); if (t && t !== inicial && !document.querySelector(".prc")) nuevaContrasena(t); }).catch(() => {}); } catch {}
})();
