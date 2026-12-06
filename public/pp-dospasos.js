/* PP · Verificación en dos pasos: pantalla para escribir el código de 6 cifras que llega al correo.
   Sale cuando el servidor marca la sesión como pendiente (móvil que no es de confianza y sin Face ID que lo renueve).
   Tras verificar, este móvil queda de confianza 30 días. Servidor: pp-cuentas-cliente.js (/api/pp-cliente/codigo…). */
(() => {
  "use strict";
  if (window.__ppDosPasos) return; window.__ppDosPasos = true;
  const usuario = () => { try { return signedInUser || null; } catch { return null; } };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const api = async (url, body) => {
    const r = await fetch(url, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
    const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || "No se pudo completar."); return d;
  };
  const css = document.createElement("style");
  css.textContent = `
.pdp{position:fixed;inset:0;z-index:200002;background:linear-gradient(160deg,#0a243f,#07213d);display:grid;place-items:center;padding:24px;font-family:Inter,system-ui,sans-serif;color:#fff;text-align:center}
.pdp>div{width:100%;max-width:380px}.pdp img{width:min(200px,55vw);margin:0 auto 28px;display:block}
.pdp h2{margin:0 0 8px;font-size:22px}.pdp p{margin:0 0 20px;color:#d8c7a8;font-size:15px;line-height:1.5}
.pdp input{width:100%;box-sizing:border-box;padding:16px;border-radius:16px;border:2px solid rgba(233,214,182,.35);background:rgba(255,255,255,.06);color:#fff;font:700 30px/1 Inter,system-ui,sans-serif;letter-spacing:12px;text-align:center;outline:none}
.pdp input:focus{border-color:#e9d6b6}
.pdp .pdp-si{display:block;width:100%;margin-top:16px;padding:16px;border:0;border-radius:16px;background:#e9d6b6;color:#07213d;font:700 16px Inter,system-ui,sans-serif;cursor:pointer}.pdp .pdp-si:disabled{opacity:.6}
.pdp .pdp-txt{display:block;width:100%;margin-top:10px;padding:10px;border:0;background:none;color:#c7d2e0;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}.pdp .pdp-txt:disabled{opacity:.5}
.pdp .pdp-err{min-height:1.2em;color:#fca5a5;font-size:14px;margin:12px 0 0}.pdp .pdp-ok{color:#86efac}`;
  document.head.appendChild(css);

  function pantalla(u) {
    if (document.querySelector(".pdp")) return;
    const w = document.createElement("div"); w.className = "pdp"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
    w.innerHTML = `<div><img src="/splash-logo.png?v=pp7" alt="ProPymes"><h2>Comprueba tu correo</h2>
      <p>Por tu seguridad, te hemos enviado un código de 6 cifras a <b style="color:#fff">${esc(u.correoOculto || "tu correo")}</b>. Escríbelo aquí:</p>
      <input inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="······" aria-label="Código de 6 cifras">
      <button type="button" class="pdp-si">Verificar</button>
      <p class="pdp-err" role="status"></p>
      <button type="button" class="pdp-txt" data-reenviar>Enviar otro código</button>
      <button type="button" class="pdp-txt" data-salir>Cerrar sesión</button></div>`;
    document.body.appendChild(w);
    const input = w.querySelector("input"), boton = w.querySelector(".pdp-si"), err = w.querySelector(".pdp-err"), reenviar = w.querySelector("[data-reenviar]");
    setTimeout(() => input.focus(), 300);
    const verificar = async () => {
      const codigo = input.value.replace(/\D/g, "");
      if (codigo.length !== 6) { err.className = "pdp-err"; err.textContent = "El código tiene 6 cifras."; return; }
      boton.disabled = true; boton.textContent = "Comprobando…"; err.textContent = "";
      try { await api("/api/pp-cliente/codigo", { codigo }); err.className = "pdp-err pdp-ok"; err.textContent = "✓ Verificado"; setTimeout(() => location.reload(), 500); }
      catch (e) { err.className = "pdp-err"; err.textContent = e.message; boton.disabled = false; boton.textContent = "Verificar"; input.select(); }
    };
    input.addEventListener("input", () => { input.value = input.value.replace(/\D/g, "").slice(0, 6); if (input.value.length === 6) verificar(); });
    boton.addEventListener("click", verificar);
    reenviar.addEventListener("click", async () => {
      reenviar.disabled = true;
      try { await api("/api/pp-cliente/codigo/reenviar"); err.className = "pdp-err pdp-ok"; err.textContent = "Te hemos enviado un código nuevo."; }
      catch (e) { err.className = "pdp-err"; err.textContent = e.message; }
      setTimeout(() => { reenviar.disabled = false; }, 60000);
    });
    w.querySelector("[data-salir]").addEventListener("click", async () => {
      try { await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }); } catch {}
      location.reload();
    });
  }
  setInterval(() => { const u = usuario(); if (u && u.role === "cliente" && u.dosPasos === "pendiente") pantalla(u); }, 400);
})();
