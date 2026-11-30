// Un artículo del blog (articulo.html?slug=…), leído de Wix Blog.
import { createPostStore } from "/js/wix/post-store.js";
import { tarjeta } from "/js/blog.js";

var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
var raiz = document.querySelector("[data-articulo]");
var titulo = raiz.querySelector("[data-titulo]"), meta = raiz.querySelector("[data-meta]"), cuerpo = raiz.querySelector("[data-cuerpo]");
var portada = raiz.querySelector("[data-portada]"), rel = raiz.querySelector("[data-relacionados]");
var slug = new URLSearchParams(location.search).get("slug") || "";
var store = createPostStore({ slug: slug });

function render(s) {
  if (s.notFound || !slug) {
    titulo.textContent = "Este artículo no existe";
    meta.innerHTML = '<a class="enlace" href="/blog.html">Volver al blog</a>';
    cuerpo.innerHTML = ""; return;
  }
  if (!s.post) { titulo.textContent = s.error ? "No se pudo cargar el artículo" : "Cargando…"; meta.textContent = s.error || ""; return; }
  var p = s.post;
  document.title = (p.seoTitle || p.title) + " | ProPymes Asesores";
  var d = document.querySelector('meta[name="description"]');
  if (d && p.seoDescription) d.setAttribute("content", p.seoDescription);
  titulo.textContent = p.title;
  meta.innerHTML = [p.dateLabel ? '<time datetime="' + esc(p.dateISO) + '">' + esc(p.dateLabel) + "</time>" : "",
    p.minutesToRead ? p.minutesToRead + " min de lectura" : "", p.authorName ? esc(p.authorName) : ""].filter(Boolean).join(" · ");
  if (p.coverUrl) { portada.hidden = false; var img = portada.querySelector("img"); img.src = p.coverUrl; img.alt = p.coverAlt || ""; }
  if (p.bodyHtml) cuerpo.innerHTML = p.bodyHtml;
  else cuerpo.replaceChildren.apply(cuerpo, (p.paragraphs || []).map(function (t) { var e = document.createElement("p"); e.textContent = t; return e; }));
  if (s.related && s.related.length) { rel.hidden = false; rel.querySelector(".posts").innerHTML = s.related.slice(0, 3).map(tarjeta).join(""); }
}
store.subscribe(render);
render(store.getState());
store.start();
