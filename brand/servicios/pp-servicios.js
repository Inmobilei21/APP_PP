// ProPymes · aviso "Servicio no contratado" del área de cliente.
// Con la imagen de ProPymes: presentaciones PDF propias y "Más información" abre, en la
// misma ventana, un formulario (nombre, servicio, correo y teléfono opcional) que llega
// al asesor como mensaje del cliente.
// Se usa en APP_PP (atributo data-siempre: todos los clientes salvo los de Molinero) y en
// APP.AM (solo cuando el cliente es de ProPymes: body.pp-propymes).
(() => {
  const BASE = "/propymes/servicios/";
  const ADVISOR = "alvaro";
  const always = document.currentScript?.hasAttribute("data-siempre");
  const active = () => always ? !document.body.classList.contains("pp-molinero") : document.body.classList.contains("pp-propymes");
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, PHONE = /^[+\d][\d\s().-]{5,19}$/;

  // Sustituye un botón por una copia sin los eventos originales.
  function swap(root, selector, handler) {
    const button = root.querySelector(selector);
    if (!button) return null;
    const fresh = button.cloneNode(true);
    fresh.addEventListener("click", handler);
    button.replaceWith(fresh);
    return fresh;
  }

  function download(service) {
    const name = clientServicePdfNames[service];
    if (!name) return downloadClientServicePdf(service);
    // En el móvil: vista previa de la presentación con botones Descargar y Compartir
    if (window.abrirPresentacionServicio && window.esMovilPresentacion?.())
      return window.abrirPresentacionServicio(service, { pdfUrl: `${BASE}pdf/${name}`, imgBase: `${BASE}img/` });
    const link = document.createElement("a");
    link.href = `${BASE}pdf/${name}`; link.download = name;
    document.body.appendChild(link); link.click(); link.remove();
  }

  function showForm(overlay, service) {
    const body = overlay.querySelector(".client-unavailable-body");
    const eyebrow = overlay.querySelector(".client-unavailable-card>header small");
    if (!body) return;
    if (eyebrow) eyebrow.textContent = "Solicitar información";
    body.classList.add("pp-srv-body");
    body.innerHTML = `<form class="pp-srv-form" novalidate>
      <div class="pp-srv-intro"><h2>Más información</h2><p>Déjanos tus datos y te contamos, sin compromiso, cómo podemos ayudarte.</p></div>
      <label><span>Nombre</span><input name="nombre" autocomplete="name" maxlength="80" required value="${escapeHtml(clientPreviewName || "")}"></label>
      <label><span>Servicio</span><input name="servicio" value="${escapeHtml(service)}" readonly tabindex="-1"></label>
      <label><span>Correo electrónico <em>obligatorio</em></span><input name="correo" type="email" inputmode="email" autocomplete="email" maxlength="120" required placeholder="nombre@empresa.es"></label>
      <label><span>Teléfono <em>opcional</em></span><input name="telefono" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="600 000 000"></label>
      <p class="pp-srv-error" role="alert" hidden></p>
      <button class="client-unavailable-primary" type="submit">Enviar solicitud</button>
      <button class="client-unavailable-secondary" type="button" data-pp-srv-back>Volver</button>
    </form>`;
    const form = body.querySelector("form"), error = form.querySelector(".pp-srv-error");
    form.querySelector("[data-pp-srv-back]").addEventListener("click", () => openClientUnavailable(service));
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const value = key => form.elements[key].value.trim();
      const nombre = value("nombre"), correo = value("correo"), telefono = value("telefono");
      const problem = !nombre ? ["nombre", "Escribe tu nombre."]
        : !EMAIL.test(correo) ? ["correo", "Escribe un correo electrónico válido."]
        : telefono && !PHONE.test(telefono) ? ["telefono", "Revisa el teléfono o déjalo en blanco."] : null;
      form.querySelectorAll("[aria-invalid]").forEach(input => input.removeAttribute("aria-invalid"));
      if (problem) {
        form.elements[problem[0]].setAttribute("aria-invalid", "true"); form.elements[problem[0]].focus();
        error.textContent = problem[1]; error.hidden = false; return;
      }
      error.hidden = true;
      const submit = form.querySelector("[type=submit]"); submit.disabled = true; submit.textContent = "Enviando…";
      const text = `Solicitud de información · ${service} — Nombre: ${nombre} · Correo: ${correo} · Teléfono: ${telefono || "no indicado"}`;
      try {
        await apiJson("/api/client-chat/messages", { method: "POST", body: JSON.stringify({ client: clientPreviewName, recipientId: ADVISOR, text }) });
        showThanks(overlay, service, nombre, correo);
      } catch {
        submit.disabled = false; submit.textContent = "Enviar solicitud";
        error.textContent = "No se pudo enviar la solicitud. Inténtalo de nuevo o habla con un asesor."; error.hidden = false;
      }
    });
    setTimeout(() => form.elements[form.elements.nombre.value ? "correo" : "nombre"].focus(), 60);
  }

  function showThanks(overlay, service, nombre, correo) {
    const body = overlay.querySelector(".client-unavailable-body");
    body.innerHTML = `<div class="pp-srv-done pp-srv-gracias"><img src="${BASE}logo.png" alt="ProPymes Asesores"><span aria-hidden="true">✓</span><h2>¡Muchas gracias por su mensaje!</h2>
      <p>Hemos recibido su solicitud sobre <strong>${escapeHtml(service)}</strong>. Pronto le contactaremos en <strong>${escapeHtml(correo)}</strong>.</p>
      <button class="client-unavailable-primary" type="button">Cerrar</button></div>`;
    body.querySelector("button").addEventListener("click", () => overlay.remove());
    body.querySelector("button").focus();
  }

  // «Reservar una cita»: el calendario de Cal.com de la web (primera consulta), dentro de la misma ventana.
  const CAL = "propymesasesores/primera-consulta";
  function cargarCal() {
    if (window.Cal?.ns?.citaApp) return window.Cal;
    (function (C, A, L) {
      const p = (a, ar) => a.q.push(ar), d = C.document;
      C.Cal = C.Cal || function () {
        const cal = C.Cal, ar = arguments;
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; }
        if (ar[0] === L) {
          const api = function () { p(api, arguments); }, ns = ar[1];
          api.q = api.q || [];
          if (typeof ns === "string") { cal.ns[ns] = cal.ns[ns] || api; p(cal.ns[ns], ar); p(cal, ["initNamespace", ns]); } else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, "https://app.cal.com/embed/embed.js", "init");
    window.Cal("init", "citaApp", { origin: "https://cal.com" });
    return window.Cal;
  }
  function showCita(overlay, service) {
    const body = overlay.querySelector(".client-unavailable-body");
    const eyebrow = overlay.querySelector(".client-unavailable-card>header small");
    if (eyebrow) eyebrow.textContent = "Reservar una cita";
    const id = `cal-app-${Date.now()}`;
    body.innerHTML = `<div class="pp-srv-intro"><h2>Elige día y hora</h2><p>Primera consulta sin compromiso sobre ${service}. Te confirmamos la cita por correo.</p></div>
      <div id="${id}" class="pp-cal"><p class="pp-cal-cargando">Cargando el calendario…</p></div>
      <button class="client-unavailable-secondary" type="button" data-pp-srv-back>Volver</button>`;
    body.querySelector("[data-pp-srv-back]").addEventListener("click", () => openClientUnavailable(service));
    const Cal = cargarCal();
    let nombre = ""; try { nombre = signedInUser?.name || ""; } catch {}
    Cal.ns.citaApp("inline", { elementOrSelector: `#${id}`, calLink: CAL, config: { layout: "month_view", theme: "light", name: nombre, notes: `Servicio: ${service} (desde la app de clientes)` } });
    Cal.ns.citaApp("ui", { theme: "light", hideEventTypeDetails: true, layout: "month_view", cssVarsPerTheme: { light: { "cal-brand": "#07213d" } } });
    Cal.ns.citaApp("on", { action: "linkReady", callback: () => body.querySelector(".pp-cal-cargando")?.remove() });
  }
  if (!document.querySelector("#pp-cal-css")) {
    const st = document.createElement("style"); st.id = "pp-cal-css";
    st.textContent = `.pp-cal{width:100%;align-self:stretch;box-sizing:border-box;min-height:460px;margin:6px 0 12px;border-radius:16px;overflow:auto;background:#fff}.pp-cal-cargando{padding:40px 10px;text-align:center;color:#8a7356}
.client-unavailable-overlay .pp-srv-cita{display:flex;align-items:center;justify-content:center;gap:8px}.client-unavailable-overlay .pp-srv-cita svg{width:18px;height:18px;flex:none}`;
    document.head.appendChild(st);
  }

  const base = window.openClientUnavailable;
  if (typeof base !== "function") return;
  window.openClientUnavailable = function (service) {
    const result = base.apply(this, arguments);
    if (!active()) return result;
    const overlay = document.querySelector(".client-unavailable-overlay");
    if (!overlay) return result;
    overlay.classList.add("pp-srv");
    const header = overlay.querySelector(".client-unavailable-card>header");
    if (header && !header.querySelector(".pp-srv-logo")) header.insertAdjacentHTML("afterbegin", `<img class="pp-srv-logo" src="${BASE}logo.png" alt="ProPymes Asesores">`);
    swap(overlay, "[data-download-client-service]", () => download(service));
    const more = swap(overlay, "[data-request-client-service]", () => showForm(overlay, service));
    if (more) {
      more.textContent = "Más información";
      if (!overlay.querySelector(".pp-srv-cita")) {
        const cita = document.createElement("button");
        cita.type = "button"; cita.className = "client-unavailable-primary pp-srv-cita";
        cita.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>Reservar una cita';
        cita.addEventListener("click", () => showCita(overlay, service));
        more.before(cita);
      }
    }
    return result;
  };
})();
