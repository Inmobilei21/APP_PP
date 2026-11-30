// Formularios de la web (contacto y candidaturas), sin Wix. El HTML va en la página (paginas.mjs);
// aquí se valida, se leen los documentos adjuntos y se envía todo a /api/consulta, que lo hace llegar
// a la app del despacho (Gestión › Web) con un aviso al móvil.
var ADJ_EXT = ["pdf", "jpg", "jpeg", "png", "webp", "heic", "heif", "doc", "docx", "xls", "xlsx"];
var ADJ_MAX = 5, ADJ_TOTAL = 20 * 1024 * 1024;
var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
var tamano = function (n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1).replace(".", ",") + " MB"; };
var leer = function (f) {
  return new Promise(function (ok, mal) {
    var r = new FileReader();
    r.onload = function () { ok(String(r.result).split(",")[1] || ""); };
    r.onerror = function () { mal(r.error); };
    r.readAsDataURL(f);
  });
};

document.querySelectorAll("form[data-consulta]").forEach(function (form) {
  var tipo = form.getAttribute("data-consulta"), archivos = [], enviando = false;
  var boton = form.querySelector("button[type=submit]"), textoBoton = boton.textContent;

  // ?servicio=… desde la página de un servicio
  var pedido = new URLSearchParams(location.search).get("servicio");
  var sel = form.elements.servicio;
  if (pedido && sel) Array.prototype.forEach.call(sel.options, function (o) { if (o.value === pedido) sel.value = pedido; });

  // --- Documentos adjuntos ---
  function pintar(aviso) {
    var lista = form.querySelector(".adj-lista"), err = form.querySelector(".adj-err");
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
    pintar(aviso);
  }
  var zona = form.querySelector(".adj-zona");
  if (zona) {
    var input = zona.querySelector("input[type=file]");
    input.addEventListener("change", function () { anadir(input.files); input.value = ""; });
    ["dragenter", "dragover"].forEach(function (t) { zona.addEventListener(t, function (e) { e.preventDefault(); zona.classList.add("sobre"); }); });
    ["dragleave", "drop"].forEach(function (t) { zona.addEventListener(t, function (e) { e.preventDefault(); zona.classList.remove("sobre"); }); });
    zona.addEventListener("drop", function (e) { if (e.dataTransfer) anadir(e.dataTransfer.files); });
    form.querySelector(".adj-lista").addEventListener("click", function (e) {
      var b = e.target.closest("[data-quitar]"); if (!b) return;
      archivos.splice(+b.getAttribute("data-quitar"), 1); pintar("");
    });
  }

  // --- Validación ---
  function error(campo, mensaje) {
    var p = form.querySelector('[data-err="' + campo.id + '"]');
    if (p) { p.hidden = !mensaje; p.textContent = mensaje || ""; }
    if (mensaje) campo.setAttribute("aria-invalid", "true"); else campo.removeAttribute("aria-invalid");
    return !mensaje;
  }
  function validar(campo) {
    if (!campo || !campo.id || campo.type === "file" || campo.name === "web") return true;
    var v = campo.type === "checkbox" ? campo.checked : String(campo.value).trim();
    if (campo.required && !v) return error(campo, campo.type === "checkbox" ? "Debe aceptar la política de privacidad." : "Este campo es obligatorio.");
    if (campo.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return error(campo, "Revise el correo electrónico.");
    return error(campo, "");
  }
  // El error se quita mientras se escribe (no al salir del campo: el salto de la página haría fallar el siguiente clic).
  function revisar(e) {
    if (e.target.getAttribute("aria-invalid")) validar(e.target);
    var fe = form.querySelector("[data-form-err]");
    if (fe && !fe.hidden && !form.querySelector("[aria-invalid=true]") && !enviando) fe.hidden = true;
  }
  form.addEventListener("input", revisar);
  form.addEventListener("change", revisar);

  // --- Envío ---
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (enviando) return;
    var ok = true, primero = null;
    Array.prototype.forEach.call(form.elements, function (c) { if (!validar(c)) { ok = false; primero = primero || c; } });
    var fe = form.querySelector("[data-form-err]");
    if (!ok) { fe.hidden = false; fe.textContent = "Revise los campos marcados."; if (primero) primero.focus(); return; }
    fe.hidden = true;
    enviando = true; boton.disabled = true; boton.setAttribute("aria-busy", "true");
    boton.textContent = archivos.length ? "Enviando documentos…" : "Enviando…";
    var v = function (n) { return form.elements[n] ? String(form.elements[n].value).trim() : ""; };
    Promise.all(archivos.map(leer)).then(function (datos) {
      return fetch("/api/consulta", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo: tipo, nombre: v("nombre"), email: v("email"), telefono: v("telefono"), empresa: v("empresa"),
          servicio: v("servicio"), mensaje: v("mensaje"), web: v("web"), origen: location.pathname,
          archivos: archivos.map(function (f, i) { return { nombre: f.name, data: datos[i] }; }) }) });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || "No se pudo enviar."); return d; });
    }).then(function () {
      var docs = archivos.length ? " Hemos recibido también " + (archivos.length === 1 ? "su documento." : "sus " + archivos.length + " documentos.") : "";
      form.innerHTML = '<div class="gracias"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' +
        "<h3>" + (tipo === "candidatura" ? "Candidatura enviada" : "Mensaje enviado") + "</h3><p>" +
        (tipo === "candidatura" ? "Gracias por su interés en ProPymes. Leeremos su candidatura con atención." : "Gracias. Le contestaremos en menos de 24 horas laborables.") + docs + "</p></div>";
    }).catch(function (err) {
      enviando = false; boton.disabled = false; boton.removeAttribute("aria-busy"); boton.textContent = textoBoton;
      fe.hidden = false;
      fe.innerHTML = esc(err.message || "No se pudo enviar.") + ' Si el problema continúa, escríbanos a <a href="mailto:info@propymesasesores.es">info@propymesasesores.es</a> o llámenos al 953 24 40 01.';
    });
  });
});
