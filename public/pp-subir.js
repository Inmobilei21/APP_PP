/* PP · Botón «+» en el centro de la barra inferior del área de cliente.
   Opciones: escanear documento (cámara, varias hojas), adjuntar fotos (galería) o adjuntar documento (Archivos).
   Las hojas escaneadas o las fotos de una misma factura se unen en un solo PDF. Antes de enviar se elige
   «Facturas recibidas» o «Facturas emitidas» y el nombre del archivo. Se guarda en su carpeta del servidor
   (POST /api/cliente/documentos → CLIENTES/<cliente>/ENVIADO POR EL CLIENTE/<Facturas …>/<fecha> <nombre>.pdf). */
(() => {
  "use strict";
  if (window.__ppSubir) return; window.__ppSubir = true;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const usuario = () => { try { return signedInUser || null; } catch { return null; } };
  const esCliente = () => ["cliente", "demo"].includes(usuario()?.role) || document.body.classList.contains("client-preview-mode");
  const cliente = () => { try { return clientPreviewName || usuario()?.client || ""; } catch { return usuario()?.client || ""; } };
  const MAX_LADO = 2200, CALIDAD = 0.82, MAX_BYTES = 19 * 1024 * 1024;
  const IC = {
    mas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    escanear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M4 12h16"/></svg>',
    fotos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
    documento: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    recibida: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 20h14"/></svg>',
    emitida: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 20h14"/></svg>',
  };

  const css = document.createElement("style");
  css.textContent = `
/* Isla inferior con un hueco cóncavo en el centro; el «+» va suelto en su círculo, sin tocar la isla. */
html body:not(#pp):not(#pp).client-preview-mode .c2-nav.pp-con-mas{grid-template-columns:repeat(2,1fr) 84px repeat(2,1fr)!important;background:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
.c2-nav .pp-hueco{display:block;pointer-events:none}
.pp-isla{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));height:68px;z-index:3099;pointer-events:none;filter:drop-shadow(0 12px 16px rgba(10,36,63,.2)) drop-shadow(0 0 1px rgba(10,36,63,.12))}
.pp-isla i{position:absolute;inset:0;border-radius:24px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);
  -webkit-mask:radial-gradient(circle 37px at 50% 4px,transparent 36.5px,#000 37.5px);mask:radial-gradient(circle 37px at 50% 4px,transparent 36.5px,#000 37.5px)}
.pp-mas{position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px) + 68px - 4px - 29px);z-index:3101;width:58px;height:58px;margin-left:-29px;border-radius:50%;border:0;display:grid;place-items:center;padding:0;cursor:pointer;
  background:linear-gradient(145deg,#1a3f6b,#07213d);color:#e9d6b6;box-shadow:0 10px 20px -6px rgba(7,33,61,.55),inset 0 1px 0 rgba(255,255,255,.12);transition:transform .15s;-webkit-tap-highlight-color:transparent}
.pp-mas:active{transform:scale(.93)}.pp-mas svg{width:26px;height:26px;display:block}
.pp-isla[hidden],.pp-mas[hidden]{display:none!important}
.pps-capa{position:fixed;inset:0;touch-action:none;overscroll-behavior:contain;z-index:100100;background:rgba(7,33,61,.45);display:flex;align-items:flex-end;justify-content:center;font-family:Inter,system-ui,sans-serif;animation:ppsFondo .2s ease}
@keyframes ppsFondo{from{background:rgba(7,33,61,0)}}@keyframes ppsSube{from{transform:translateY(100%)}to{transform:none}}
.pps-hoja{width:100%;max-width:560px;background:#fff;border-radius:26px 26px 0 0;padding:10px 18px calc(env(safe-area-inset-bottom,0px) + 22px);box-shadow:0 -10px 40px rgba(7,33,61,.25);animation:ppsSube .26s cubic-bezier(.2,.8,.2,1);color:#07213d;max-height:92vh;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}
.pps-asa{width:40px;height:5px;border-radius:5px;background:#d9dee6;margin:0 auto 14px}
.pps-hoja h3{margin:0 0 4px;font-size:19px}.pps-hoja>p{margin:0 0 16px;color:#5b6475;font-size:14px}
.pps-opcion{display:flex;align-items:center;gap:14px;width:100%;padding:14px;margin:0 0 10px;border:1.5px solid #ece6dc;border-radius:18px;background:#fbfaf7;font:inherit;color:inherit;text-align:left;cursor:pointer}
.pps-opcion:active{background:#f4efe6}.pps-opcion i{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:#07213d;color:#e9d6b6;flex:0 0 auto}.pps-opcion i svg{width:24px;height:24px}
.pps-opcion b{display:block;font-size:16px}.pps-opcion small{display:block;color:#5b6475;font-size:13px;margin-top:2px}
.pps-cancelar{display:block;width:100%;padding:14px;border:0;border-radius:16px;background:#f1f3f6;color:#07213d;font:600 16px Inter,system-ui,sans-serif;margin-top:4px;cursor:pointer}
.pps-paginas{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 12px;margin:0 -2px 6px;-webkit-overflow-scrolling:touch}
.pps-pag{position:relative;flex:0 0 auto;width:92px;height:124px;border-radius:12px;overflow:hidden;background:#eef1f5;box-shadow:0 2px 8px rgba(7,33,61,.12)}
.pps-pag img{width:100%;height:100%;object-fit:cover;display:block}.pps-pag em{position:absolute;left:6px;bottom:6px;background:rgba(7,33,61,.8);color:#fff;font:600 11px Inter,system-ui,sans-serif;font-style:normal;padding:2px 7px;border-radius:999px}
.pps-pag button{position:absolute;top:5px;right:5px;width:24px;height:24px;border-radius:50%;border:0;background:rgba(7,33,61,.75);color:#fff;font-size:15px;line-height:1;cursor:pointer}
.pps-pag.archivo{display:grid;place-items:center;text-align:center;padding:8px;background:#fbfaf7;border:1.5px solid #ece6dc}.pps-pag.archivo span{font-size:11px;color:#334155;word-break:break-word;line-height:1.25}.pps-pag.archivo img{width:38px;height:auto;margin:0 auto 6px}
.pps-anadir{flex:0 0 auto;width:92px;height:124px;border-radius:12px;border:1.5px dashed #c9b99e;background:#fff;color:#94713e;font:600 12px Inter,system-ui,sans-serif;cursor:pointer;display:grid;place-items:center;align-content:center;gap:6px}.pps-anadir b{font-size:26px;font-weight:400;line-height:1}
.pps-ajuste{display:flex;align-items:center;gap:10px;font-size:14px;color:#1f2937;margin:2px 0 14px}.pps-ajuste input{width:20px;height:20px;accent-color:#07213d}
.pps-etq{display:block;font-size:13px;font-weight:700;color:#334155;margin:4px 0 8px}
.pps-tipos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.pps-tipo{display:grid;justify-items:center;gap:6px;padding:14px 8px;border:2px solid #e3dccf;border-radius:16px;background:#fff;font:600 14px Inter,system-ui,sans-serif;color:#07213d;cursor:pointer}
.pps-tipo svg{width:26px;height:26px;color:#94713e}.pps-tipo.on{border-color:#07213d;background:#07213d;color:#fff}.pps-tipo.on svg{color:#e9d6b6}
.pps-nombre{width:100%;box-sizing:border-box;padding:13px 14px;border:1.5px solid #d6dde6;border-radius:14px;font:16px Inter,system-ui,sans-serif;color:#07213d;margin-bottom:6px}
.pps-ayuda{font-size:12px;color:#6b7280;margin:0 0 14px}
.pps-enviar{display:block;width:100%;padding:16px;border:0;border-radius:16px;background:#07213d;color:#fff;font:700 16px Inter,system-ui,sans-serif;cursor:pointer}.pps-enviar:disabled{opacity:.5}
.pps-error{color:#b91c1c;font-size:14px;min-height:1em;margin:8px 0 0}
.pps-hecho{text-align:center;padding:16px 4px 6px}.pps-hecho .ok{width:70px;height:70px;border-radius:50%;background:#e7f6ee;color:#16a34a;display:grid;place-items:center;font-size:36px;margin:0 auto 14px}
.pps-hecho h3{margin:0 0 6px}.pps-hecho p{color:#475569;margin:0 0 18px}`;
  document.head.appendChild(css);

  // ---------- Botón «+» en la barra ----------
  let isla = null, boton = null;
  function ponerBoton() {
    const nav = document.querySelector("body.client-preview-mode .c2-nav");
    const visible = nav && esCliente() && nav.getClientRects().length > 0 && getComputedStyle(nav).display !== "none" && getComputedStyle(nav).visibility !== "hidden";
    // ¿Hay otra pantalla encima de la barra (chat, visor, perfil…)? Entonces tampoco se ve el «+».
    let tapada = false;
    if (visible) { const b1 = nav.querySelector(":scope > button"), r = b1?.getBoundingClientRect(); const el = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); tapada = !!el && !nav.contains(el) && !el.closest(".pp-isla,.pp-mas"); }
    if (!visible || tapada) { if (isla) isla.hidden = true; if (boton) boton.hidden = true; return; }
    if (!nav.querySelector(".pp-hueco")) {
      const hueco = document.createElement("span"); hueco.className = "pp-hueco"; hueco.setAttribute("aria-hidden", "true");
      const botones = [...nav.querySelectorAll(":scope > button")];
      nav.insertBefore(hueco, botones[2] || null); nav.classList.add("pp-con-mas");
    }
    if (!isla) { isla = document.createElement("div"); isla.className = "pp-isla"; isla.innerHTML = "<i></i>"; document.body.appendChild(isla); }
    if (!boton) {
      boton = document.createElement("button"); boton.type = "button"; boton.className = "pp-mas"; boton.innerHTML = IC.mas;
      boton.setAttribute("aria-label", "Añadir documento o foto");
      boton.addEventListener("click", e => { e.preventDefault(); menu(); });
      document.body.appendChild(boton);
    }
    isla.hidden = false; boton.hidden = false;
  }
  setInterval(ponerBoton, 300);

  // ---------- Hoja inferior ----------
  // Mientras la ventana está abierta, el fondo no se mueve (en iPhone hace falta fijar la página).
  let scrollGuardado = null;
  function bloquearFondo() {
    if (scrollGuardado !== null) return;
    scrollGuardado = window.scrollY;
    Object.assign(document.body.style, { position: "fixed", top: `-${scrollGuardado}px`, left: "0", right: "0", width: "100%", overflow: "hidden" });
  }
  function soltarFondo() {
    if (scrollGuardado === null) return;
    const y = scrollGuardado; scrollGuardado = null;
    for (const k of ["position", "top", "left", "right", "width", "overflow"]) document.body.style[k] = "";
    window.scrollTo(0, y);
  }
  function hoja(html) {
    document.querySelector(".pps-capa")?.remove();
    bloquearFondo();
    const capa = document.createElement("div"); capa.className = "pps-capa";
    capa.innerHTML = `<div class="pps-hoja" role="dialog" aria-modal="true"><div class="pps-asa"></div>${html}</div>`;
    capa.addEventListener("click", e => { if (e.target === capa) cerrar(); });
    document.body.appendChild(capa);
    return capa.querySelector(".pps-hoja");
  }
  const cerrar = () => { document.querySelector(".pps-capa")?.remove(); soltarFondo(); };
  function elegir({ accept, multiple, capture }) {
    return new Promise(resolve => {
      const i = document.createElement("input"); i.type = "file"; i.accept = accept; i.multiple = !!multiple;
      if (capture) i.setAttribute("capture", "environment");
      i.style.display = "none"; document.body.appendChild(i);
      i.addEventListener("change", () => { resolve([...i.files]); i.remove(); }, { once: true });
      i.click();
    });
  }
  function menu() {
    const h = hoja(`<h3>Añadir</h3><p>Envía facturas y documentos a tu asesor. Se guardan en tu carpeta.</p>
      <button type="button" class="pps-opcion" data-o="escanear"><i>${IC.escanear}</i><span><b>Escanear documento</b><small>Con la cámara. Si tiene varias hojas, se unen en un PDF.</small></span></button>
      <button type="button" class="pps-opcion" data-o="fotos"><i>${IC.fotos}</i><span><b>Adjuntar fotos</b><small>Desde tu galería. Puedes elegir varias.</small></span></button>
      <button type="button" class="pps-opcion" data-o="documento"><i>${IC.documento}</i><span><b>Adjuntar documento</b><small>PDF u otros archivos desde Archivos.</small></span></button>
      <button type="button" class="pps-cancelar">Cancelar</button>`);
    h.querySelector(".pps-cancelar").addEventListener("click", cerrar);
    h.querySelectorAll("[data-o]").forEach(b => b.addEventListener("click", async () => {
      const o = b.dataset.o;
      const files = await elegir(o === "escanear" ? { accept: "image/*", capture: true } : o === "fotos" ? { accept: "image/*", multiple: true } : { accept: "application/pdf,.pdf,image/*", multiple: true });
      if (!files.length) return;
      preparar(o, files);
    }));
  }

  // ---------- Páginas (imágenes) ----------
  const esImagen = f => /^image\//i.test(f.type || "") || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name || "");
  const esPdf = f => f.type === "application/pdf" || /\.pdf$/i.test(f.name || "");
  function cargarImagen(file) {
    return new Promise((ok, ko) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => ok({ im, u }); im.onerror = () => { URL.revokeObjectURL(u); ko(new Error("No se pudo leer la imagen.")); }; im.src = u; });
  }
  // Foto → JPEG reducido (y, si se escanea, en blanco y negro con contraste, como un escáner)
  async function aPagina(file, escaner) {
    const { im, u } = await cargarImagen(file);
    const k = Math.min(1, MAX_LADO / Math.max(im.naturalWidth, im.naturalHeight));
    const w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); ctx.drawImage(im, 0, 0, w, h); URL.revokeObjectURL(u);
    if (escaner) {
      const d = ctx.getImageData(0, 0, w, h), px = d.data, hist = new Uint32Array(256), lum = new Uint8ClampedArray(w * h);
      for (let i = 0, j = 0; i < px.length; i += 4, j++) { const l = (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) | 0; lum[j] = l; hist[l]++; }
      const n = w * h; let acc = 0, lo = 0, hi = 255;
      for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > n * 0.02) { lo = v; break; } }
      acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > n * 0.25) { hi = v; break; } }
      const rango = Math.max(30, hi - lo);
      for (let i = 0, j = 0; i < px.length; i += 4, j++) { const v = Math.max(0, Math.min(255, ((lum[j] - lo) * 255) / rango)); px[i] = px[i + 1] = px[i + 2] = v; }
      ctx.putImageData(d, 0, 0);
    }
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", CALIDAD));
    return { blob, w, h, url: URL.createObjectURL(blob) };
  }
  // PDF con una página por imagen JPEG (ancho A4, alto proporcional a la foto)
  async function pdfDe(paginas) {
    const enc = new TextEncoder(), partes = [], offsets = [];
    let pos = 0;
    const add = d => { const b = typeof d === "string" ? enc.encode(d) : d; partes.push(b); pos += b.length; };
    const n = paginas.length, obj = id => { offsets[id] = pos; };
    add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    obj(1); add("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    obj(2); add(`2 0 obj\n<< /Type /Pages /Count ${n} /Kids [${paginas.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>\nendobj\n`);
    for (let i = 0; i < n; i++) {
      const p = paginas[i], ancho = 595.28, alto = +(ancho * p.h / p.w).toFixed(2), bytes = new Uint8Array(await p.blob.arrayBuffer());
      const pag = 3 + i * 3, img = pag + 1, cont = pag + 2, flujo = `q ${ancho} 0 0 ${alto} 0 0 cm /Im0 Do Q`;
      obj(pag); add(`${pag} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ancho} ${alto}] /Resources << /XObject << /Im0 ${img} 0 R >> >> /Contents ${cont} 0 R >>\nendobj\n`);
      obj(img); add(`${img} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`); add(bytes); add("\nendstream\nendobj\n");
      obj(cont); add(`${cont} 0 obj\n<< /Length ${flujo.length} >>\nstream\n${flujo}\nendstream\nendobj\n`);
    }
    const total = 3 + n * 3, inicio = pos;
    let xref = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) xref += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    add(`${xref}trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${inicio}\n%%EOF\n`);
    return new Blob(partes, { type: "application/pdf" });
  }

  // ---------- Pantalla de preparación: hojas, tipo de factura y nombre ----------
  async function preparar(origen, files) {
    const h = hoja(`<h3>${origen === "escanear" ? "Documento escaneado" : origen === "fotos" ? "Fotos" : "Documentos"}</h3><p>Preparando…</p>`);
    const paginas = [], archivos = [];
    let escaner = origen === "escanear", unir = true, tipo = "", error = "";
    const procesar = async lista => {
      for (const f of lista) {
        if (origen !== "documento" || (esImagen(f) && !esPdf(f))) {
          try { paginas.push({ ...(await aPagina(f, escaner)), file: f }); } catch (e) { error = e.message; }
        } else if (esPdf(f)) archivos.push(f);
        else error = "Solo se pueden enviar PDF o fotos.";
      }
    };
    await procesar(files);
    const pintar = () => {
      const hayImgs = paginas.length, varias = paginas.length > 1;
      h.innerHTML = `<div class="pps-asa"></div><h3>${origen === "escanear" ? "Documento escaneado" : origen === "fotos" ? "Fotos" : "Documentos"}</h3>
        <p>${hayImgs ? `${paginas.length} ${paginas.length === 1 ? "hoja" : "hojas"}` : ""}${hayImgs && archivos.length ? " · " : ""}${archivos.length ? `${archivos.length} ${archivos.length === 1 ? "archivo" : "archivos"}` : ""}. ${origen === "escanear" ? "Si la factura tiene más hojas, añádelas." : ""}</p>
        <div class="pps-paginas">
          ${paginas.map((p, i) => `<div class="pps-pag"><img src="${p.url}" alt="Hoja ${i + 1}"><em>${i + 1}</em><button type="button" data-quitar="${i}" aria-label="Quitar hoja ${i + 1}">×</button></div>`).join("")}
          ${archivos.map((f, i) => `<div class="pps-pag archivo"><div><img src="/icons/pdf.png?v=1" alt=""><span>${esc(f.name)}</span></div><button type="button" data-quitar-arch="${i}" aria-label="Quitar">×</button></div>`).join("")}
          ${origen !== "documento" ? `<button type="button" class="pps-anadir" data-anadir><b>+</b>${origen === "escanear" ? "Añadir hoja" : "Añadir foto"}</button>` : ""}
        </div>
        ${varias ? `<label class="pps-ajuste"><input type="checkbox" data-unir ${unir ? "checked" : ""}> Es un solo documento (unir las ${paginas.length} hojas en un PDF)</label>` : ""}
        ${hayImgs && origen !== "escanear" ? `<label class="pps-ajuste"><input type="checkbox" data-escaner ${escaner ? "checked" : ""}> Mejorar como escáner (blanco y negro)</label>` : ""}
        <span class="pps-etq">¿Qué es?</span>
        <div class="pps-tipos"><button type="button" class="pps-tipo ${tipo === "Facturas recibidas" ? "on" : ""}" data-tipo="Facturas recibidas">${IC.recibida}Recibida<small style="font-weight:400;font-size:12px;opacity:.8">de un proveedor</small></button><button type="button" class="pps-tipo ${tipo === "Facturas emitidas" ? "on" : ""}" data-tipo="Facturas emitidas">${IC.emitida}Emitida<small style="font-weight:400;font-size:12px;opacity:.8">a un cliente tuyo</small></button><button type="button" class="pps-tipo ${tipo === "Otros documentos" ? "on" : ""}" data-tipo="Otros documentos">${IC.documento}Otros<small style="font-weight:400;font-size:12px;opacity:.8">contratos, préstamos…</small></button></div>
        <span class="pps-etq">Nombre del archivo</span>
        <input class="pps-nombre" data-nombre maxlength="100" placeholder="Ej.: Factura luz noviembre" value="${esc(h.dataset.nombre || "")}" autocomplete="off">
        <p class="pps-ayuda">Se guarda en tu carpeta, en ${tipo ? `«${esc(tipo)}»` : "la carpeta del tipo de factura que elijas"}.</p>
        <button type="button" class="pps-enviar" data-enviar ${(!paginas.length && !archivos.length) ? "disabled" : ""}>Adjuntar</button>
        <p class="pps-error" data-error>${esc(error)}</p>
        <button type="button" class="pps-cancelar" data-cancelar>Cancelar</button>`;
      const nombre = h.querySelector("[data-nombre]");
      nombre.addEventListener("input", () => { h.dataset.nombre = nombre.value; });
      h.querySelector("[data-cancelar]").addEventListener("click", cerrar);
      h.querySelectorAll("[data-quitar]").forEach(b => b.addEventListener("click", () => { const [p] = paginas.splice(+b.dataset.quitar, 1); URL.revokeObjectURL(p.url); pintar(); }));
      h.querySelectorAll("[data-quitar-arch]").forEach(b => b.addEventListener("click", () => { archivos.splice(+b.dataset.quitarArch, 1); pintar(); }));
      h.querySelector("[data-unir]")?.addEventListener("change", e => { unir = e.target.checked; });
      h.querySelector("[data-escaner]")?.addEventListener("change", async e => {
        escaner = e.target.checked; error = "";
        const originales = paginas.splice(0).map(p => { URL.revokeObjectURL(p.url); return p.file; });
        for (const f of originales) try { paginas.push({ ...(await aPagina(f, escaner)), file: f }); } catch (er) { error = er.message; }
        pintar();
      });
      h.querySelectorAll("[data-tipo]").forEach(b => b.addEventListener("click", () => { tipo = b.dataset.tipo; pintar(); }));
      h.querySelector("[data-anadir]")?.addEventListener("click", async () => {
        const mas = await elegir(origen === "escanear" ? { accept: "image/*", capture: true } : { accept: "image/*", multiple: true });
        if (mas.length) { await procesar(mas); pintar(); }
      });
      h.querySelector("[data-enviar]").addEventListener("click", () => enviar());
    };
    async function enviar() {
      const errorEl = h.querySelector("[data-error]"), boton = h.querySelector("[data-enviar]");
      const nombre = (h.dataset.nombre || "").trim().replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").slice(0, 100);
      if (!tipo) { errorEl.textContent = "Elige si es una factura recibida, emitida u otro documento."; return; }
      if (!nombre) { errorEl.textContent = "Escribe un nombre para el archivo."; h.querySelector("[data-nombre]").focus(); return; }
      boton.disabled = true; boton.textContent = "Preparando…"; errorEl.textContent = "";
      try {
        // Lo que se envía: un PDF con todas las hojas, o cada foto por separado, y los PDF tal cual.
        const envios = [];
        if (paginas.length) {
          if (unir || paginas.length === 1) envios.push({ blob: await pdfDe(paginas), tipo: "application/pdf" });
          else paginas.forEach(p => envios.push({ blob: p.blob, tipo: "image/jpeg" }));
        }
        archivos.forEach(f => envios.push({ blob: f, tipo: "application/pdf" }));
        const grande = envios.find(e => e.blob.size > MAX_BYTES);
        if (grande) throw new Error("El documento supera los 20 MB. Prueba con menos hojas o envíalas por separado.");
        const demo = usuario()?.role === "demo";
        for (let i = 0; i < envios.length; i++) {
          const e = envios[i], ext = e.tipo === "application/pdf" ? "pdf" : "jpg";
          const nombreArchivo = `${nombre}${envios.length > 1 ? ` (${i + 1})` : ""}.${ext}`;
          boton.textContent = envios.length > 1 ? `Enviando ${i + 1} de ${envios.length}…` : "Enviando…";
          let enviado = false;
          if (!demo) {
            const data = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = () => ko(r.error); r.readAsDataURL(e.blob); });
            const r = await fetch("/api/cliente/documentos", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ client: cliente(), folder: tipo, note: "", name: nombreArchivo, data }) });
            if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(d.error || "No se pudo enviar el documento."); }
            enviado = true;
          }
          try { await window.ppGuardarEnviado?.({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: nombreArchivo, size: e.blob.size, type: e.tipo, folder: tipo, note: "", sent: enviado, date: new Date().toISOString(), blob: new File([e.blob], nombreArchivo, { type: e.tipo }) }); } catch {}
        }
        paginas.forEach(p => URL.revokeObjectURL(p.url));
        h.innerHTML = `<div class="pps-asa"></div><div class="pps-hecho"><div class="ok">✓</div><h3>${demo ? "Guardado" : "Enviado a tu asesor"}</h3><p>${demo ? "Cuenta de demostración: se guarda solo en este dispositivo." : `«${esc(nombre)}» se ha guardado en tu carpeta, en ${esc(tipo)}.`}</p><button type="button" class="pps-enviar" data-otro>Añadir otro</button><button type="button" class="pps-cancelar" data-cerrar>Cerrar</button></div>`;
        h.querySelector("[data-otro]").addEventListener("click", menu);
        h.querySelector("[data-cerrar]").addEventListener("click", cerrar);
      } catch (e) { errorEl.textContent = e.message || "No se pudo enviar."; boton.disabled = false; boton.textContent = "Adjuntar"; }
    }
    pintar();
  }
})();
