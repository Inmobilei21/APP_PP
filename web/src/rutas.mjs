// Direcciones de las páginas. Dos modos:
//  - limpias (por defecto): las mismas URL que la web antigua de Wix (/fiscal, /jurídico, /post/…),
//    para no perder posicionamiento. Requiere un servidor que sirva rutas sin «.html».
//  - html: archivos .html (alojamiento estático de Wix, que no sirve rutas sin extensión).
import { SERVICIOS } from "./datos.mjs";
const LIMPIAS = {
  inicio: "/", servicios: "/servicios", nosotros: "/nosotros", blog: "/blog", contacto: "/contacto",
  trabajo: "/trabajo", app: "/app", aviso: "/aviso-legal", privacidad: "/política-de-privacidad", cookies: "/política-de-cookies",
};
const HTML = {
  inicio: "/index.html", servicios: "/servicios.html", nosotros: "/nosotros.html", blog: "/blog.html", contacto: "/contacto.html",
  trabajo: "/trabaja-con-nosotros.html", app: "/app.html", aviso: "/aviso-legal.html", privacidad: "/privacidad.html", cookies: "/cookies.html",
};
// Ruta antigua de cada servicio (la de la web de Wix).
export const SERVICIO_ANTIGUO = {
  fiscal: "/fiscal", contable: "/contable", laboral: "/laboral", juridico: "/jurídico", "proteccion-de-datos": "/protección",
  auditoria: "/auditoría", financiero: "/financiero", administrativo: "/administrativo", personalizado: "/personalizado",
  seguros: "/seguros", emprendedores: "/emprendedores", subvenciones: "/subvenciones",
};
export const R = { ...LIMPIAS, limpias: true };
export function modo(limpias) {
  Object.assign(R, limpias ? LIMPIAS : HTML, { limpias });
}
R.srv = s => (R.limpias ? SERVICIO_ANTIGUO[s.slug] : `/servicio-${s.slug}.html`);
R.post = p => (R.limpias ? `/post/${p.slug}` : `/blog/${p.slug}.html`);
// Archivo donde se escribe cada ruta (en modo limpio: la ruta tal cual, sin la barra inicial).
export const archivoDe = ruta => (ruta === "/" ? "index.html" : ruta.replace(/^\//, "") + (R.limpias ? "" : ""));
export { SERVICIOS };
