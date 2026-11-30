// Calendario de reservas de Cal.com integrado en Contacto (#cita). Se carga al acercarse a la sección.
const caja = document.querySelector(".cal-reserva[data-cal]");
if (caja) {
  const cargar = () => {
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
    const Cal = window.Cal;
    Cal("init", "cita", { origin: "https://cal.com" });
    caja.id = "cal-reserva";
    Cal.ns.cita("inline", { elementOrSelector: "#cal-reserva", calLink: caja.dataset.cal, config: { layout: "month_view", theme: "light" } });
    Cal.ns.cita("ui", { theme: "light", hideEventTypeDetails: false, layout: "month_view",
      cssVarsPerTheme: { light: { "cal-brand": "#07213d" } } });
    Cal.ns.cita("on", { action: "linkReady", callback: () => caja.querySelector(".estado")?.remove() });
  };
  if ("IntersectionObserver" in window && location.hash !== "#cita") {
    const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); cargar(); } }, { rootMargin: "600px" });
    o.observe(caja);
  } else cargar();
}
