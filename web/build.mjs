// Genera la web de ProPymes en web/dist.
//   node web/build.mjs           → URL iguales a la web antigua (/fiscal, /post/…), para servidor.mjs
//   node web/build.mjs --html    → archivos .html (alojamiento estático de Wix)
//   node web/build.mjs --wix     → además, imágenes desde Wix Media
// Los artículos del blog salen de src/posts.json (se actualiza desde Wix Blog: ver README.md).
import { mkdirSync, rmSync, writeFileSync, cpSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generar } from "./src/generar.mjs";
import { fechaCorta } from "./src/blog.mjs";

const RAIZ = dirname(fileURLToPath(import.meta.url)), DIST = join(RAIZ, "dist");
const limpias = !process.argv.includes("--html"), wix = process.argv.includes("--wix");

// El cuerpo del artículo va tras el H1: su título más alto pasa a ser h2 (sin saltos de nivel).
export function subirTitulos(html) {
  const niveles = [...html.matchAll(/<h([1-6])\b/gi)].map(m => +m[1]);
  if (!niveles.length) return html;
  const d = Math.min(...niveles) - 2;
  if (!d) return html;
  return html.replace(/<(\/?)h([1-6])\b/gi, (_, c, n) => `<${c}h${Math.min(6, Math.max(2, +n - d))}`);
}
export function cargarPosts(archivo = join(RAIZ, "src", "posts.json")) {
  return JSON.parse(readFileSync(archivo, "utf8")).map(p => {
    const resumen = String(p.excerpt || "").replace(/\s+/g, " ").replace(/(\.\.\.|…)$/, "").trim();
    const palabras = p.html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return {
      slug: p.slugViejo, tituloSeo: p.tituloSeo || "", title: p.title.replace(/^[^\p{L}\p{N}¿¡]+/u, "").trim(), html: subirTitulos(p.html),
      excerpt: resumen ? `${resumen}…` : "", descripcion: resumen.length > 155 ? resumen.slice(0, 152).replace(/\s+\S*$/, "") + "…" : resumen,
      dateISO: p.fecha, dateLabel: fechaCorta(p.fecha), updatedISO: p.editado || p.fecha, minutos: Math.max(1, Math.round(palabras / 200)),
      coverUrl: !p.cover ? "" : /^https:\/\/static\.wixstatic\.com\/media\//.test(p.cover) ? `${p.cover}/v1/fill/w_1200,h_630,al_c,q_80,enc_auto/portada.jpg` : p.cover, coverAlt: p.title,
    };
  }).sort((a, b) => b.dateISO.localeCompare(a.dateISO));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  cpSync(join(RAIZ, "static"), DIST, { recursive: true });
  const salida = generar({ posts: cargarPosts(), limpias, wix });
  for (const [ruta, contenido] of Object.entries(salida)) {
    mkdirSync(dirname(join(DIST, ruta)), { recursive: true });
    writeFileSync(join(DIST, ruta), contenido);
  }
  console.log(`${Object.keys(salida).length} archivos en web/dist (${limpias ? "URL antiguas" : ".html"}${wix ? ", imágenes de Wix" : ""})`);
}
