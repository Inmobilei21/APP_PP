/* PP · Área de cliente: la pantalla de Documentos (área fiscal) lleva en la cabecera el mismo menú
   (Inicio · Mis documentos · Mensajes · Mi perfil · Salir) y el logo grande que la página de inicio.
   Se carga después de app.js. */
(() => {
  const realOpenFiscal = openClientFiscalArea;
  window.openClientFiscalArea = function () {
    const result = realOpenFiscal.apply(this, arguments);
    const header = document.querySelector(".client-fiscal-overlay .client-fiscal-header");
    const homeBar = document.querySelector(".cd2-cab .cd2-barra");
    if (!header || !homeBar || header.querySelector(".pp-fiscal-bar")) return result;

    const bar = document.createElement("div");
    bar.className = "cd2 pp-fiscal-bar";
    ["cd2-menu", "cd2-perfil", "cd2-salir"].forEach(name => { const el = homeBar.querySelector(`.${name}`); if (el) bar.appendChild(el.cloneNode(true)); });
    const [home, docs, chat] = bar.querySelectorAll(".cd2-menu button");
    home?.classList.remove("on"); docs?.classList.add("on");
    home?.addEventListener("click", closeClientFiscalArea);
    chat?.addEventListener("click", () => openClientChat());
    bar.querySelector(".cd2-perfil")?.addEventListener("click", () => openAccountPanel());
    const exit = bar.querySelector(".cd2-salir");
    exit?.addEventListener("click", () => homeBar.querySelector(".cd2-salir")?.click());
    header.appendChild(bar);

    const logo = document.createElement("img");
    logo.className = "pp-fiscal-sello"; logo.alt = "ProPymes Asesores";
    logo.src = homeBar.closest(".cd2-cab")?.querySelector(".cd2-sello img")?.src || "/splash-logo.png";
    header.appendChild(logo);
    return result;
  };

  // "Más info." de Otros servicios: el mismo aviso que en Inicio (servicio no contratado).
  const fiscalBase = window.openClientFiscalArea;
  window.openClientFiscalArea = function () {
    const result = fiscalBase.apply(this, arguments);
    document.querySelectorAll(".client-fiscal-overlay .client-fiscal-service-actions").forEach(actions => {
      const info = actions.querySelector("button:first-child"), title = actions.closest("article")?.querySelector("strong")?.textContent.trim();
      if (!info || !title || info.dataset.ppInfo) return;
      const fresh = info.cloneNode(true); fresh.dataset.ppInfo = "1"; fresh.removeAttribute("title");
      fresh.addEventListener("click", () => openClientUnavailable(title));
      info.replaceWith(fresh);
    });
    return result;
  };

  // ------------------------------------------------------------ móvil
  const isMobile = () => matchMedia("(max-width:760px)").matches;

  // Cabecera arena como la de Inicio: logo, avatar, "Área de cliente" y el título de la sección.
  function mobileHeader(title) {
    const head = document.createElement("div"); head.className = "pp-m-head";
    const top = document.querySelector(".client-portal-header .c2-top");
    head.innerHTML = `<div class="pp-m-top"></div><p class="pp-m-eyebrow">Área de cliente</p><h1 class="pp-m-title">${escapeHtml(title)}</h1>`;
    if (top) {
      const logo = top.querySelector("img")?.cloneNode(true); if (logo) head.firstChild.appendChild(logo);
      const avatar = top.querySelector(".profile")?.cloneNode(true);
      if (avatar) { avatar.addEventListener("click", () => openAccountPanel()); head.firstChild.appendChild(avatar); }
    }
    return head;
  }

  const fiscalWithMenu = window.openClientFiscalArea;
  window.openClientFiscalArea = function () {
    const result = fiscalWithMenu.apply(this, arguments);
    const view = document.querySelector(".client-fiscal-overlay .client-fiscal-view");
    if (view && !view.querySelector(".pp-m-head")) view.insertBefore(mobileHeader("Mis documentos"), view.firstChild);
    setActive(2);
    return result;
  };

  const realOpenChat = openClientChat;
  window.openClientChat = function () {
    const result = realOpenChat.apply(this, arguments);
    const view = document.querySelector(".client-chat-overlay .client-chat-view");
    if (view && !view.querySelector(".pp-m-head")) view.insertBefore(mobileHeader("Mensajes"), view.firstChild);
    setActive(3);
    return result;
  };

  // Barra inferior: siempre visible y cada botón lleva a su sección.
  function setActive(index) {
    document.querySelectorAll("body > .c2-nav button").forEach((button, i) => button.classList.toggle("active", i + 1 === index));
  }
  function closeSections() {
    try { closeDocumentPreview(); } catch {}
    closeClientChat(); closeClientFiscalArea(); closeClientDocuments();
  }
  document.addEventListener("click", event => {
    const button = event.target.closest("body > .c2-nav button"); if (!button) return;
    const index = [...button.parentElement.children].indexOf(button) + 1;
    if (index === 4) return; // Perfil: se abre encima de lo que haya
    closeSections();
    if (index === 1) { setActive(1); event.stopImmediatePropagation(); event.preventDefault(); }
  }, true);
  const realCloseFiscal = closeClientFiscalArea, realCloseChat = closeClientChat;
  window.closeClientFiscalArea = function () { const r = realCloseFiscal.apply(this, arguments); if (!document.querySelector(".client-chat-overlay")) setActive(1); return r; };
  window.closeClientChat = function () { const r = realCloseChat.apply(this, arguments); if (!document.querySelector(".client-fiscal-overlay")) setActive(1); return r; };

  // Iconos oficiales (PDF, Word, Excel) en las filas de documentos del área de cliente.
  function officialIcons(root) {
    root.querySelectorAll(".client-fiscal-file-row:not([data-pp-icon])").forEach(row => {
      const name = row.querySelector("strong")?.textContent || "", icon = row.querySelector(".client-ui-icon");
      if (!icon) return;
      const kind = /\.(docx?|dotx?)$/i.test(name) ? "word" : /\.(xlsx?|xlsm|csv)$/i.test(name) ? "excel" : /\.pdf$/i.test(name) ? "pdf" : "";
      row.dataset.ppIcon = kind || "none";
      if (kind) icon.outerHTML = `<span class="pp-file-icon"><img src="/icons/${kind}.png?v=1" alt="" draggable="false"></span>`;
    });
  }
  new MutationObserver(() => { const overlay = document.querySelector(".client-fiscal-overlay"); if (overlay) officialIcons(overlay); })
    .observe(document.body, { childList: true, subtree: true });

  // Al entrar (o volver a Inicio) la vista empieza arriba del todo.
  const toTop = () => { window.scrollTo(0, 0); document.scrollingElement && (document.scrollingElement.scrollTop = 0); const m = document.querySelector("main"); if (m) m.scrollTop = 0; };
  const realRender = renderClientPreview;
  window.renderClientPreview = function () { const r = realRender.apply(this, arguments); toTop(); requestAnimationFrame(toTop); setTimeout(toTop, 400); return r; };
  document.addEventListener("click", event => { if (event.target.closest("body > .c2-nav button:first-child")) setTimeout(toTop, 50); });

  // ------------------------------------------------------------ enviar documentos (PDF) desde el móvil
  // Los PDF llegan desde "Compartir" del móvil (sw.js o la app nativa) o con el botón "Subir documento".
  // Se envían a la carpeta del cliente en el servidor (pp-envios.js: el despacho lo ve como pendiente) y
  // quedan en este dispositivo (IndexedDB) en Mis documentos › Documentos enviados. La demo no envía nada.
  const FOLDERS = ["Facturas emitidas", "Facturas recibidas", "Bancos", "Laboral", "Otros documentos"];
  const isDemo = () => signedInUser?.role === "demo";
  // PDF y fotos (facturas en foto o captura): JPG, PNG, HEIC (iPhone) y WebP.
  const esImagen = f => /^image\//i.test(f.type || "") || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name || "");
  const valido = f => /^(application\/pdf|image\/(jpeg|png|webp|heic|heif))$/i.test(f.type || "") || /\.(pdf|jpe?g|png|webp|heic|heif)$/i.test(f.name || "");
  const tipoDe = f => f.type || (esImagen(f) ? (/\.png$/i.test(f.name) ? "image/png" : /\.webp$/i.test(f.name) ? "image/webp" : /\.hei[cf]$/i.test(f.name) ? "image/heic" : "image/jpeg") : "application/pdf");
  const FOTO = '<span class="pp-img-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg></span>';
  const icono = f => esImagen(f) ? FOTO : '<img src="/icons/pdf.png?v=1" alt="">';
  const base64 = file => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(",")[1] || ""); r.onerror = () => reject(r.error); r.readAsDataURL(file); });
  const db = () => new Promise((resolve, reject) => {
    const req = indexedDB.open("pp-documentos", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("enviados", { keyPath: "id" });
    req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
  });
  const store = async mode => (await db()).transaction("enviados", mode).objectStore("enviados");
  const asPromise = req => new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
  const listSent = async () => (await asPromise((await store("readonly")).getAll())).sort((a, b) => b.date.localeCompare(a.date));
  const saveSent = async item => asPromise((await store("readwrite")).put(item));
  const deleteSent = async id => asPromise((await store("readwrite")).delete(id));
  // Para el botón «+» de la barra inferior (pp-subir.js): lo que se envía desde ahí también queda en «Documentos enviados».
  window.ppGuardarEnviado = async item => { await saveSent(item); if (document.querySelector(".client-fiscal-overlay")) renderSentSection(); };
  const sizeText = bytes => bytes > 1048576 ? `${(bytes / 1048576).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  const dateText = iso => new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });

  function sendDialog(files) {
    document.querySelector(".pp-send-modal")?.remove();
    const modal = document.createElement("div"); modal.className = "pp-send-modal";
    modal.innerHTML = `<form class="pp-send-card"><button type="button" class="pp-send-close" aria-label="Cerrar">×</button>
      <p class="pp-send-eyebrow">ENVIAR DOCUMENTACIÓN</p><h2>${files.length > 1 ? `${files.length} documentos` : "Nuevo documento"}</h2>
      <div class="pp-send-files">${files.map(f => `<div>${esImagen(f) ? `<img class="pp-send-thumb" src="${URL.createObjectURL(f)}" alt="" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'pp-img-icon',textContent:'🖼'}))">` : '<img src="/icons/pdf.png?v=1" alt="">'}<span><strong>${escapeHtml(f.name)}</strong><small>${sizeText(f.size)}</small></span></div>`).join("")}</div>
      <label><span>¿Dónde lo guardamos?</span><select>${FOLDERS.map(f => `<option>${f}</option>`).join("")}</select></label>
      <label><span>Comentario (opcional)</span><input maxlength="120" placeholder="Ej.: factura del proveedor de septiembre"></label>
      <button type="submit">${isDemo() ? "Guardar en Mis documentos" : "Enviar al despacho"}</button>
      <small class="pp-send-note">${isDemo() ? "Cuenta de demostración: el documento se guarda solo en este dispositivo y no se envía al despacho." : "Tu asesor lo recibe en tu carpeta y lo verás en «Documentos enviados»."}</small></form>`;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    modal.querySelector(".pp-send-close").onclick = close;
    modal.addEventListener("click", event => { if (event.target === modal) close(); });
    modal.querySelector("form").addEventListener("submit", async event => {
      event.preventDefault();
      const folder = modal.querySelector("select").value, note = modal.querySelector("input").value.trim();
      const submit = modal.querySelector("button[type=submit]"), demo = isDemo();
      submit.disabled = true; submit.textContent = demo ? "Guardando…" : "Enviando…";
      let failed = "";
      for (const file of files) {
        let sent = false;
        if (!demo) {
          try { await apiJson("/api/cliente/documentos", { method: "POST", body: JSON.stringify({ client: clientPreviewName, folder, note, name: file.name, data: await base64(file) }) }); sent = true; }
          catch (error) { failed = error.message || "No se pudo enviar el documento."; }
        }
        if (sent || demo) await saveSent({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: file.name, size: file.size, type: tipoDe(file), folder, note, sent, date: new Date().toISOString(), blob: file });
      }
      if (failed) { submit.disabled = false; submit.textContent = "Reintentar"; const n = modal.querySelector(".pp-send-note"); n.textContent = failed; n.classList.add("error"); return; }
      close(); toast(demo ? (files.length > 1 ? "Documentos guardados en Mis documentos" : "Documento guardado en Mis documentos") : (files.length > 1 ? "Documentos enviados al despacho" : "Documento enviado al despacho"));
      if (document.querySelector(".client-fiscal-overlay")) renderSentSection(); else openClientFiscalArea();
    });
  }
  // La app nativa (pp-app-nativa.js) entrega aquí los PDF compartidos desde otras apps.
  window.ppRecibirDocumentos = files => {
    const ok = files.filter(valido);
    if (!ok.length) return toast("Solo se pueden enviar PDF o fotos (JPG, PNG, HEIC)");
    if (!document.querySelector(".client-fiscal-overlay")) openClientFiscalArea();
    sendDialog(ok);
  };
  function toast(text) {
    const t = document.createElement("div"); t.className = "pp-toast"; t.textContent = text; document.body.appendChild(t);
    setTimeout(() => t.classList.add("on"), 20); setTimeout(() => { t.classList.remove("on"); setTimeout(() => t.remove(), 300); }, 2600);
  }
  function pickFiles() {
    const input = document.createElement("input"); input.type = "file"; input.accept = "application/pdf,.pdf,image/*"; input.multiple = true;
    input.onchange = () => { const files = [...input.files].filter(valido); if (files.length) sendDialog(files); else if (input.files.length) toast("Solo se pueden enviar PDF o fotos (JPG, PNG, HEIC)"); };
    input.click();
  }

  async function renderSentSection() {
    const content = document.querySelector(".client-fiscal-overlay .client-fiscal-content");
    const title = content?.querySelector(".client-fiscal-section-title h2")?.textContent.trim();
    if (!content || title !== "Documentación") return;
    let section = content.querySelector(".pp-sent-section");
    if (!section) {
      section = document.createElement("section"); section.className = "pp-sent-section";
      const folders = content.querySelector(".client-fiscal-folders");
      folders ? folders.after(section) : content.appendChild(section);
    }
    const items = await listSent().catch(() => []);
    section.innerHTML = `<div class="pp-sent-head"><h3>Documentos enviados</h3><button type="button" class="pp-upload-btn">＋ Subir documento</button></div>
      ${items.length ? `<div class="client-fiscal-file-list">${items.map((d, i) => `<div class="client-fiscal-file-row pp-sent-row" data-pp-icon="pdf"><span class="pp-file-icon">${icono(d)}</span><span><strong>${escapeHtml(d.name)}</strong><small>${d.sent ? "✓ Enviado · " : ""}${escapeHtml(d.folder)} · ${dateText(d.date)}${d.note ? " · " + escapeHtml(d.note) : ""}</small></span><button type="button" data-open="${i}">Ver</button><button type="button" class="pp-sent-del" data-del="${i}" aria-label="Eliminar">×</button></div>`).join("")}</div>`
        : `<p class="pp-sent-empty">Sube un PDF o una foto de la factura desde aquí, o compártelo desde otra app del móvil (Fotos, Archivos, correo, WhatsApp…) eligiendo ProPymes.</p>`}`;
    section.querySelector(".pp-upload-btn").onclick = pickFiles;
    section.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { const d = items[Number(b.dataset.open)]; openDocumentPreview(new File([d.blob], d.name, { type: d.type || tipoDe(d) })); });
    section.querySelectorAll("[data-del]").forEach(b => b.onclick = async () => { const d = items[Number(b.dataset.del)]; if (confirm(`¿Eliminar «${d.name}» de este dispositivo?`)) { await deleteSent(d.id); renderSentSection(); } });
  }
  new MutationObserver(() => {
    const content = document.querySelector(".client-fiscal-overlay .client-fiscal-content");
    if (content && !content.querySelector(".pp-sent-section") && content.querySelector(".client-fiscal-folders")) renderSentSection();
  }).observe(document.body, { childList: true, subtree: true });

  // PDF recibidos desde "Compartir": se abren en cuanto se ve el área de cliente.
  async function takeShared() {
    if (!("caches" in window)) return [];
    const cache = await caches.open("pp-compartidos"), keys = await cache.keys(), files = [];
    for (const req of keys) {
      const res = await cache.match(req);
      files.push(new File([await res.blob()], decodeURIComponent(res.headers.get("X-File-Name") || "documento.pdf"), { type: res.headers.get("Content-Type") || "application/pdf" }));
      await cache.delete(req);
    }
    return files;
  }
  const shareFlag = (location.hash.match(/compartido=(\w+)/) || [])[1];
  if (shareFlag) history.replaceState(null, "", "/");
  let shareHandled = false;
  async function handleShare() {
    if (shareHandled || !shareFlag || !document.body.classList.contains("client-preview-mode")) return;
    if (document.querySelector(".pp-demo-modal")) return; // primero el nombre de la demo
    shareHandled = true;
    if (shareFlag !== "1") return toast("No se pudo recibir el documento. Prueba con «Subir documento».");
    const files = await takeShared();
    if (files.length) { openClientFiscalArea(); sendDialog(files); }
  }
  new MutationObserver(handleShare).observe(document.body, { childList: true, attributes: true, attributeFilter: ["class"] });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

  const css = document.createElement("style");
  css.textContent = `
  .pp-sent-section{margin-top:22px}
  .pp-sent-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
  .pp-sent-head h3{margin:0;font-size:16px;color:#07213d}
  .pp-upload-btn{border:0;border-radius:12px;background:#07213d;color:#fff;font:700 13px Inter,ui-sans-serif,sans-serif;padding:10px 14px;cursor:pointer}
  .pp-sent-empty{margin:0;padding:14px 16px;border:1px dashed #d9ccb6;border-radius:14px;background:#fbf8f3;color:#6b5a44;font-size:13px;line-height:1.45}
  .pp-sent-row{display:flex!important;align-items:center;gap:10px}
  .pp-sent-row>span:nth-child(2){flex:1;min-width:0;display:flex;flex-direction:column}
  .pp-sent-row strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .pp-sent-row button{border:0;background:none;font-weight:700;font-size:13px;font-family:inherit;color:#07213d;cursor:pointer;padding:6px}
  .pp-sent-row .pp-sent-del{color:#9aa3ad;font-size:20px;line-height:1}
  .pp-send-modal{position:fixed;inset:0;z-index:3400;display:grid;place-items:center;padding:16px;background:rgba(7,33,61,.6);backdrop-filter:blur(6px);font-family:Inter,ui-sans-serif,-apple-system,"Segoe UI",sans-serif}
  .pp-send-card{position:relative;width:min(440px,100%);max-height:min(86dvh,680px);overflow:auto;background:#fbf8f3;border-radius:24px;border-top:5px solid #d2b48c;padding:24px 20px 18px;display:flex;flex-direction:column;gap:12px;color:#07213d;box-shadow:0 30px 80px rgba(0,0,0,.35)}
  .pp-send-close{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:#efe7db;color:#07213d;font-size:22px;cursor:pointer}
  .pp-send-eyebrow{margin:0;font-size:11px;font-weight:800;letter-spacing:.16em;color:#8a6a3e}
  .pp-send-card h2{margin:0 40px 0 0;font-size:22px}
  .pp-send-files{display:flex;flex-direction:column;gap:6px}
  .pp-send-files>div{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #ece3d6;border-radius:12px;padding:8px 10px}
  .pp-send-files img{width:28px}
  .pp-send-files .pp-send-thumb{width:40px;height:40px;object-fit:cover;border-radius:8px;border:1px solid #ece3d6}
  .pp-img-icon{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:7px;background:#eef1ff;color:#2F4BD6}
  .pp-img-icon svg{width:18px;height:18px}.pp-send-files span{display:flex;flex-direction:column;min-width:0}
  .pp-send-files strong{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pp-send-files small{color:#7b8794;font-size:12px}
  .pp-send-card label{display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:700}
  .pp-send-card select,.pp-send-card input{height:46px;border:1px solid #d9ccb6;border-radius:12px;padding:0 12px;font-size:16px;font-family:inherit;background:#fff;color:#07213d}
  .pp-send-card button[type=submit]{height:48px;border:0;border-radius:12px;background:#07213d;color:#fff;font-weight:700;font-size:15px;font-family:inherit;cursor:pointer}
  .pp-send-note{color:#7b8794;font-size:12px;line-height:1.4;text-align:center}
  .pp-send-note.error{color:#b42318;font-weight:600}
  .pp-send-card button[type=submit]:disabled{opacity:.7;cursor:progress}
  .pp-toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 150px);transform:translate(-50%,20px);opacity:0;z-index:3500;background:#07213d;color:#fff;padding:12px 18px;border-radius:14px;font:600 14px Inter,ui-sans-serif,sans-serif;box-shadow:0 12px 30px rgba(7,33,61,.3);transition:.25s}
  .pp-toast.on{opacity:1;transform:translate(-50%,0)}`;
  document.head.appendChild(css);

  // ------------------------------------------------------------ marca según el despacho del cliente
  // Una sola base de datos para los dos despachos: cada cliente ve la imagen del despacho asignado en
  // su ficha (campo "Despacho"). ProPymes → arena (por defecto); Asesoría Molinero → marino y logo Molinero.
  const MOLINERO = "Asesoría Molinero";
  const CLIENT_AREAS = ".cd2, .client-portal-shell, .client-fiscal-overlay, .client-chat-overlay, .client-documents-overlay, .client-unavailable-overlay, .pp-m-head";
  let brandToken = 0;
  async function officeOf(name) {
    if (signedInUser?.role === "demo") return "ProPymes Asesores";
    try {
      const client = (await getAllClientMetadata()).find(c => c.id === name || clientIdentity(c) === name);
      return client?.office || "ProPymes Asesores";
    } catch { return "ProPymes Asesores"; }
  }
  function molineroTexts() {
    if (!document.body.classList.contains("pp-molinero")) return;
    document.querySelectorAll(CLIENT_AREAS).forEach(area => {
      const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
      for (let node; (node = walker.nextNode());) {
        if (!/ProPymes|PROPYMES/.test(node.nodeValue)) continue;
        node.nodeValue = node.nodeValue.replace(/ProPymes Asesores|PROPYMES ASESORES/g, m => m === m.toUpperCase() ? "ASESORÍA MOLINERO" : MOLINERO).replace(/ProPymes/g, "Molinero");
      }
      area.querySelectorAll(".cd2-av, .client-desktop-message>span").forEach(av => { if (av.textContent.trim() === "PP") av.textContent = "AM"; });
      area.querySelectorAll('img[alt*="ProPymes"]').forEach(img => img.alt = MOLINERO);
    });
  }
  async function applyClientBrand() {
    const token = ++brandToken, office = await officeOf(clientPreviewName);
    if (token !== brandToken) return;
    const molinero = office === MOLINERO && document.body.classList.contains("client-preview-mode");
    if (molinero !== document.body.classList.contains("pp-molinero")) document.body.classList.toggle("pp-molinero", molinero);
    molineroTexts();
  }
  const renderForBrand = window.renderClientPreview;
  window.renderClientPreview = function () { const r = renderForBrand.apply(this, arguments); applyClientBrand(); return r; };
  const closeForBrand = window.closeClientPreview;
  window.closeClientPreview = function () { if (document.body.classList.contains("pp-molinero")) document.body.classList.remove("pp-molinero"); return closeForBrand.apply(this, arguments); };
  let textsQueued = false;
  new MutationObserver(() => {
    if (!document.body.classList.contains("client-preview-mode")) { if (document.body.classList.contains("pp-molinero")) document.body.classList.remove("pp-molinero"); return; }
    if (textsQueued || !document.body.classList.contains("pp-molinero")) return;
    textsQueued = true; requestAnimationFrame(() => { textsQueued = false; molineroTexts(); });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
})();

/* PP · Inicio del área de cliente: carrusel «Blog de ProPymes» debajo de «¿Necesitas algo?», con la portada,
   el título y la fecha de los últimos artículos de www.propymesasesores.es (los da la web en /api/blog/ultimos). */
(() => {
  const WEB = "https://www.propymesasesores.es";
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
  const est = document.createElement("style");
  est.textContent = `.pp-blog-carrusel{margin:24px 0 0;padding:0}
.pp-blog-carrusel .pbc-cab{display:flex;align-items:baseline;justify-content:space-between;padding:0 18px 0 20px;margin-bottom:10px}
.pp-blog-carrusel .pbc-cab h3{margin:0;font-size:19px;font-weight:700;color:#0b2340}
.pp-blog-carrusel .pbc-cab a{font-size:14px;font-weight:600;color:#94713e;text-decoration:none}
.pp-blog-carrusel .pbc-fila{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 16px 14px;scroll-padding-inline:16px;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
.pp-blog-carrusel .pbc-fila::-webkit-scrollbar{display:none}
.pp-blog-carrusel .pbc-art{flex:0 0 78%;max-width:300px;scroll-snap-align:start;border-radius:20px;background:#fff;box-shadow:0 1px 2px rgba(10,36,63,.06),0 10px 24px -16px rgba(10,36,63,.35);overflow:hidden;text-decoration:none;color:inherit;display:flex;flex-direction:column}
.pp-blog-carrusel .pbc-img{aspect-ratio:1200/630;background:#0b2340 center/cover no-repeat}
.pp-blog-carrusel .pbc-txt{padding:12px 14px 14px}
.pp-blog-carrusel .pbc-txt small{display:block;font-size:12px;color:#7a8396;margin-bottom:4px}
.pp-blog-carrusel .pbc-txt b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:15px;line-height:1.3;color:#0b2340}
.pp-blog-carrusel .pbc-puntos{display:flex;justify-content:center;gap:6px}
.pp-blog-carrusel .pbc-puntos i{width:6px;height:6px;border-radius:50%;background:#dcd3c4;transition:width .2s,background .2s}
.pp-blog-carrusel .pbc-puntos i.on{width:18px;border-radius:3px;background:#c9a46e}`;
  document.head.appendChild(est);
  let articulos = null, pedido = false, cola = false;
  const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const fecha = iso => { const d = new Date(iso); return isNaN(d) ? "" : `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; };
  function pedir() {
    if (pedido) return; pedido = true;
    fetch(`${WEB}/api/blog/ultimos`).then(r => r.ok ? r.json() : null).then(d => { articulos = d?.articulos || []; poner(true); }).catch(() => { articulos = []; poner(true); });
  }
  function dibujar(caja) {
    const lista = articulos || [];
    caja.innerHTML = `<div class="pbc-cab"><h3>Blog de ProPymes</h3><a href="${WEB}/blog" target="_blank" rel="noopener" data-blog-todos>Ver todo ›</a></div>` +
      (lista.length ? `<div class="pbc-fila">${lista.map(a => `<a class="pbc-art" href="${esc(a.url)}" target="_blank" rel="noopener" data-blog-slug="${esc(a.slug || "")}"><span class="pbc-img" style="background-image:url('${esc(a.portada)}')"></span><span class="pbc-txt"><small>${esc(fecha(a.fecha))}</small><b>${esc(a.titulo)}</b></span></a>`).join("")}</div>` +
        `<div class="pbc-puntos">${lista.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>`
      : `<div class="pbc-fila"><a class="pbc-art" href="${WEB}/blog" target="_blank" rel="noopener"><span class="pbc-txt"><b>Novedades fiscales, plazos y consejos para su empresa</b></span></a></div>`);
    const fila = caja.querySelector(".pbc-fila"), puntos = caja.querySelectorAll(".pbc-puntos i");
    if (fila && puntos.length) fila.addEventListener("scroll", () => {
      const ancho = fila.firstElementChild?.getBoundingClientRect().width || 1, i = Math.round(fila.scrollLeft / (ancho + 12));
      puntos.forEach((p, k) => p.classList.toggle("on", k === Math.min(i, puntos.length - 1)));
    }, { passive: true });
  }
  // ---- Lector dentro de la app: los artículos se abren aquí, sin salir al navegador ----
  const lec = document.createElement("style");
  lec.textContent = `.ppl-card{min-height:72dvh;padding-bottom:calc(30px + env(safe-area-inset-bottom,0px))!important;background:#fff!important}
.ppl-bt[hidden]{visibility:hidden;display:grid}
.ppl-cab{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid #f0ebe3}
.ppl-cab span{font-size:12px;font-weight:800;letter-spacing:.16em;color:#8a7356}
.ppl-bt{width:38px;height:38px;min-width:38px;aspect-ratio:1/1;flex:none;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:#f4efe7;color:#0b1d33;cursor:pointer}
.ppl-bt svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ppl-asa{width:40px;height:5px;border-radius:3px;background:#ddd5c8;margin:8px auto 0}
.ppl-portada{display:block;width:100%;aspect-ratio:1200/630;object-fit:cover;background:#0b2340}
.ppl-art{padding:20px 20px 0;color:#1f2a3a;font-size:17px;line-height:1.65;overflow-wrap:anywhere}
.ppl-art .ppl-fecha{display:block;font-size:13px;color:#8a7356;font-weight:700;letter-spacing:.04em;margin-bottom:8px}
.ppl-art h1{margin:0 0 16px;font-size:26px;line-height:1.2;color:#0b1d33}
.ppl-art h2{font-size:21px;line-height:1.3;margin:28px 0 10px;color:#0b1d33}.ppl-art h3{font-size:18px;margin:22px 0 8px;color:#0b1d33}
.ppl-art p{margin:0 0 14px}.ppl-art ul,.ppl-art ol{padding-left:22px;margin:0 0 14px}.ppl-art li{margin:0 0 6px}
.ppl-art img{max-width:100%;height:auto;border-radius:12px}.ppl-art a{color:#94713e}
.ppl-art table{width:100%;border-collapse:collapse;font-size:14px;display:block;overflow-x:auto}.ppl-art td,.ppl-art th{border:1px solid #ece6dc;padding:6px 8px}
.ppl-art blockquote{margin:0 0 14px;padding:10px 14px;border-left:3px solid #c9a46e;background:#faf7f2;border-radius:0 10px 10px 0}
.ppl-pie{margin:26px 20px 0;padding:18px;border-radius:18px;background:#f6f3ee;display:grid;gap:10px;text-align:center}
.ppl-pie p{margin:0;font-size:14.5px;color:#4b5565}
.ppl-pie button{padding:13px;border-radius:14px;border:0;background:#0d2e52;color:#fff;font:700 15px/1 inherit;font-family:inherit;cursor:pointer}
.ppl-lista{list-style:none;margin:0;padding:8px 14px 0;display:grid;gap:12px}
.ppl-lista button{width:100%;display:flex;gap:12px;align-items:center;text-align:left;padding:10px;border:0;border-radius:16px;background:#f8f5f0;cursor:pointer;font:inherit;color:inherit}
.ppl-lista img{width:96px;flex:none;aspect-ratio:1200/630;object-fit:cover;border-radius:10px;background:#0b2340}
.ppl-lista small{display:block;font-size:12px;color:#8a7356;margin-bottom:3px}.ppl-lista b{font-size:15px;line-height:1.3;color:#0b1d33}
.ppl-carga{padding:60px 20px;text-align:center;color:#8a7356}`;
  document.head.appendChild(lec);
  const ICO = { x: '<path d="M6 6l12 12M18 6 6 18"/>', compartir: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/>', atras: '<path d="M15 5l-7 7 7 7"/>' };
  const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
  // Limpia el HTML del artículo (sin scripts, iframes ni eventos) antes de mostrarlo.
  function limpio(html) {
    const doc = new DOMParser().parseFromString(`<div>${html || ""}</div>`, "text/html"), raiz = doc.body.firstElementChild;
    raiz.querySelectorAll("script,style,iframe,object,embed,form,input,button,link,meta").forEach(n => n.remove());
    raiz.querySelectorAll("*").forEach(n => { for (const at of [...n.attributes]) { const v = at.value.trim().toLowerCase(); if (at.name.startsWith("on") || ((at.name === "href" || at.name === "src") && v.startsWith("javascript:"))) n.removeAttribute(at.name); } });
    raiz.querySelectorAll("a[href]").forEach(a => { a.target = "_blank"; a.rel = "noopener"; });
    raiz.querySelectorAll("h1").forEach(h => { const h2 = doc.createElement("h2"); h2.innerHTML = h.innerHTML; h.replaceWith(h2); });
    return raiz.innerHTML;
  }
  function hoja(titulo) {
    document.querySelector(".ppl-shell")?.remove();
    const shell = document.createElement("div"); shell.className = "ppf-shell ppl-shell";
    shell.innerHTML = `<div class="ppf-fondo"></div><section class="ppf-card ppl-card" role="dialog" aria-label="${esc(titulo)}"><div class="ppl-asa"></div><div class="ppl-cab"><button class="ppl-bt ppl-atras" type="button" aria-label="Volver" hidden>${ico("atras")}</button><span>${esc(titulo)}</span><button class="ppl-bt ppl-x" type="button" aria-label="Cerrar">${ico("x")}</button></div><div class="ppl-cuerpo"><p class="ppl-carga">Cargando…</p></div></section>`;
    document.body.appendChild(shell);
    const cerrar = () => shell.remove();
    shell.querySelector(".ppf-fondo").onclick = cerrar; shell.querySelector(".ppl-x").onclick = cerrar;
    window.ppArrastrarParaCerrar?.(shell);
    return shell;
  }
  async function abrirArticulo(slug, ficha, desdeLista) {
    const shell = desdeLista || hoja("BLOG"), cuerpo = shell.querySelector(".ppl-cuerpo"), card = shell.querySelector(".ppl-card");
    cuerpo.innerHTML = '<p class="ppl-carga">Cargando artículo…</p>'; card.scrollTop = 0;
    const atras = shell.querySelector(".ppl-atras");
    if (desdeLista) { atras.hidden = false; atras.onclick = () => abrirLista(shell); }
    let a;
    try { const r = await fetch(`${WEB}/api/blog/articulo?slug=${encodeURIComponent(slug)}`); if (!r.ok) throw 0; a = await r.json(); }
    catch { cuerpo.innerHTML = `<div class="ppl-pie"><p>No se ha podido cargar el artículo. Comprueba la conexión.</p><button type="button">Reintentar</button></div>`; cuerpo.querySelector("button").onclick = () => abrirArticulo(slug, ficha, desdeLista); return; }
    cuerpo.innerHTML = `<img class="ppl-portada" src="${esc(a.portada || ficha?.portada || "")}" alt="">
      <article class="ppl-art"><span class="ppl-fecha">${esc(fecha(a.fecha))}</span><h1>${esc(a.titulo)}</h1>${limpio(a.html)}</article>
      <div class="ppl-pie"><p>¿Tienes dudas sobre cómo te afecta? Escríbenos y te lo explicamos.</p><button type="button" class="ppl-escribir">Escribir a mi asesor</button>
      ${navigator.share ? '<button type="button" class="ppl-compartir" style="background:#fff;color:#0d2e52;border:1px solid #e3dccf">Compartir artículo</button>' : ""}</div>`;
    cuerpo.querySelector(".ppl-escribir").onclick = () => { shell.remove(); (document.querySelector(".client-mobile-tabbar [data-tab='chat'], [data-client-tab='chat']") || [...document.querySelectorAll("button")].find(b => b.offsetParent && /^\s*Mensajes\s*$/.test(b.textContent)))?.click(); };
    cuerpo.querySelector(".ppl-compartir")?.addEventListener("click", () => navigator.share({ title: a.titulo, url: a.url }).catch(() => {}));
    // Enlaces a otros artículos del blog: también dentro de la app.
    cuerpo.querySelectorAll('.ppl-art a[href*="propymesasesores.es/post/"]').forEach(l => l.addEventListener("click", ev => {
      ev.preventDefault(); const s2 = decodeURI(l.getAttribute("href").split("/post/")[1] || "").replace(/[?#].*$/, ""); if (s2) abrirArticulo(s2, null, desdeLista);
    }));
  }
  async function abrirLista(existente) {
    const shell = existente || hoja("BLOG"), cuerpo = shell.querySelector(".ppl-cuerpo");
    shell.querySelector(".ppl-atras").hidden = true; shell.querySelector(".ppl-card").scrollTop = 0;
    cuerpo.innerHTML = '<p class="ppl-carga">Cargando artículos…</p>';
    let lista = [];
    try { const r = await fetch(`${WEB}/api/blog/ultimos?todos=1`); lista = (await r.json()).articulos || []; } catch {}
    if (!lista.length) { cuerpo.innerHTML = '<p class="ppl-carga">No se han podido cargar los artículos.</p>'; return; }
    cuerpo.innerHTML = `<h2 style="margin:16px 20px 12px;font-size:24px;color:#0b1d33">Blog de ProPymes</h2><ul class="ppl-lista">${lista.map((a, i) => `<li><button type="button" data-i="${i}"><img src="${esc(a.portada)}" alt="" loading="lazy"><span><small>${esc(fecha(a.fecha))}</small><b>${esc(a.titulo)}</b></span></button></li>`).join("")}</ul>`;
    cuerpo.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const a = lista[Number(b.dataset.i)]; abrirArticulo(a.slug, a, shell); });
  }
  document.addEventListener("click", ev => {
    const art = ev.target.closest?.(".pp-blog-carrusel [data-blog-slug]"), todos = ev.target.closest?.(".pp-blog-carrusel [data-blog-todos]");
    if (art && art.dataset.blogSlug) { ev.preventDefault(); abrirArticulo(art.dataset.blogSlug, (articulos || []).find(a => a.slug === art.dataset.blogSlug)); }
    else if (todos && (articulos || []).length) { ev.preventDefault(); abrirLista(); }
  });

  function poner(refrescar) {
    if (document.body.classList.contains("pp-molinero")) { document.querySelectorAll(".pp-blog-carrusel").forEach(n => n.remove()); return; }
    const ayuda = document.querySelector(".client-help-card");
    if (!ayuda) return;
    let caja = ayuda.nextElementSibling?.classList.contains("pp-blog-carrusel") ? ayuda.nextElementSibling : null;
    if (caja && !refrescar) return;
    if (!caja) { caja = document.createElement("section"); caja.className = "pp-blog-carrusel"; caja.setAttribute("aria-label", "Blog de ProPymes"); ayuda.after(caja); }
    dibujar(caja);
    pedir();
  }
  new MutationObserver(() => { if (cola) return; cola = true; requestAnimationFrame(() => { cola = false; poner(false); }); })
    .observe(document.body, { childList: true, subtree: true });
  poner(false);
})();

/* PP · Barra inferior del móvil (y etiqueta DEMO) siempre pegada abajo. En el iPhone, al volver del teclado o de
   segundo plano, la zona visible puede quedar más alta que la que usa la página para lo «fijo» y la barra se ve a
   media pantalla: se compensa la diferencia (sin efecto cuando todo está bien). */
(() => {
  const vv = window.visualViewport; if (!vv) return;
  const raiz = document.documentElement;
  const est = document.createElement("style");
  est.textContent = "html body > .c2-nav,html body .pp-demo-ribbon{translate:0 var(--pp-barra-ajuste,0px)}";
  document.head.appendChild(est);
  const ajustar = () => {
    const hueco = Math.round(vv.height + vv.offsetTop - window.innerHeight);
    raiz.style.setProperty("--pp-barra-ajuste", (hueco > 4 && hueco < 700 ? hueco : 0) + "px");
  };
  vv.addEventListener("resize", ajustar); vv.addEventListener("scroll", ajustar);
  window.addEventListener("resize", ajustar); window.addEventListener("pageshow", ajustar); window.addEventListener("orientationchange", () => setTimeout(ajustar, 300));
  document.addEventListener("visibilitychange", () => setTimeout(ajustar, 100));
  document.addEventListener("focusout", () => setTimeout(ajustar, 350));
  ajustar();
})();

// Cuenta de cliente (pp-cuentas-cliente.js en el servidor): siempre en su área, con su empresa, y sin
// nada del despacho (ni «Visión como despacho» ni la gestión de usuarios de «Mi cuenta»).
(() => {
  const esCliente = () => { try { return Boolean(signedInUser && signedInUser.role === "cliente" && signedInUser.client); } catch { return false; } };
  const css = document.createElement("style");
  css.textContent = "body.pp-cuenta-cliente .view-mode-button,body.pp-cuenta-cliente .account-users,body.pp-cuenta-cliente .account-hero>p:last-child{display:none!important}";
  document.head.appendChild(css);
  const cerrar = window.closeClientPreview;
  window.closeClientPreview = function () { if (esCliente()) return; return cerrar.apply(this, arguments); };
  const tick = () => {
    if (!esCliente()) { document.body.classList.remove("pp-cuenta-cliente"); return; }
    document.body.classList.add("pp-cuenta-cliente");
    try {
      const cambia = clientPreviewName !== signedInUser.client;
      if (cambia) clientPreviewName = signedInUser.client;
      if (cambia || !document.body.classList.contains("client-preview-mode")) window.renderClientPreview();
    } catch {}
  };
  tick(); setInterval(tick, 500); document.addEventListener("auth-decidida", () => setTimeout(tick, 0));
})();

// Perfil de las cuentas de cliente: foto, avisos en el móvil (blog, declaraciones, chat y plazos) y cierre de sesión.
// La foto se guarda también en su carpeta del despacho (.foto-perfil.jpg) y la ve la app de Asesoría Molinero.
(() => {
  const esCliente = () => { try { return Boolean(signedInUser && signedInUser.role === "cliente"); } catch { return false; } };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ICON = {
    blog: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    declaraciones: '<path d="M7 3h7l5 5v13H7z"/><path d="m10 14 2 2 4-4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    plazos: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'
  };
  const DESC = {
    blog: "Cuando publiquemos un artículo nuevo",
    declaraciones: "Cuando presentemos una declaración tuya",
    chat: "Cuando tu asesor te escriba",
    plazos: "5 días antes de cada vencimiento y el mismo día"
  };
  const QUITAR = {
    blog: "No te avisaremos de los artículos nuevos del blog.",
    declaraciones: "No te avisaremos cuando presentemos tus declaraciones. Las seguirás viendo en tus documentos.",
    chat: "No te avisaremos cuando tu asesor te escriba. Tendrás que entrar en Mensajes para ver si hay respuesta.",
    plazos: "No te recordaremos los vencimientos de impuestos. Podrías no enviarnos a tiempo algún documento."
  };
  const iniciales = n => String(n || "").replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("") || "·";
  let perfil = null;

  const css = document.createElement("style");
  css.textContent = `
  html body .client-preview-user .pp-chip-avatar.con-foto{overflow:hidden!important;padding:0!important;font-size:0!important;flex:none;aspect-ratio:1/1;border-radius:50%!important;background-color:#0f2c4d!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;box-shadow:0 0 0 2px rgba(255,255,255,.85)}
  .ppf-shell{position:fixed;inset:0;z-index:4000;display:flex;align-items:flex-end;justify-content:center}
  .ppf-fondo{position:absolute;inset:0;background:rgba(7,22,40,.48);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:ppfF .25s ease}
  .ppf-card{position:relative;width:100%;max-width:460px;max-height:calc(100dvh - 28px - env(safe-area-inset-top,0px));overflow:auto;overscroll-behavior:contain;background:#f6f3ee;border-radius:28px 28px 0 0;box-shadow:0 -12px 40px rgba(7,22,40,.25);animation:ppfS .32s cubic-bezier(.2,.9,.3,1);padding-bottom:calc(24px + env(safe-area-inset-bottom,0px));font-family:inherit;color:#0b1d33}
  @media(min-width:700px){.ppf-shell{align-items:center}.ppf-card{border-radius:28px;max-height:88vh}}
  @keyframes ppfF{from{opacity:0}}@keyframes ppfS{from{transform:translateY(40px);opacity:0}}
  .ppf-hero{display:block!important;position:relative;padding:26px 22px 30px;color:#fff;text-align:center;background:radial-gradient(120% 90% at 100% 0%,#1d4e80 0%,transparent 60%),linear-gradient(150deg,#07213d 0%,#0d2e52 60%,#123b66 100%);border-radius:28px 28px 26px 26px;overflow:hidden}
  .ppf-hero::after{content:"";position:absolute;right:-34px;bottom:-30px;width:230px;height:230px;background:url("/pp-marca.png") center/contain no-repeat;opacity:.09;transform:rotate(-8deg);pointer-events:none}
  .ppf-hero>*{position:relative;z-index:1}.ppf-hero>.ppf-x{position:absolute}
  .ppf-asa{width:40px;height:5px;border-radius:3px;background:rgba(255,255,255,.35);margin:-12px auto 14px}
  .ppf-x{position:absolute;top:16px;right:16px;z-index:2;width:38px;height:38px;min-width:38px;min-height:38px;aspect-ratio:1/1;flex:none;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .ppf-x svg{width:18px;height:18px;display:block}
  .ppf-x:active{transform:scale(.94)}
  .ppf-eyebrow{margin:0 0 16px;font-size:11px;font-weight:800;letter-spacing:.2em;color:#d9c3a0}
  .ppf-avatar{position:relative;width:104px;height:104px;margin:0 auto 14px;border-radius:50%;padding:4px;background:linear-gradient(140deg,#e9d6b6,#b8955f)}
  .ppf-avatar>div{width:100%;height:100%;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#0f2c4d;color:#f1e4cf;font-size:34px;font-weight:800;letter-spacing:.02em}
  .ppf-avatar img{width:100%;height:100%;object-fit:cover;display:block}
  .ppf-cam{position:absolute;right:0;bottom:2px;width:36px;height:36px;aspect-ratio:1/1;padding:0;border-radius:50%;border:3px solid #0d2e52;background:#f6f3ee;color:#0b1d33;display:grid;place-items:center;cursor:pointer}
  .ppf-cam svg{width:17px;height:17px}
  .ppf-nombre{display:block;writing-mode:horizontal-tb;margin:0;font-size:23px;line-height:1.2;font-weight:800;color:#fff;overflow-wrap:anywhere}
  .ppf-sub{margin:6px 0 0;font-size:14px;color:#c9d6e6}
  .ppf-fotoacc{display:flex;gap:8px;justify-content:center;margin-top:14px}
  .ppf-fotoacc button{font:600 13px/1 inherit;font-family:inherit;padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.08);color:#fff;cursor:pointer}
  .ppf-sec{margin:22px 18px 8px;font-size:11px;font-weight:800;letter-spacing:.16em;color:#8a7356;text-transform:uppercase}
  .ppf-box{margin:0 14px;background:#fff;border-radius:20px;box-shadow:0 1px 0 rgba(11,29,51,.04),0 8px 24px rgba(11,29,51,.06);overflow:hidden}
  .ppf-row{display:flex;align-items:center;gap:13px;padding:14px 16px;margin:0;cursor:pointer}
  .ppf-row+.ppf-row{border-top:1px solid #f0ebe3}
  .ppf-ic{width:40px;height:40px;flex:none;border-radius:13px;display:grid;place-items:center;background:#f4ede2;color:#8a6a3e}
  .ppf-ic svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .ppf-tx{flex:1;min-width:0;display:grid;gap:2px}
  .ppf-tx strong{font-size:15px;font-weight:700;color:#0b1d33}
  .ppf-tx small{font-size:12.5px;color:#6d7686;line-height:1.35}
  .ppf-sw{appearance:none;-webkit-appearance:none;flex:none;width:50px;height:30px;border-radius:999px;background:#d9dde4;position:relative;cursor:pointer;transition:background .2s;margin:0}
  .ppf-sw::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 5px rgba(0,0,0,.2);transition:transform .2s}
  .ppf-sw:checked{background:#0d2e52}.ppf-sw:checked::after{transform:translateX(20px)}
  .ppf-sw:disabled{opacity:.5}
  .ppf-movil{margin:0 14px 12px;padding:14px 16px;border-radius:18px;background:#0d2e52;color:#fff;display:flex;gap:12px;align-items:center}
  .ppf-movil p{margin:0;flex:1;font-size:13.5px;line-height:1.4;color:#dfe7f1}.ppf-movil strong{display:block;color:#fff;font-size:14.5px;margin-bottom:2px}
  .ppf-movil button{flex:none;font:700 13px/1 inherit;font-family:inherit;padding:10px 14px;border-radius:999px;border:0;background:#e9d6b6;color:#0b1d33;cursor:pointer}
  .ppf-msg{margin:10px 18px 0;font-size:13px;color:#b42318;min-height:0}
  .ppf-salir{display:block;width:calc(100% - 28px);margin:22px 14px 0;padding:15px;border-radius:16px;border:1px solid #ecd5d1;background:#fff;color:#b42318;font:700 15px/1 inherit;font-family:inherit;cursor:pointer}
  .ppf-pie{margin:14px 0 0;text-align:center;font-size:12px;color:#9aa1ad}
  .ppf-banner{position:fixed;inset:0;z-index:4100;display:flex;align-items:flex-end;justify-content:center;padding:16px;padding-bottom:calc(16px + env(safe-area-inset-bottom,0px));background:rgba(7,22,40,.35)}
  .ppf-banner>div{width:100%;max-width:420px;background:#fff;border-radius:24px;padding:22px 20px 18px;box-shadow:0 18px 50px rgba(7,22,40,.3);animation:ppfS .28s cubic-bezier(.2,.9,.3,1)}
  .ppf-banner .ppf-ic{margin-bottom:12px;background:#fdeceb;color:#b42318}
  .ppf-banner h4{margin:0 0 6px;font-size:18px;color:#0b1d33}.ppf-banner p{margin:0 0 18px;font-size:14.5px;line-height:1.45;color:#4b5565}
  .ppf-banner .ppf-bts{display:grid;gap:8px}
  .ppf-banner button{padding:14px;border-radius:14px;border:0;font:700 15px/1 inherit;font-family:inherit;cursor:pointer}
  .ppf-banner .ppf-si{background:#f6f3ee;color:#b42318}.ppf-banner .ppf-no{background:#0d2e52;color:#fff}
  `;
  document.head.appendChild(css);

  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  function confirmar(tipo, etiqueta) {
    return new Promise(resolve => {
      const b = document.createElement("div"); b.className = "ppf-banner"; b.setAttribute("role", "alertdialog");
      b.innerHTML = `<div><span class="ppf-ic">${svg(ICON[tipo])}</span><h4>¿Seguro que quieres desactivar «${esc(etiqueta)}»?</h4><p>${esc(QUITAR[tipo])} Puedes volver a activarlo cuando quieras.</p><div class="ppf-bts"><button class="ppf-no" type="button">Mantener avisos</button><button class="ppf-si" type="button">Sí, desactivar</button></div></div>`;
      const fin = v => { b.remove(); resolve(v); };
      b.querySelector(".ppf-no").onclick = () => fin(false); b.querySelector(".ppf-si").onclick = () => fin(true);
      b.addEventListener("click", e => { if (e.target === b) fin(false); });
      document.body.appendChild(b); b.querySelector(".ppf-no").focus();
    });
  }
  // Recorta al centro y reduce a 512 px (JPG) antes de subir.
  function prepararFoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const lado = Math.min(img.naturalWidth, img.naturalHeight), t = Math.min(512, lado), c = document.createElement("canvas");
        c.width = c.height = t;
        c.getContext("2d").drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, t, t);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.86).split(",")[1]);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo leer la imagen. Prueba con otra foto.")); };
      img.src = url;
    });
  }
  const fotoUrl = () => perfil?.foto ? `/api/pp-cliente/foto?v=${perfil.fotoAt}` : "";

  // Deslizar hacia abajo (estando arriba del todo) cierra el perfil, como las hojas de iPhone.
  function arrastrarParaCerrar(shell) {
    const card = shell.querySelector(".ppf-card"), fondo = shell.querySelector(".ppf-fondo");
    let y0 = null, dy = 0, t0 = 0, arrastrando = false;
    const soltar = (animar) => { card.style.transition = animar ? "transform .25s cubic-bezier(.2,.9,.3,1)" : ""; card.style.transform = ""; fondo.style.opacity = ""; };
    card.addEventListener("touchstart", e => {
      if (e.touches.length !== 1 || card.scrollTop > 0 || e.target.closest("input,button,label")) { y0 = null; return; }
      y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); arrastrando = false; card.style.transition = "";
    }, { passive: true });
    card.addEventListener("touchmove", e => {
      if (y0 === null) return;
      dy = e.touches[0].clientY - y0;
      if (!arrastrando && (dy < 6 || card.scrollTop > 0)) { if (dy < 0) y0 = null; return; }
      arrastrando = true; e.preventDefault();
      card.style.transform = `translateY(${Math.max(0, dy)}px)`;
      fondo.style.opacity = String(Math.max(0.15, 1 - dy / 500));
    }, { passive: false });
    card.addEventListener("touchend", () => {
      if (y0 === null || !arrastrando) { y0 = null; return; }
      const rapido = dy / Math.max(1, Date.now() - t0) > 0.6;
      y0 = null;
      if (dy > 120 || (rapido && dy > 40)) {
        card.style.transition = "transform .22s ease-in"; card.style.transform = "translateY(110%)"; fondo.style.transition = "opacity .22s"; fondo.style.opacity = "0";
        setTimeout(() => shell.remove(), 220);
      } else soltar(true);
    });
    card.addEventListener("touchcancel", () => { y0 = null; soltar(true); });
  }
  window.ppArrastrarParaCerrar = arrastrarParaCerrar;
  // Los datos del perfil y el estado de las notificaciones se piden al entrar y se guardan: el perfil se abre ya
  // completo (sin la ventana vacía de «Cargando…») y luego se refresca por detrás.
  let movilCache = null, precargado = null;
  function precargar() {
    if (precargado) return precargado;
    precargado = Promise.all([
      apiJson("/api/pp-cliente/perfil").then(p => { perfil = p; }).catch(() => {}),
      (window.ppNativo ? window.ppNativo.estado().then(m => { movilCache = m; }) : Promise.resolve()).catch(() => {})
    ]).finally(() => setTimeout(() => { precargado = null; }, 30000));
    return precargado;
  }
  async function abrirPerfil() {
    document.querySelector(".ppf-shell")?.remove();
    const shell = document.createElement("div"); shell.className = "ppf-shell logout-scope";
    shell.innerHTML = `<div class="ppf-fondo"></div><section class="ppf-card" role="dialog" aria-label="Mi perfil"></section>`;
    shell.querySelector(".ppf-fondo").onclick = () => shell.remove();
    if (!perfil) { await precargar(); if (!perfil) { try { perfil = await apiJson("/api/pp-cliente/perfil"); } catch (e) { alert(e.message); return; } } }
    pintar(shell, movilCache);
    document.body.appendChild(shell);
    arrastrarParaCerrar(shell);
    // Refresco por detrás: si algo ha cambiado (notificaciones activadas en Ajustes, foto desde otro móvil…)
    const antes = JSON.stringify([perfil, movilCache]);
    precargado = null; await precargar();
    if (document.body.contains(shell) && JSON.stringify([perfil, movilCache]) !== antes && !shell.querySelector("input:focus,textarea:focus")) pintar(shell, movilCache);
  }
  function pintar(shell, movil) {
    const nombre = signedInUser.name || signedInUser.client, card = shell.querySelector(".ppf-card"), avisosOn = !movil || movil.on;
    card.innerHTML = `
      <div class="ppf-hero"><div class="ppf-asa"></div>
        <button class="ppf-x" type="button" aria-label="Cerrar">${svg('<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>')}</button>
        <p class="ppf-eyebrow">MI PERFIL</p>
        <div class="ppf-avatar"><div>${perfil.foto ? `<img src="${fotoUrl()}" alt="">` : esc(iniciales(nombre))}</div>
          <button class="ppf-cam" type="button" aria-label="${perfil.foto ? "Cambiar foto" : "Añadir foto"}">${svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="1.9"/>')}</button></div>
        <h2 class="ppf-nombre">${esc(nombre)}</h2>
        <p class="ppf-sub">Cliente de ${esc(perfil.despacho)}</p>
        <div class="ppf-fotoacc">${perfil.foto ? '<button type="button" data-f="cambiar">Cambiar foto</button><button type="button" data-f="quitar">Quitar</button>' : '<button type="button" data-f="cambiar">Añadir foto de perfil</button>'}</div>
        <input type="file" accept="image/*" hidden>
      </div>
      <p class="ppf-msg" role="status"></p>
      <h3 class="ppf-sec">Avisos en el móvil</h3>
      ${movil && !movil.on ? `<div class="ppf-movil"><p><strong>Notificaciones desactivadas</strong>${movil.perm === "denied" ? "Están bloqueadas: actívalas en Ajustes › Notificaciones › ProPymes." : "Actívalas para recibir los avisos que elijas."}</p>${movil.perm === "denied" ? "" : '<button type="button" class="ppf-activar">Activar</button>'}</div>` : ""}
      <div class="ppf-box">${Object.entries(perfil.tipos).map(([k, label]) => `<label class="ppf-row"><span class="ppf-ic">${svg(ICON[k])}</span><span class="ppf-tx"><strong>${esc(label)}</strong><small>${esc(DESC[k])}</small></span><input class="ppf-sw" type="checkbox" data-aviso="${k}"${perfil.avisos[k] !== false ? " checked" : ""}${avisosOn ? "" : " disabled"}></label>`).join("")}</div>
      <h3 class="ppf-sec">Cuenta</h3>
      <div class="ppf-box">
        ${signedInUser.usuario ? `<div class="ppf-row" style="cursor:default"><span class="ppf-ic">${svg('<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/>')}</span><span class="ppf-tx"><strong>Usuario</strong><small>${esc(signedInUser.usuario)}</small></span></div>` : ""}
        <button type="button" class="ppf-row ppf-cambiar" style="width:100%;border:0;background:none;text-align:left;font:inherit"><span class="ppf-ic">${svg('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>')}</span><span class="ppf-tx"><strong>Cambiar contraseña</strong><small>Te pediremos la actual</small></span><b style="color:#9aa1ad;font-size:20px">›</b></button>
      </div>
      <button class="ppf-salir logout-button" type="button">Cerrar sesión</button>
      <p class="ppf-pie">${esc(perfil.despacho)} · Área de cliente</p>`;
    const msg = card.querySelector(".ppf-msg"), input = card.querySelector('input[type="file"]');
    card.querySelector(".ppf-x").onclick = () => shell.remove();
    const elegir = () => input.click();
    card.querySelector(".ppf-cam").onclick = elegir;
    card.querySelector('[data-f="cambiar"]').onclick = elegir;
    input.onchange = async () => {
      const file = input.files?.[0]; if (!file) return;
      msg.style.color = "#6d7686"; msg.textContent = "Subiendo foto…";
      try { const data = await prepararFoto(file); Object.assign(perfil, await apiJson("/api/pp-cliente/foto", { method: "PUT", body: JSON.stringify({ data }) })); pintar(shell, movil); ponerChip(); }
      catch (e) { msg.style.color = ""; msg.textContent = e.message || "No se pudo subir la foto."; }
    };
    card.querySelector('[data-f="quitar"]')?.addEventListener("click", async () => {
      try { Object.assign(perfil, await apiJson("/api/pp-cliente/foto", { method: "DELETE" })); pintar(shell, movil); ponerChip(); }
      catch (e) { msg.textContent = e.message; }
    });
    card.querySelector(".ppf-activar")?.addEventListener("click", async ev => {
      ev.target.disabled = true; msg.textContent = "";
      try { await window.ppNativo.activar(); movil = movilCache = await window.ppNativo.estado(); pintar(shell, movil); }
      catch (e) { ev.target.disabled = false; msg.style.color = ""; msg.textContent = e.message; }
    });
    card.querySelectorAll("[data-aviso]").forEach(sw => sw.addEventListener("change", async () => {
      const k = sw.dataset.aviso;
      if (!sw.checked && !(await confirmar(k, perfil.tipos[k]))) { sw.checked = true; return; }
      sw.disabled = true; msg.textContent = "";
      try { perfil.avisos = (await apiJson("/api/pp-cliente/avisos", { method: "PUT", body: JSON.stringify({ [k]: sw.checked }) })).avisos; }
      catch (e) { sw.checked = !sw.checked; msg.style.color = ""; msg.textContent = e.message; }
      sw.disabled = false;
    }));
    card.querySelector(".ppf-cambiar").onclick = () => pantallaClave(false);
    card.querySelector(".ppf-salir").onclick = async () => {
      try { await apiJson("/api/auth/logout", { method: "POST" }); } catch {}
      location.reload();
    };
  }
  // Cambio de contraseña. Obligatorio (sin poder cerrar) cuando se entra con la contraseña provisional del correo.
  function pantallaClave(obligatoria) {
    if (document.querySelector(".ppf-clave")) return;
    const w = document.createElement("div"); w.className = "ppf-banner ppf-clave"; w.style.alignItems = "center";
    if (obligatoria) w.style.background = "linear-gradient(150deg,#07213d,#123b66)";
    const campo = (id, label, ac) => `<label style="display:grid;gap:6px;margin:0 0 12px;font-size:13px;font-weight:700;color:#0b1d33">${label}<input id="${id}" type="password" autocomplete="${ac}" style="font:16px/1.2 inherit;font-family:inherit;padding:13px 14px;border-radius:12px;border:1px solid #d9dde4;background:#fbfaf8;color:#0b1d33"></label>`;
    w.innerHTML = `<div><span class="ppf-ic" style="background:#f4ede2;color:#8a6a3e">${svg('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>')}</span>
      <h4>${obligatoria ? "Crea tu contraseña" : "Cambiar contraseña"}</h4>
      <p>${obligatoria ? "Has entrado con la contraseña provisional que te enviamos por correo. Para proteger tus documentos, elige ahora una contraseña tuya." : "Elige una contraseña nueva de al menos 8 caracteres."}</p>
      <form>${campo("ppfA", obligatoria ? "Contraseña provisional (la del correo)" : "Contraseña actual", "current-password")}${campo("ppfN", "Contraseña nueva (mínimo 8 caracteres)", "new-password")}${campo("ppfR", "Repite la contraseña nueva", "new-password")}
      <p class="ppf-msg" style="margin:0 0 10px" role="alert"></p>
      <div class="ppf-bts"><button class="ppf-no" type="submit">${obligatoria ? "Guardar y entrar" : "Guardar"}</button><button class="ppf-si" type="button" style="color:#4b5565">${obligatoria ? "Cerrar sesión" : "Cancelar"}</button></div></form></div>`;
    document.body.appendChild(w);
    const msg = w.querySelector(".ppf-msg"), form = w.querySelector("form");
    w.querySelector(".ppf-si").onclick = async () => {
      if (!obligatoria) return w.remove();
      try { await apiJson("/api/auth/logout", { method: "POST" }); } catch {}
      location.reload();
    };
    form.onsubmit = async e => {
      e.preventDefault(); msg.textContent = "";
      const a = form.ppfA.value, n = form.ppfN.value, r = form.ppfR.value;
      if (n.length < 8) return void (msg.textContent = "La contraseña nueva debe tener al menos 8 caracteres.");
      if (n !== r) return void (msg.textContent = "Las dos contraseñas nuevas no coinciden.");
      const bt = form.querySelector(".ppf-no"); bt.disabled = true;
      try {
        await apiJson("/api/pp-cliente/clave", { method: "PUT", body: JSON.stringify({ actual: a, nueva: n }) });
        signedInUser.cambiarClave = false; w.remove();
        // Con la contraseña provisional el servidor no daba los datos: se recarga para ver ya todo.
        if (obligatoria) setTimeout(() => location.reload(), 1600);
        const t = document.createElement("div"); t.className = "ppf-banner"; t.style.alignItems = "center";
        t.innerHTML = `<div style="text-align:center"><h4>Contraseña guardada</h4><p>A partir de ahora entra con tu correo y esta contraseña.</p><div class="ppf-bts"><button class="ppf-no" type="button">Entendido</button></div></div>`;
        t.querySelector("button").onclick = () => t.remove(); document.body.appendChild(t);
      } catch (error) { bt.disabled = false; msg.textContent = error.message || "No se pudo cambiar la contraseña."; }
    };
    setTimeout(() => form.ppfA.focus(), 50);
  }
  // La foto también en el botón de la cabecera del área de cliente (donde salen las iniciales).
  async function ponerChip() {
    if (!esCliente()) return;
    if (!perfil) { try { perfil = await apiJson("/api/pp-cliente/perfil"); } catch { return; } }
    document.querySelectorAll(".client-preview-user > span:first-child, .pp-chip-avatar").forEach(el => {
      el.classList.add("pp-chip-avatar");
      el.classList.toggle("con-foto", Boolean(perfil.foto));
      // Como fondo y no como <img>: el tema cambia las imágenes de la cabecera por el logo.
      el.textContent = perfil.foto ? "" : iniciales(signedInUser.name);
      if (perfil.foto) {
        el.style.setProperty("background-image", `url("${fotoUrl()}")`, "important");
        el.style.setProperty("background-size", "cover", "important");
        el.style.setProperty("background-position", "center", "important");
        el.style.setProperty("background-repeat", "no-repeat", "important");
      } else ["background-image", "background-size", "background-position", "background-repeat"].forEach(k => el.style.removeProperty(k));
    });
    document.querySelectorAll(".client-preview-user .profile-copy small").forEach(el => { el.textContent = "Mi perfil"; });
  }
  // «Perfil» (y cualquier acceso a «Mi cuenta») abre este perfil en las cuentas de cliente.
  const envolver = () => {
    const actual = window.openAccountPanel;
    if (typeof actual !== "function" || actual.__ppPerfil) return;
    const w = function () { if (esCliente()) return abrirPerfil(); return actual.apply(this, arguments); };
    w.__ppPerfil = true; window.openAccountPanel = w;
  };
  let chipHecho = false;
  setInterval(() => {
    envolver();
    if (!esCliente() || !document.body.classList.contains("client-preview-mode")) return;
    if (signedInUser.cambiarClave) pantallaClave(true);
    // El área de cliente se vuelve a dibujar a veces: si el botón ha perdido la foto, se pone otra vez.
    const chip = document.querySelector(".client-preview-user > span:first-child");
    if (!chipHecho || (chip && !chip.classList.contains("pp-chip-avatar"))) { chipHecho = true; ponerChip(); precargar(); }
  }, 500);
  envolver();
})();

// La app de ProPymes es solo para clientes: el despacho lo lleva todo (clientes de ProPymes incluidos) en la app
// de Asesoría Molinero. Si entra alguien del equipo, se le indica que vaya allí.
(() => {
  const AM = "https://app.asesoriamolinero.es";
  const esEquipo = () => { try { return Boolean(signedInUser && !["cliente", "demo"].includes(signedInUser.role)); } catch { return false; } };
  function aviso() {
    if (document.querySelector(".pp-solo-clientes")) return;
    const w = document.createElement("div"); w.className = "ppf-banner pp-solo-clientes";
    w.style.cssText = "align-items:center;background:linear-gradient(150deg,#07213d,#123b66);z-index:4300";
    w.innerHTML = `<div style="text-align:center"><img src="/app-icon-192.png" alt="" style="width:64px;height:64px;border-radius:16px;margin:4px auto 14px;display:block">
      <h4>Esta app es para los clientes</h4>
      <p>La gestión del despacho, también la de los clientes de ProPymes, se lleva en la app de <b>Asesoría Molinero</b>.</p>
      <div class="ppf-bts"><a class="ppf-no" href="${AM}" style="display:block;padding:14px;border-radius:14px;text-decoration:none;font-weight:700">Ir a la app del despacho</a>
      <button class="ppf-si" type="button" style="color:#4b5565">Cerrar sesión</button></div></div>`;
    w.querySelector(".ppf-si").onclick = async () => { try { await apiJson("/api/auth/logout", { method: "POST" }); } catch {} location.reload(); };
    document.body.appendChild(w);
  }
  setInterval(() => { if (esEquipo()) aviso(); else document.querySelector(".pp-solo-clientes")?.remove(); }, 700);
})();

// Debajo del blog: tarjeta para dejar una reseña en Google (ficha de ProPymes Asesores). No sale a los clientes de Molinero.
(() => {
  const RESENA = "https://g.page/r/CVTp-U93CLLBEBM/review";
  const est = document.createElement("style");
  est.textContent = `.pp-resena{display:flex;align-items:center;gap:14px;margin:14px 16px 6px;padding:16px 16px 16px 18px;border-radius:20px;text-decoration:none;color:#fff;
  background:radial-gradient(120% 140% at 100% 0%,#1d4e80 0%,transparent 55%),linear-gradient(140deg,#07213d,#123b66);box-shadow:0 10px 24px -14px rgba(7,33,61,.6)}
.pp-resena .pr-ic{flex:none;width:46px;height:46px;border-radius:14px;background:#fff;display:grid;place-items:center}
.pp-resena .pr-ic svg{width:26px;height:26px}
.pp-resena .pr-tx{flex:1;min-width:0}.pp-resena b{display:block;font-size:15.5px;line-height:1.25}.pp-resena small{display:block;margin-top:3px;font-size:13px;color:#c9d6e6;line-height:1.35}
.pp-resena .pr-est{display:block;margin-top:6px;color:#e9c46a;font-size:16px;letter-spacing:2px}
.pp-resena .pr-fl{flex:none;width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,.14);display:grid;place-items:center;font-size:18px}
.pp-resena:active{transform:scale(.985)}`;
  document.head.appendChild(est);
  const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2.1 5.1-4.4 6.7v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.2z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41.1 15.5 46 24 46z"/><path fill="#FBBC05" d="M11.8 28.3c-.4-1.3-.7-2.8-.7-4.3s.3-3 .7-4.3V14H4.5C3 17 2 20.4 2 24s1 7 2.5 10l7.3-5.7z"/><path fill="#EA4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.1 29.9 2 24 2 15.5 2 8.1 6.9 4.5 14l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg>';
  function poner() {
    const molinero = document.body.classList.contains("pp-molinero");
    const ya = document.querySelector(".pp-resena");
    if (molinero) { ya?.remove(); return; }
    const ancla = document.querySelector(".pp-blog-carrusel") || document.querySelector(".client-help-card");
    if (!ancla) return;
    if (ya && ya.previousElementSibling === ancla) return;
    const a = ya || document.createElement("a");
    if (!ya) {
      a.className = "pp-resena"; a.href = RESENA; a.target = "_blank"; a.rel = "noopener";
      a.innerHTML = `<span class="pr-ic">${G}</span><span class="pr-tx"><b>¿Te ayudamos bien? Cuéntalo en Google</b><small>Tu opinión ayuda a otras empresas y autónomos a encontrarnos. Solo es un minuto.</small><span class="pr-est">★★★★★</span></span><span class="pr-fl">›</span>`;
    }
    ancla.after(a);
  }
  let cola = false;
  new MutationObserver(() => { if (cola) return; cola = true; requestAnimationFrame(() => { cola = false; poner(); }); }).observe(document.body, { childList: true, subtree: true });
  poner();
})();

// Mensajes sin leer del despacho, como en WhatsApp: el número sale en «Mensajes» del inicio y en la barra inferior.
(() => {
  const esCliente = () => { try { return Boolean(signedInUser && signedInUser.role === "cliente"); } catch { return false; } };
  const est = document.createElement("style");
  est.textContent = `.pp-noleidos{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:999px;background:#25d366;color:#fff;font:700 12px/1 Inter,-apple-system,system-ui,sans-serif;box-shadow:0 0 0 2px #fff;pointer-events:none}
.pp-noleidos[hidden]{display:none!important}
.c2-fila .pp-noleidos{margin-left:auto;margin-right:6px;flex:none}
.pp-noleidos.en-icono{position:absolute;top:-6px;right:-10px;min-width:18px;height:18px;padding:0 5px}
html body .pp-noleidos{font-size:12px!important;line-height:1!important;color:#fff!important;font-weight:700!important;letter-spacing:0!important;text-indent:0!important;opacity:1!important}
html body .pp-noleidos.en-icono{font-size:11px!important}
.pp-noleidos[hidden]{display:none!important}`;
  document.head.appendChild(est);
  let total = 0, pidiendo = false;
  const botones = () => [...document.querySelectorAll("button")].filter(b => b.offsetParent && /^\s*Mensajes/.test([...b.childNodes].map(n => n.nodeType === 3 ? n.textContent : [...(n.childNodes || [])].filter(x => !(x.classList && x.classList.contains("pp-noleidos"))).map(x => x.textContent).join("")).join("")) && !b.closest(".ppf-shell,.ppl-shell"));
  function pintar() {
    for (const b of botones()) {
      const fila = b.classList.contains("c2-fila");
      let badge = b.querySelector(".pp-noleidos");
      if (!badge) {
        badge = document.createElement("span"); badge.className = "pp-noleidos";
        if (fila) { const flecha = b.lastElementChild; b.insertBefore(badge, flecha && flecha !== b.firstElementChild ? flecha : null); }
        else { const ic = b.querySelector("span") || b; if (getComputedStyle(ic).position === "static") ic.style.position = "relative"; badge.classList.add("en-icono"); ic.appendChild(badge); }
      }
      badge.hidden = !total; badge.textContent = total > 99 ? "99+" : String(total); badge.style.setProperty("font-size", fila ? "12px" : "11px", "important"); badge.style.setProperty("line-height", "1", "important"); if (total) badge.style.removeProperty("display"); else badge.style.setProperty("display", "none", "important");
      b.setAttribute("aria-label", total ? `Mensajes, ${total} sin leer` : "Mensajes");
    }
  }
  async function contar() {
    if (pidiendo || !esCliente() || document.hidden) return;
    pidiendo = true;
    try { const r = await fetch("/api/client-chat/unread", { credentials: "same-origin", cache: "no-store" }); if (r.ok) { total = Number((await r.json()).total) || 0; } } catch {}
    pidiendo = false; pintar();
  }
  setInterval(contar, 15000); setInterval(pintar, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) contar(); });
  // Al salir del chat (o leer mensajes) se recuenta enseguida.
  document.addEventListener("click", () => setTimeout(contar, 1500), true);
  setTimeout(contar, 1500);
})();

// Recuerda si esta app se usa con la vista de cliente para que, al recargar, no asome la del despacho
// (index.html oculta todo con «pp-arranque-cliente» hasta que la vista de cliente está montada).
(() => {
  const raiz = document.documentElement;
  const listo = () => {
    let u = null; try { u = signedInUser; } catch {}
    const cliente = document.body.classList.contains("client-preview-mode");
    if (cliente) { try { localStorage.setItem("ppVistaCliente", "1"); } catch {} raiz.classList.remove("pp-arranque-cliente"); return; }
    // Sin sesión (pantalla de acceso) o sesión del despacho fuera de la app: se deja de ocultar y se olvida.
    if (window.__authDecidida && (!u || (u.role !== "cliente" && !raiz.classList.contains("app-nativa")))) {
      try { localStorage.removeItem("ppVistaCliente"); } catch {}
      raiz.classList.remove("pp-arranque-cliente");
    }
  };
  setInterval(listo, 150);
  document.addEventListener("auth-decidida", () => setTimeout(listo, 0));
})();
