// Genera todas las páginas de la web como { ruta: html } (más sitemap.xml y robots.txt).
//   generar({ posts, limpias, wix })
//   - posts: artículos del blog ya convertidos (ver blog.mjs). Se escriben en el HTML: Google los lee sin JavaScript.
//   - limpias: URL iguales a la web antigua (/fiscal, /post/…). false → archivos .html (alojamiento estático de Wix).
//   - wix: imágenes desde Wix Media en lugar de /img/.
import { SERVICIOS, EMPRESA as E, conMedia } from "./datos.mjs";
import { pagina } from "./plantilla.mjs";
import * as P from "./paginas.mjs";
import { sprite } from "./iconos.mjs";
import { TEXTOS } from "./textos.mjs";
import { R, modo } from "./rutas.mjs";

// Título SEO de un artículo: como mucho 60 caracteres (lo que muestra Google).
const tituloPost = p => {
  const t = p.tituloSeo || p.title;
  if (`${t} | ProPymes`.length <= 60) return `${t} | ProPymes`;
  return t.length <= 60 ? t : t.slice(0, 59).replace(/\s+\S*$/, "") + "…";
};
const faqLd = t => ({ "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

// Portada con el diseño de la marca para los artículos que no tienen foto (SVG generado con el título).
const escX = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function portadaSvg(titulo) {
  const palabras = String(titulo).split(/\s+/), lineas = [];
  for (const w of palabras) { const u = lineas[lineas.length - 1]; if (u && (u + " " + w).length <= 22) lineas[lineas.length - 1] = u + " " + w; else lineas.push(w); }
  const l = lineas.slice(0, 4), tam = l.length > 3 ? 58 : 66, y0 = 315 - ((l.length - 1) * tam * 1.15) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14345c"/><stop offset="1" stop-color="#07213d"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#f)"/><circle cx="1080" cy="560" r="300" fill="#c9a46e" opacity=".08"/><circle cx="1140" cy="80" r="160" fill="#c9a46e" opacity=".06"/>
<rect x="160" y="${y0 - tam - 34}" width="70" height="6" rx="3" fill="#c9a46e"/>
<text x="160" y="${y0 - tam - 50}" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="700" letter-spacing="5" fill="#c9a46e">BLOG · PROPYMES ASESORES</text>
${l.map((t, i) => `<text x="160" y="${y0 + i * tam * 1.15}" font-family="Georgia, 'Times New Roman', serif" font-size="${tam}" fill="#ffffff">${escX(t)}</text>`).join("\n")}
<text x="160" y="560" font-family="Helvetica, Arial, sans-serif" font-size="22" fill="#dcc39a">www.propymesasesores.es · Jaén</text></svg>`;
}

export function listaPaginas(posts = []) {
  // Todas las tarjetas del blog llevan la portada de la marca (mismo estilo); la foto, si la hay, va dentro del artículo.
  for (const p of posts) { p.portadaMarca = `/img/portadas/${p.slug}.svg`; if (!p.coverUrl) { p.coverUrl = p.portadaMarca; p.portadaGenerada = true; } }
  // Para Google y para compartir hace falta una imagen JPG/PNG: la portada generada también se guarda en PNG (blog-despacho.mjs).
  const imagenPost = p => p.portadaGenerada ? `${E.web}${encodeURI(`/img/portadas/${p.slug}.png`)}` : (/^https?:/.test(p.coverUrl) ? p.coverUrl : `${E.web}${encodeURI(p.coverUrl)}`);
  const lista = [
    { ruta: R.inicio, activo: "inicio", titulo: "Asesoría en Jaén para pymes y autónomos | ProPymes",
      descripcion: "Asesoría fiscal, contable, laboral y jurídica en Jaén para pymes y autónomos. Oficina en Avda. de Granada. Primera consulta sin compromiso.",
      cuerpo: P.inicio(posts), jsonLd: P.ldNegocio },
    { ruta: R.servicios, activo: "servicios", titulo: "Servicios de asesoría para pymes en Jaén | ProPymes",
      descripcion: "Fiscal, contable, laboral, jurídico, protección de datos, auditoría, seguros, subvenciones y más: todos los servicios de ProPymes en Jaén.",
      cuerpo: P.servicios() },
    ...SERVICIOS.map(s => {
      const t = TEXTOS[s.slug] || {};
      return { ruta: R.srv(s), activo: "servicios", titulo: `${t.titulo || `${s.nombre} en Jaén`} | ProPymes`,
        descripcion: t.desc || s.intro, cuerpo: P.servicio(s),
        jsonLd: [{ "@context": "https://schema.org", "@type": "Service", name: t.titulo || s.nombre, serviceType: s.nombre, description: t.desc || s.intro,
          areaServed: { "@type": "City", name: "Jaén" }, url: `${E.web}${encodeURI(R.srv(s))}`,
          provider: { "@type": "AccountingService", name: "ProPymes Asesores", url: E.web, telephone: "+34 953 24 40 01", logo: E.logo, sameAs: E.perfiles } }, ...(t.faq ? [faqLd(t)] : [])] };
    }),
    { ruta: R.nosotros, activo: "nosotros", titulo: "Nuestro equipo de asesores en Jaén | ProPymes",
      descripcion: "Asesores fiscales, contables y auditores con más de cuatro décadas de experiencia, en la Avenida de Granada de Jaén. Conozca ProPymes.",
      cuerpo: P.nosotros(), jsonLd: { "@context": "https://schema.org", "@type": "AboutPage", url: `${E.web}${encodeURI(R.nosotros)}`,
        mainEntity: { "@type": "AccountingService", name: "ProPymes Asesores", legalName: E.razon, taxID: E.nif, url: E.web, telephone: "+34 953 24 40 01", logo: E.logo, sameAs: E.perfiles, image: `${E.web}/img/compartir.jpg`,
          address: { "@type": "PostalAddress", streetAddress: E.direccion, postalCode: E.cp, addressLocality: E.ciudad, addressCountry: "ES" },
          knowsAbout: SERVICIOS.map(s => s.nombre),
          department: ["Fiscal y contable", "Laboral", "Jurídico", "Auditoría"].map(n => ({ "@type": "Organization", name: `Área ${n.toLowerCase()} de ProPymes Asesores` })) } } },
    { ruta: R.blog, activo: "blog", titulo: "Blog de actualidad fiscal y laboral | ProPymes",
      descripcion: "Novedades fiscales, plazos y consejos prácticos para pymes y autónomos de Jaén, explicados con claridad por el equipo de ProPymes.",
      cuerpo: P.blog(posts) },
    { ruta: R.contacto, activo: "contacto", titulo: "Contacto y cita previa en Jaén | ProPymes",
      descripcion: "Contacte con ProPymes en Jaén: 953 24 40 01, WhatsApp, correo o formulario. Avenida de Granada 29. Pida cita sin compromiso.",
      cuerpo: P.contacto(), scripts: ["/js/formulario.js", "/js/cita.js"], jsonLd: P.ldNegocio },
    { ruta: R.trabajo, activo: "trabajo", titulo: "Trabaja con nosotros en Jaén | ProPymes",
      descripcion: "Únase al equipo de ProPymes Asesores en Jaén: asesoría fiscal, contable, laboral y jurídica. Envíenos su candidatura.",
      cuerpo: P.trabajo(), scripts: ["/js/formulario.js"] },
    { ruta: R.app, titulo: "App del área de cliente | ProPymes",
      descripcion: "La app de ProPymes para iPhone y Android: su documentación, declaraciones, mensajes con su asesor y avisos de plazos, siempre a mano.",
      cuerpo: P.app() },
    { ruta: R.aviso, titulo: "Aviso legal y condiciones de uso | ProPymes", descripcion: "Aviso legal de la web de ProPymes Asesores: titular, condiciones de uso, propiedad intelectual y legislación aplicable.", cuerpo: P.avisoLegal() },
    { ruta: R.privacidad, titulo: "Política de privacidad | ProPymes", descripcion: "Cómo trata ProPymes Asesores sus datos personales: finalidades, conservación, destinatarios y cómo ejercer sus derechos.", cuerpo: P.privacidad() },
    { ruta: R.cookies, titulo: "Política de cookies | ProPymes", descripcion: "Qué cookies usa la web de ProPymes Asesores y cómo puede desactivarlas desde su navegador.", cuerpo: P.cookies() },
  ];
  for (const p of posts) {
    const otros = posts.filter(x => x !== p);
    lista.push({ ruta: R.post(p), activo: "blog", tipo: "article", titulo: tituloPost(p), descripcion: p.descripcion,
      imagen: imagenPost(p), cuerpo: P.articulo(p, otros), prioridad: 0.6, lastmod: p.updatedISO || p.dateISO,
      jsonLd: { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.descripcion,
        datePublished: p.dateISO, dateModified: p.updatedISO || p.dateISO, image: { "@type": "ImageObject", url: imagenPost(p), width: 1200, height: 630 },
        mainEntityOfPage: `${E.web}${encodeURI(R.post(p))}`,
        author: { "@type": "Organization", name: "Equipo de asesores de ProPymes", url: `${E.web}${encodeURI(R.nosotros)}#equipo`,
          parentOrganization: { "@type": "AccountingService", name: "ProPymes Asesores", url: E.web } },
        publisher: { "@type": "Organization", name: "ProPymes Asesores", url: E.web, logo: { "@type": "ImageObject", url: `${E.web}/img/logo-horizontal.png` } } } });
  }
  return lista;
}

// Ruta pública → archivo (en modo .html, «/» es index.html).
const archivo = ruta => (ruta === "/" || ruta === "/index.html" ? "index.html" : ruta.replace(/^\//, ""));

// Versión en Markdown de cada página, para agentes de IA (se sirve en <ruta>.md y al pedir «Accept: text/markdown»).
export const rutaMd = ruta => (ruta === "/" || ruta === "/index.html" ? "/index.md" : `${ruta.replace(/\.html$/, "")}.md`);
const entidades = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'", nbsp: " ", laquo: "«", raquo: "»", middot: "·", ndash: "–", mdash: "—", hellip: "…", euro: "€" };
function aMarkdown(html) {
  const abs = u => /^(https?:|mailto:|tel:)/.test(u) ? u : `${E.web}${u.startsWith("/") ? "" : "/"}${u}`;
  let t = String(html)
    .replace(/<(script|style|svg|noscript|form|template|iframe)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(button|select|input|textarea|label)\b[\s\S]*?(<\/\1>|\/?>)/gi, "");
  t = t.replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, x) => `\n\n${"#".repeat(Math.min(6, Math.max(2, +n)))} ${x.replace(/<[^>]+>/g, "").trim()}\n\n`)
    .replace(/<a\b[^>]*href="([^"#][^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, h, x) => { const txt = x.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); return txt ? `[${txt}](${abs(h.replace(/&amp;/g, "&"))})` : ""; })
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, x) => `**${x.trim()}**`)
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, x) => x.trim() ? `*${x.trim()}*` : "")
    .replace(/<li\b[^>]*>/gi, "\n- ").replace(/<\/li>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|section|article|ul|ol|header|footer|blockquote|dl|dt|dd|tr|table|figure|figcaption)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#?\w+);/g, (m, k) => entidades[k] ?? (k[0] === "#" ? String.fromCodePoint(k[1] === "x" ? parseInt(k.slice(2), 16) : +k.slice(1)) : m));
  return t.split("\n").map(l => l.replace(/[ \t]+/g, " ").trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
function paginaMd(p) {
  const url = `${E.web}${encodeURI(p.ruta === "/index.html" ? "/" : p.ruta)}`;
  const fm = `---\ntitle: ${JSON.stringify(p.titulo.replace(/\s*\|.*$/, ""))}\nurl: ${url}\nlang: es\nagent:\n  search: ${E.web}/.well-known/search?q={query}\n  index: ${E.web}/llms.txt\n---\n\n`;
  return `${fm}# ${p.titulo.replace(/\s*\|.*$/, "")}\n\n> ${p.descripcion}\n\nFuente: ${url}\n\n${aMarkdown(p.cuerpo)}\n\n---\n\n${E.nombre} · ${E.direccion}, ${E.cp} ${E.ciudad} · Tel. ${E.telefono} · WhatsApp +${E.whatsapp} · ${E.email} · Cita: ${E.web}/contacto#cita\n`;
}

export function generar({ posts = [], limpias = true, wix = false } = {}) {
  modo(limpias);
  const hoy = new Date().toISOString().slice(0, 10);
  const lista = listaPaginas(posts);
  const out = { "img/iconos.svg": sprite() };
  for (const p of posts) out[`img/portadas/${p.slug}.svg`] = portadaSvg(p.title);
  for (const p of lista) { out[archivo(p.ruta)] = wix ? conMedia(pagina(p)) : pagina(p); if (p.indexar !== false) out[rutaMd(p.ruta).replace(/^\//, "")] = paginaMd(p); }
  out["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${lista.map(p => `  <url><loc>${E.web}${encodeURI(p.ruta === "/index.html" ? "/" : p.ruta)}</loc><lastmod>${(p.lastmod || hoy).slice(0, 10)}</lastmod></url>`).join("\n")}
</urlset>
`;
  out[limpias ? "404" : "404.html"] = pagina({ ruta: "/404", titulo: "Página no encontrada | ProPymes", descripcion: "La página que busca no existe.", indexar: false,
    cuerpo: `<section class="ph"><div class="ph-in"><p class="eyebrow">Error 404</p><h1>Esta página ya no existe</h1><p class="ph-texto">Puede que la dirección haya cambiado. Estas son las secciones principales:</p>
<div class="chips"><a href="${R.inicio}">Inicio</a><a href="${R.servicios}">Servicios</a><a href="${R.blog}">Blog</a><a href="${R.contacto}">Contacto</a></div></div></section>` });
  // llms.txt (llmstxt.org): resumen de la web para buscadores y asistentes con IA.
  const url = r => `${E.web}${encodeURI(r)}`;
  out["llms.txt"] = `# ${E.nombre}

> Asesoría en Jaén para pymes y autónomos: fiscal, contable, laboral, jurídica, protección de datos, auditoría, seguros y subvenciones. Oficina en ${E.direccion}, ${E.cp} ${E.ciudad}. Teléfono ${E.telefono}. ${E.horario}.

ProPymes Asesores acompaña a empresas y autónomos de Jaén y provincia con un servicio integral: impuestos, contabilidad, nóminas, contratos y trámites. Los clientes tienen área privada y app (iPhone y Android) con su documentación y mensajes con su asesor. La primera consulta es sin compromiso, en la oficina, por teléfono o por videollamada, y se puede reservar en línea.

## Servicios

${SERVICIOS.map(s => `- [${s.nombre}](${url(R.srv(s))}): ${TEXTOS[s.slug]?.desc || s.intro}`).join("\n")}

## Empresa y contacto

- [Nuestro equipo](${url(R.nosotros)}): quiénes somos y cómo trabajamos.
- [Contacto y cita previa](${url(R.contacto)}): teléfono ${E.telefono}, WhatsApp, correo ${E.email} y reserva de cita en línea.
- [App del área de cliente](${url(R.app)}): documentación, declaraciones, mensajes y avisos de plazos.
- [Trabaja con nosotros](${url(R.trabajo)})

## Blog

${posts.map(p => `- [${p.title}](${url(R.post(p))}): ${p.descripcion}`).join("\n") || "- Próximamente."}

## Optional

- [Aviso legal](${url(R.aviso)})
- [Política de privacidad](${url(R.privacidad)})
- [Mapa del sitio](${E.web}/sitemap.xml)
`;
  // Señales de contenido (contentsignals.org): sí a buscadores y a que los asistentes de IA lean y citen la web;
  // no a usar los textos para entrenar modelos. Los robots que solo entrenan, fuera; los de búsqueda y respuesta, dentro.
  const entrenar = ["GPTBot", "ClaudeBot", "CCBot", "Google-Extended", "Applebot-Extended", "meta-externalagent", "Bytespider", "anthropic-ai", "cohere-training-data-crawler"];
  const buscar = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "DuckAssistBot", "MistralAI-User"];
  out["robots.txt"] = `# Uso del contenido: búsqueda y respuestas de IA sí, entrenamiento de modelos no.
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /

${buscar.map(b => `User-agent: ${b}`).join("\n")}
Allow: /

${entrenar.map(b => `User-agent: ${b}`).join("\n")}
Disallow: /

Sitemap: ${E.web}/sitemap.xml
`;
  return out;
}
export { conMedia, listaPaginas as _lista };
