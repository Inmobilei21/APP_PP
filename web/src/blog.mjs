// Artículos de Wix Blog → datos para las páginas (generar.mjs). El cuerpo (richContent de Wix) se
// convierte a HTML aquí, para escribirlo en la página y que Google lo lea sin JavaScript.
// La misma función se usa dentro de ExecuteWixAPI (se copia allí) y en el servidor de la web.

const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function htmlDeRico(nodes = []) {
  const texto = n => {
    let t = esc(n.textData?.text || "").replace(/\n/g, "<br>");
    for (const d of n.textData?.decorations || []) {
      if (d.type === "BOLD") t = `<strong>${t}</strong>`;
      else if (d.type === "ITALIC") t = `<em>${t}</em>`;
      else if (d.type === "UNDERLINE") t = `<u>${t}</u>`;
      else if (d.type === "LINK" && d.linkData?.link?.url) t = `<a href="${esc(d.linkData.link.url)}"${/^https?:/.test(d.linkData.link.url) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`;
    }
    return t;
  };
  const hijos = n => (n.nodes || []).map(nodo).join("");
  const nodo = n => {
    switch (n.type) {
      case "TEXT": return texto(n);
      case "PARAGRAPH": { const h = hijos(n); return h.trim() ? `<p>${h}</p>` : ""; }
      case "HEADING": { const l = Math.min(Math.max(n.headingData?.level || 2, 2), 4); return `<h${l}>${hijos(n)}</h${l}>`; }
      case "BULLETED_LIST": return `<ul>${hijos(n)}</ul>`;
      case "ORDERED_LIST": return `<ol>${hijos(n)}</ol>`;
      case "LIST_ITEM": return `<li>${(n.nodes || []).map(x => (x.type === "PARAGRAPH" ? hijos(x) : nodo(x))).join(" ")}</li>`;
      case "BLOCKQUOTE": return `<blockquote>${hijos(n)}</blockquote>`;
      case "DIVIDER": return "<hr>";
      default: return "";   // imágenes y otros bloques del editor: la portada va aparte
    }
  };
  return nodes.map(nodo).join("\n");
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
export const fechaCorta = iso => { const d = new Date(iso); return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; };

// post: lo que devuelve Wix Blog (con RICH_CONTENT). slug: la dirección que se quiere usar (/post/<slug>).
export function postDesdeWix(post, { slug, fecha } = {}) {
  const html = htmlDeRico(post.richContent?.nodes || []);
  const palabras = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const dateISO = fecha || post.firstPublishedDate;
  const resumen = String(post.excerpt || "").replace(/\s+/g, " ").replace(/\.\.\.$|…$/, "").trim();
  return {
    slug: slug || post.slug, title: post.title.replace(/^[^\p{L}\p{N}¿¡]+/u, "").trim(), excerpt: resumen ? `${resumen}…` : "",
    descripcion: (resumen.length > 155 ? resumen.slice(0, 152).replace(/\s+\S*$/, "") + "…" : resumen),
    dateISO, dateLabel: fechaCorta(dateISO), updatedISO: post.lastPublishedDate || dateISO,
    minutos: Math.max(1, Math.round(palabras / 200)),
    coverUrl: post.media?.wixMedia?.image?.url || "", coverAlt: post.title, html,
  };
}
