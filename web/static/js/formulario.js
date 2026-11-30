// Formularios de Wix Forms (contacto y candidaturas), con el diseño de la web.
// Los campos salen del formulario guardado en Wix: si se cambian en el panel, la web los sigue.
import { createFormStore, FORM_ERROR } from "/js/wix/form-store.js";

var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
var TIPOS = { email: "email", url: "url", phone: "tel", number: "number", date: "date", time: "time", datetime: "datetime-local", password: "password" };
var AUTO = { email: "email", phone: "tel" };

// Documentos adjuntos (solo en el formulario con data-adjuntos): se envían después del formulario a /api/adjuntos,
// que los hace llegar a la carpeta «CONSULTAS WEB» del despacho. Opcionales: el formulario funciona igual sin ellos.
var ADJ_EXT = ["pdf", "jpg", "jpeg", "png", "webp", "heic", "heif", "doc", "docx", "xls", "xlsx"];
var ADJ_MAX = 5, ADJ_TOTAL = 20 * 1024 * 1024;
var CLIP = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21 11.5-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l8-8"/></svg>';
var tamano = function (n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1).replace(".", ",") + " MB"; };
var BLOQUE_ADJ = '<div class="adjuntos">' +
  '<div class="adj-cab">' + CLIP + '<div><p class="adj-tit">¿Nos adelanta la documentación?</p>' +
  '<p class="adj-txt">Adjunte facturas, nóminas, escrituras o esa carta de Hacienda que le preocupa: llegaremos a la primera conversación con su caso ya estudiado.</p></div></div>' +
  '<label class="adj-zona"><input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.doc,.docx,.xls,.xlsx,image/*,application/pdf">' +
  '<span><b>Elegir archivos</b> o arrástrelos aquí</span><small>Opcional · PDF, fotos, Word o Excel · hasta 5 archivos y 20 MB</small></label>' +
  '<ul class="adj-lista"></ul><p class="err adj-err" hidden></p></div>';

document.querySelectorAll("form[data-form]").forEach(function (formEl) {
  var store = createFormStore({ formId: formEl.getAttribute("data-form") });
  var montado = false;
  var conAdjuntos = formEl.hasAttribute("data-adjuntos"), archivos = [], adjEnviado = false;

  function pintarAdjuntos(aviso) {
    var lista = formEl.querySelector(".adj-lista"), err = formEl.querySelector(".adj-err");
    if (!lista) return;
    lista.innerHTML = archivos.map(function (f, i) {
      return '<li><span class="adj-nombre">' + esc(f.name) + '</span><span class="adj-peso">' + tamano(f.size) + '</span><button type="button" class="adj-quitar" data-quitar="' + i + '" aria-label="Quitar ' + esc(f.name) + '">×</button></li>';
    }).join("");
    err.hidden = !aviso; err.textContent = aviso || "";
  }
  function anadir(lista) {
    var aviso = "";
    Array.prototype.forEach.call(lista, function (f) {
      var ext = String(f.name).toLowerCase().split(".").pop();
      var total = archivos.reduce(function (t, x) { return t + x.size; }, 0);
      if (ADJ_EXT.indexOf(ext) < 0) aviso = "«" + f.name + "» no es un PDF, una foto, un Word o un Excel.";
      else if (archivos.length >= ADJ_MAX) aviso = "Puede adjuntar como máximo " + ADJ_MAX + " archivos.";
      else if (total + f.size > ADJ_TOTAL) aviso = "Los archivos no pueden superar 20 MB en total.";
      else if (!archivos.some(function (x) { return x.name === f.name && x.size === f.size; })) archivos.push(f);
    });
    pintarAdjuntos(aviso);
  }
  function leer(f) {
    return new Promise(function (ok, mal) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(",")[1] || ""); };
      r.onerror = function () { mal(r.error); };
      r.readAsDataURL(f);
    });
  }
  function enviarAdjuntos(s) {
    var estado = formEl.querySelector(".adj-estado");
    var campos = (s.form.fields || []).filter(function (f) { return f.control !== "checkbox" && f.label && s.values[f.target]; })
      .map(function (f) { return [f.label, String(s.values[f.target])]; });
    var valor = function (re) { var c = campos.find(function (x) { return re.test(x[0]); }); return c ? c[1] : ""; };
    Promise.all(archivos.map(leer)).then(function (datos) {
      return fetch("/api/adjuntos", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: valor(/nombre/i), email: valor(/mail|correo/i), servicio: valor(/servicio/i), campos: campos,
          archivos: archivos.map(function (f, i) { return { nombre: f.name, data: datos[i] }; }) }) });
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || ""); return d; }); })
      .then(function () { if (estado) { estado.className = "adj-estado ok"; estado.textContent = archivos.length === 1 ? "También hemos recibido su documento." : "También hemos recibido sus " + archivos.length + " documentos."; } })
      .catch(function (e) {
        if (estado) { estado.className = "adj-estado mal"; estado.innerHTML = esc(e.message || "No hemos podido recibir los documentos.") + ' Puede enviarlos a <a href="mailto:info@propymesasesores.es">info@propymesasesores.es</a>.'; }
      });
  }
  var pedido = new URLSearchParams(location.search).get("servicio");

  function etiqueta(f) {
    var t = esc(f.label);
    return t.replace(/política de privacidad/i, '<a href="/privacidad.html" target="_blank">$&</a>');
  }
  function campo(f, s) {
    var v = s.values[f.target], req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
    var lab = f.showLabel === false ? ' class="sr"' : "", h = "";
    var comunes = ' id="' + f.target + '" name="' + f.target + '"' + (f.readOnly ? " disabled" : "") + (f.required ? " required" : "");
    if (f.control === "checkbox") {
      return '<div class="campo"><label class="campo-check"><input type="checkbox"' + comunes + (v === true ? " checked" : "") + "><span>" + etiqueta(f) + req + "</span></label>" +
        '<p class="err" data-err="' + f.target + '" hidden></p></div>';
    }
    h += '<div class="campo"><label for="' + f.target + '"' + lab + ">" + esc(f.label) + req + "</label>";
    if (f.control === "textarea") {
      h += "<textarea" + comunes + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + (f.validation && f.validation.maxLength ? ' maxlength="' + f.validation.maxLength + '"' : "") + ">" + esc(v || "") + "</textarea>";
    } else if (f.control === "select") {
      h += "<select" + comunes + '><option value="">' + esc(f.placeholder || "Elija una opción") + "</option>" +
        (f.choices || []).map(function (c) { return '<option value="' + esc(c.value) + '"' + (v === c.value ? " selected" : "") + ">" + esc(c.label) + "</option>"; }).join("") + "</select>";
    } else if (["payment", "appointment", "unknown", "file", "signature", "address", "checkboxGroup", "tags", "radio", "rating"].indexOf(f.control) >= 0 && f.control !== "radio") {
      h += '<p class="ayuda">Este campo no se puede rellenar desde la web.</p>';
    } else if (f.control === "radio") {
      h += (f.choices || []).map(function (c) { return '<label class="campo-check"><input type="radio" name="' + f.target + '" value="' + esc(c.value) + '"' + (v === c.value ? " checked" : "") + "><span>" + esc(c.label) + "</span></label>"; }).join("");
    } else {
      h += "<input" + comunes + ' type="' + (TIPOS[f.control] || "text") + '"' + (AUTO[f.control] ? ' autocomplete="' + AUTO[f.control] + '"' : "") +
        (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + ' value="' + esc(v || "") + '">';
    }
    if (f.description) h += '<p class="ayuda">' + esc(f.description) + "</p>";
    return h + '<p class="err" data-err="' + f.target + '" hidden></p></div>';
  }

  function montar(s) {
    var paso = s.form.steps[s.step] || s.form.steps[0];
    var campos = s.form.fields.filter(function (f) { return !paso || !f.stepId || f.stepId === paso.id; });
    formEl.innerHTML = campos.map(function (f) { return campo(f, s); }).join("") +
      '<p class="form-err" data-form-err hidden></p><button class="btn btn-arena" type="submit">' + esc(s.form.submitText || "Enviar") + "</button>";
    montado = true;
    if (conAdjuntos) {
      var checks = formEl.querySelectorAll(".campo-check"), ancla = checks.length ? checks[checks.length - 1].closest(".campo") : formEl.querySelector("[data-form-err]");
      ancla.insertAdjacentHTML("beforebegin", BLOQUE_ADJ);
      var zona = formEl.querySelector(".adj-zona"), input = zona.querySelector("input");
      input.addEventListener("change", function () { anadir(input.files); input.value = ""; });
      ["dragenter", "dragover"].forEach(function (t) { zona.addEventListener(t, function (e) { e.preventDefault(); zona.classList.add("sobre"); }); });
      ["dragleave", "drop"].forEach(function (t) { zona.addEventListener(t, function (e) { e.preventDefault(); zona.classList.remove("sobre"); }); });
      zona.addEventListener("drop", function (e) { if (e.dataTransfer) anadir(e.dataTransfer.files); });
      formEl.querySelector(".adj-lista").addEventListener("click", function (e) {
        var b = e.target.closest("[data-quitar]"); if (!b) return;
        archivos.splice(+b.getAttribute("data-quitar"), 1); pintarAdjuntos("");
      });
    }
    if (pedido) {   // ?servicio=… desde la página de un servicio
      var sel = campos.find(function (f) { return f.control === "select" && (f.choices || []).some(function (c) { return c.value === pedido; }); });
      if (sel) { store.setValue(sel.target, pedido); formEl.elements[sel.target].value = pedido; }
    }
  }

  function render(s) {
    if (s.outcome) {
      if (s.outcome.url) { if (s.outcome.newTab) window.open(s.outcome.url, "_blank"); else location.href = s.outcome.url; return; }
      var msg = (s.outcome.message || "Gracias. Hemos recibido su mensaje y le contestaremos muy pronto.").split("\n").map(esc).join("<br>");
      if (adjEnviado) return;
      formEl.innerHTML = '<div class="gracias"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><h3>Mensaje enviado</h3><p>' + msg + "</p>" +
        (archivos.length ? '<p class="adj-estado">Subiendo sus documentos…</p>' : "") + "</div>";
      if (archivos.length) { adjEnviado = true; enviarAdjuntos(s); }
      return;
    }
    if (!s.form) {
      if (s.errors && s.errors[FORM_ERROR]) formEl.innerHTML = '<p class="form-err">No se pudo cargar el formulario. Escríbanos a <a href="mailto:info@propymesasesores.es">info@propymesasesores.es</a> o llámenos al 953 24 40 01.</p>';
      return;
    }
    if (s.closed) { formEl.innerHTML = '<p class="estado">' + esc(s.form.disabledMessage || "Este formulario no admite envíos ahora mismo.") + "</p>"; return; }
    if (!montado) montar(s);
    formEl.querySelectorAll("[data-err]").forEach(function (p) {
      var t = p.getAttribute("data-err"), e = s.errors[t], c = formEl.elements[t];
      p.hidden = !e; p.textContent = e || "";
      if (c && c.setAttribute) { if (e) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid"); }
    });
    var fe = formEl.querySelector("[data-form-err]");
    if (fe) { fe.hidden = !s.errors[FORM_ERROR]; fe.textContent = s.errors[FORM_ERROR] || ""; }
    var b = formEl.querySelector("button[type=submit]");
    if (b) { b.disabled = !!s.loading; b.setAttribute("aria-busy", String(!!s.loading)); b.textContent = s.loading ? "Enviando…" : (s.form.submitText || "Enviar"); }
  }

  formEl.addEventListener("input", function (e) {
    var c = e.target; if (!c.name || c.type === "file") return;
    store.setValue(c.name, c.type === "checkbox" ? c.checked : c.value);
  });
  formEl.addEventListener("change", function (e) {
    var c = e.target; if (!c.name || c.type === "file") return;
    store.setValue(c.name, c.type === "checkbox" ? c.checked : c.value);
  });
  formEl.addEventListener("focusout", function (e) { if (e.target.name) store.validate(e.target.name); });
  formEl.addEventListener("submit", function (e) {
    var s = store.getState();
    if (s.form && s.step < s.form.steps.length - 1) store.next(e); else store.submit(e);
  });
  store.subscribe(render);
  render(store.getState());
  store.start();
});
