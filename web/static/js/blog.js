// Blog: últimos artículos (inicio) y listado completo (blog.html). Los datos vienen de Wix Blog.
import { fetchPosts } from "/js/wix/posts.js";
import { createBlogFeedStore } from "/js/wix/blog-feed-store.js";

var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };

export function tarjeta(p) {
  var meta = [p.dateLabel ? '<time datetime="' + esc(p.dateISO) + '">' + esc(p.dateLabel) + "</time>" : "",
    p.minutesToRead ? p.minutesToRead + " min de lectura" : ""].filter(Boolean).join(" · ");
  return '<a class="post" href="/articulo.html?slug=' + encodeURIComponent(p.slug) + '">' +
    '<div class="post-img"' + (p.coverUrl ? ' style="background-image:url(\'' + esc(p.coverUrl) + '\')" role="img" aria-label="' + esc(p.coverAlt || p.title) + '"' : "") + "></div>" +
    '<div class="post-txt"><p class="post-meta">' + meta + "</p><h3>" + esc(p.title) + "</h3>" + (p.excerpt ? "<p>" + esc(p.excerpt) + "</p>" : "") + "</div></a>";
}

// Inicio: los N últimos
var ultimos = document.querySelector("[data-ultimos]");
if (ultimos) {
  fetchPosts().then(function (r) {
    var posts = (r.posts || []).slice(0, Number(ultimos.getAttribute("data-ultimos")) || 3);
    ultimos.innerHTML = posts.length ? posts.map(tarjeta).join("") : '<p class="estado">Pronto publicaremos nuevos artículos.</p>';
  }).catch(function () { ultimos.innerHTML = '<p class="estado">No se pudieron cargar los artículos.</p>'; });
}

// blog.html: listado con categorías y «Ver más»
var feedEl = document.querySelector("[data-feed]");
if (feedEl) {
  var mas = document.querySelector("[data-mas]"), cats = document.querySelector("[data-categorias]");
  var feed = createBlogFeedStore();
  var render = function (s) {
    if (s.posts === null) { feedEl.innerHTML = s.error ? '<p class="estado">' + esc(s.error) + "</p>" : '<p class="estado">Cargando artículos…</p>'; }
    else if (!s.posts.length) { feedEl.innerHTML = s.error ? '<p class="estado">' + esc(s.error) + "</p>" : '<p class="estado">Todavía no hay artículos en esta sección.</p>'; }
    else feedEl.innerHTML = s.posts.map(tarjeta).join("");
    mas.hidden = !s.hasMore; mas.disabled = !!s.loadingMore;
    var lista = (s.categories || []).filter(function (c) { return c.postCount > 0; });
    cats.innerHTML = lista.length > 1 ? ['<button type="button" data-cat="" aria-pressed="' + !s.activeCategoryId + '">Todos</button>']
      .concat(lista.map(function (c) { return '<button type="button" data-cat="' + esc(c.id) + '" aria-pressed="' + (s.activeCategoryId === c.id) + '">' + esc(c.label) + "</button>"; })).join("") : "";
  };
  mas.addEventListener("click", function () { feed.loadMore().catch(function () {}); });
  cats.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]");
    if (b) feed.setActiveCategoryId(b.getAttribute("data-cat") || null);
  });
  feed.subscribe(render);
  render(feed.getState());
  feed.start();
}
