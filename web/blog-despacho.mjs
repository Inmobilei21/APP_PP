// Blog en vivo: los artículos se escriben y se publican en la app del despacho (Asesoría Molinero, Gestión › Web › Blog).
// servidor.mjs llama a actualizarBlog() al arrancar y cada 5 minutos: lee los publicados en
// GET <app del despacho>/api/web/blog y vuelve a generar la web en web/dist. Si la app no responde,
// se queda la última versión generada (o src/posts.json al arrancar).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generar } from "./src/generar.mjs";
import { cargarPosts } from "./build.mjs";

const RAIZ = dirname(fileURLToPath(import.meta.url)), DIST = join(RAIZ, "dist");
const DESPACHO = (process.env.DESPACHO_URL || "https://app.asesoriamolinero.es").replace(/\/+$/, "");
let ultima = "";

export async function actualizarBlog() {
  const r = await fetch(`${DESPACHO}/api/web/blog`, { signal: AbortSignal.timeout(20e3) });
  if (!r.ok) throw new Error(`la app del despacho respondió ${r.status}`);
  const { articulos = [] } = await r.json();
  if (!articulos.length) throw new Error("la app no devolvió artículos: se mantiene la versión anterior");
  const lista = articulos.map(a => ({ title: a.titulo, tituloSeo: a.tituloSeo || "", slugViejo: a.slug, fecha: a.publicado,
    editado: a.editado || a.publicado, excerpt: a.extracto, cover: a.portada || "", html: a.html }));
  // Últimos artículos para la app de clientes (tarjeta «Blog» en el inicio): GET /api/blog/ultimos
  const ficha = p => ({ slug: p.slugViejo, titulo: p.title.replace(/^[^\p{L}\p{N}¿¡]+/u, "").trim(), fecha: p.fecha, extracto: p.excerpt || "",
      url: `https://www.propymesasesores.es/post/${encodeURI(p.slugViejo)}`,
      portada: `https://www.propymesasesores.es/img/portadas/${encodeURI(p.slugViejo)}.svg` });
  const ordenados = lista.slice().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  globalThis.blogUltimos = ordenados.slice(0, 8).map(ficha);
  // Todos, y el texto de cada uno, para leerlos dentro de la app (GET /api/blog/ultimos?todos=1 y /api/blog/articulo?slug=…)
  globalThis.blogTodos = ordenados.map(ficha);
  globalThis.blogArticulos = new Map(ordenados.map(p => [p.slugViejo, { ...ficha(p), html: p.html || "" }]));
  const firma = JSON.stringify(lista);
  if (firma === ultima) return { n: lista.length, cambios: false };
  ultima = firma;
  const tmp = join(RAIZ, ".posts-despacho.json");
  mkdirSync(DIST, { recursive: true });
  writeFileSync(tmp, firma);
  const salida = generar({ posts: cargarPosts(tmp), limpias: true });
  for (const [ruta, contenido] of Object.entries(salida)) {
    mkdirSync(dirname(join(DIST, ruta)), { recursive: true });
    writeFileSync(join(DIST, ruta), contenido);
  }
  return { n: lista.length, cambios: true };
}
