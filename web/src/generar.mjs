// Punto de entrada para generar las páginas sin sistema de archivos (dentro de Wix): devuelve { ruta: html }.
import { SERVICIOS, EMPRESA as E, conMedia } from "./datos.mjs";
import { pagina } from "./plantilla.mjs";
import * as P from "./paginas.mjs";
import { sprite } from "./iconos.mjs";
export { listaPaginas };
function listaPaginas() {
  return [
    { archivo: "index.html", activo: "inicio", titulo: "ProPymes Asesores · Asesoría fiscal, contable, laboral y jurídica en Jaén",
      descripcion: "Asesoría en Jaén para pymes y autónomos: impuestos, contabilidad, nóminas, contratos, protección de datos, auditoría, seguros y subvenciones. Primera consulta sin compromiso.",
      cuerpo: P.inicio(), scripts: ["/js/blog.js"], jsonLd: P.ldNegocio },
    { archivo: "servicios.html", activo: "servicios", titulo: "Servicios de asesoría para pymes y autónomos",
      descripcion: "Asesoramiento fiscal, contable, laboral y jurídico, protección de datos, auditoría, financiero, gestión administrativa, seguros, emprendedores y subvenciones en Jaén.",
      cuerpo: P.servicios() },
    ...SERVICIOS.map(s => ({ archivo: `servicio-${s.slug}.html`, activo: "servicios", titulo: `${s.nombre} en Jaén`,
      descripcion: `${s.intro} ProPymes Asesores, asesoría en Jaén para pymes y autónomos.`.slice(0, 300), cuerpo: P.servicio(s),
      jsonLd: { "@context": "https://schema.org", "@type": "Service", name: s.nombre, serviceType: s.nombre, description: s.intro, areaServed: "Jaén",
        provider: { "@type": "AccountingService", name: "ProPymes Asesores", url: E.web } } })),
    { archivo: "nosotros.html", activo: "nosotros", titulo: "Nosotros", descripcion: "Asesores fiscales, contables y auditores con más de cuatro décadas de experiencia, en la Avenida de Granada de Jaén.", cuerpo: P.nosotros() },
    { archivo: "blog.html", activo: "blog", titulo: "Blog: actualidad fiscal, laboral y empresarial", descripcion: "Novedades fiscales, plazos y consejos prácticos para pymes y autónomos, por ProPymes Asesores.", cuerpo: P.blog(), scripts: ["/js/blog.js"] },
    { archivo: "articulo.html", activo: "blog", titulo: "Blog", descripcion: "Artículo del blog de ProPymes Asesores.", cuerpo: P.articulo(), scripts: ["/js/articulo.js"] },
    { archivo: "contacto.html", activo: "contacto", titulo: "Contacto y cita previa", descripcion: "Contacte con ProPymes Asesores en Jaén: teléfono 953 24 40 01, WhatsApp, correo o formulario. Avenida de Granada 29. Pida cita sin compromiso.", cuerpo: P.contacto(), scripts: ["/js/formulario.js"], jsonLd: P.ldNegocio },
    { archivo: "trabaja-con-nosotros.html", activo: "trabajo", titulo: "Trabaja con nosotros", descripcion: "Únase al equipo de ProPymes Asesores en Jaén. Envíenos su candidatura.", cuerpo: P.trabajo(), scripts: ["/js/formulario.js"] },
    { archivo: "app.html", titulo: "App del área de cliente", descripcion: "La app de ProPymes Asesores para iPhone y Android: documentación, declaraciones, mensajes con su asesor y avisos.", cuerpo: P.app() },
    { archivo: "aviso-legal.html", titulo: "Aviso legal", descripcion: "Aviso legal de la web de ProPymes Asesores.", cuerpo: P.avisoLegal() },
    { archivo: "privacidad.html", titulo: "Política de privacidad", descripcion: "Política de privacidad de la web de ProPymes Asesores.", cuerpo: P.privacidad() },
    { archivo: "cookies.html", titulo: "Política de cookies", descripcion: "Política de cookies de la web de ProPymes Asesores.", cuerpo: P.cookies() },
  ];
}
// wix: true → imágenes desde Wix Media (para subir); false → las locales de static/img.
export function generar({ wix = false } = {}) {
  const out = { "img/iconos.svg": sprite() };
  for (const p of listaPaginas()) out[p.archivo] = wix ? conMedia(pagina(p)) : pagina(p);
  return out;
}
export { conMedia };
