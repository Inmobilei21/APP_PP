// Formularios de Wix Forms (contacto y candidaturas), con el diseño de la web.
// Los campos salen del formulario guardado en Wix: si se cambian en el panel, la web los sigue.
import { createFormStore, FORM_ERROR } from "/js/wix/form-store.js";

var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
var TIPOS = { email: "email", url: "url", phone: "tel", number: "number", date: "date", time: "time", datetime: "datetime-local", password: "password" };
var AUTO = { email: "email", phone: "tel" };

document.querySelectorAll("form[data-form]").forEach(function (formEl) {
  var store = createFormStore({ formId: formEl.getAttribute("data-form") });
  var montado = false;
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
    if (pedido) {   // ?servicio=… desde la página de un servicio
      var sel = campos.find(function (f) { return f.control === "select" && (f.choices || []).some(function (c) { return c.value === pedido; }); });
      if (sel) { store.setValue(sel.target, pedido); formEl.elements[sel.target].value = pedido; }
    }
  }

  function render(s) {
    if (s.outcome) {
      if (s.outcome.url) { if (s.outcome.newTab) window.open(s.outcome.url, "_blank"); else location.href = s.outcome.url; return; }
      var msg = (s.outcome.message || "Gracias. Hemos recibido su mensaje y le contestaremos muy pronto.").split("\n").map(esc).join("<br>");
      formEl.innerHTML = '<div class="gracias"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><h3>Mensaje enviado</h3><p>' + msg + "</p></div>";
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
    var c = e.target; if (!c.name) return;
    store.setValue(c.name, c.type === "checkbox" ? c.checked : c.value);
  });
  formEl.addEventListener("change", function (e) {
    var c = e.target; if (!c.name) return;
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
