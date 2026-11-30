// Menú del móvil, año del pie y mapa bajo demanda (sin cookies de Google hasta que se pulsa).
(function () {
  var boton = document.querySelector(".cab-menu"), menu = document.getElementById("menu-movil");
  if (boton && menu) {
    boton.addEventListener("click", function () {
      var abierto = boton.getAttribute("aria-expanded") === "true";
      boton.setAttribute("aria-expanded", String(!abierto));
      boton.setAttribute("aria-label", abierto ? "Abrir menú" : "Cerrar menú");
      menu.hidden = abierto;
      document.body.style.overflow = abierto ? "" : "hidden";
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1180 && !menu.hidden) boton.click();
    });
  }
  document.querySelectorAll("[data-anio]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cargar-mapa]");
    if (!b) return;
    var caja = b.closest("[data-mapa]");
    var f = document.createElement("iframe");
    f.src = caja.getAttribute("data-mapa");
    f.title = "Mapa: oficina de ProPymes Asesores en Jaén";
    f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade";
    caja.replaceChildren(f);
  });
})();
