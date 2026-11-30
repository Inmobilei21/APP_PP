// Blog en vivo: lee los artículos publicados en Wix Blog (sitio «ProPymes Asesores (web nueva)»)
// como un visitante y vuelve a generar la web en web/dist. Lo llama servidor.mjs al arrancar y cada 30 min,
// así un artículo nuevo publicado en el panel de Wix aparece en la web sin tocar el código.
// Los artículos que ya estaban en la web antigua conservan su dirección (/post/<slug antiguo>) y su fecha.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generar } from "./src/generar.mjs";
import { WIX } from "./src/datos.mjs";
import { htmlDeRico } from "./src/blog.mjs";
import { cargarPosts } from "./build.mjs";

const RAIZ = dirname(fileURLToPath(import.meta.url)), DIST = join(RAIZ, "dist");
// Restos del editor: enlaces sin texto y elementos de lista vacíos.
const limpiar = h => h.replace(/<a [^>]*>(\s|<\/?strong>|<\/?em>)*<\/a>/g, " ").replace(/<li>\s*<\/li>/g, "");
const clave = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();

async function postsDeWix() {
  const tok = await (await fetch("https://www.wixapis.com/oauth2/token", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId: WIX.clientId, grantType: "anonymous" }) })).json();
  if (!tok.access_token) throw new Error("sin token de visitante");
  const posts = [];
  let cursor = null;
  for (let i = 0; i < 20; i++) {
    const r = await fetch("https://www.wixapis.com/blog/v3/posts/query?fieldsets=RICH_CONTENT", { method: "POST",
      headers: { Authorization: tok.access_token, "Content-Type": "application/json" },
      body: JSON.stringify({ query: { cursorPaging: cursor ? { limit: 50, cursor } : { limit: 50 } } }) });
    if (!r.ok) throw new Error(`Wix Blog respondió ${r.status}`);
    const d = await r.json();
    posts.push(...(d.posts || []));
    cursor = d.pagingMetadata?.cursors?.next;
    if (!cursor) break;
  }
  return posts;
}

// Junta lo que hay en Wix con src/posts.json (direcciones y fechas antiguas) y genera la web.
export async function actualizarBlog() {
  const conocidos = JSON.parse(readFileSync(join(RAIZ, "src", "posts.json"), "utf8"));
  const wix = await postsDeWix();
  if (!wix.length) throw new Error("Wix no devolvió artículos: se mantiene la versión anterior");
  const lista = wix.map(p => {
    const v = conocidos.find(x => clave(x.title) === clave(p.title)) || {};
    const img = p.media?.wixMedia?.image;
    const cover = img?.url || (img?.id ? `https://static.wixstatic.com/media/${img.id}` : "") || v.cover || "";
    return { title: p.title, tituloSeo: v.tituloSeo, slugViejo: v.slugViejo || p.slug, fecha: v.fecha || p.firstPublishedDate, editado: p.lastPublishedDate || v.editado,
      excerpt: p.excerpt, cover, html: limpiar(htmlDeRico(p.richContent?.nodes || [])) || v.html || "" };
  });
  const tmp = join(RAIZ, ".posts-wix.json");
  mkdirSync(DIST, { recursive: true });
  writeFileSync(tmp, JSON.stringify(lista));
  const salida = generar({ posts: cargarPosts(tmp), limpias: true });
  for (const [ruta, contenido] of Object.entries(salida)) {
    mkdirSync(dirname(join(DIST, ruta)), { recursive: true });
    writeFileSync(join(DIST, ruta), contenido);
  }
  return lista.length;
}
