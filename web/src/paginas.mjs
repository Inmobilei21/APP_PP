// Contenido de cada página.
import { EMPRESA as E, SERVICIOS, PASOS } from "./datos.mjs";
import { R } from "./rutas.mjs";
import { icono, WHATSAPP } from "./iconos.mjs";
import { esc, cabeceraPagina } from "./plantilla.mjs";
import { TEXTOS } from "./textos.mjs";

const tarjetaServicio = s => `<a class="srv" href="${R.srv(s)}">
  <span class="srv-ic">${icono(s.icono)}</span>
  <h3>${esc(s.nombre)}</h3>
  <p>${esc(s.resumen)}</p>
  <span class="srv-mas">Ver servicio ${icono("flecha", "ic ic-s")}</span>
</a>`;

const pasos = (lista = PASOS) => `<ol class="pasos">${lista.map(([t, d], i) => `<li><span class="pasos-n">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol>`;

const contactoRapido = () => `<ul class="rapido">
  <li><a href="tel:${E.telefonoLink}">${icono("telefono")}<span><small>Teléfono</small>${E.telefono}</span></a></li>
  <li><a href="https://wa.me/${E.whatsapp}" target="_blank" rel="noopener">${WHATSAPP}<span><small>WhatsApp</small>${E.movil}</span></a></li>
  <li><a href="mailto:${E.email}">${icono("correo")}<span><small>Correo</small>${E.email}</span></a></li>
  <li><a href="${E.mapa}" target="_blank" rel="noopener">${icono("ubicacion")}<span><small>Oficina</small>${esc(E.direccion)}, ${E.ciudad}</span></a></li>
</ul>`;

const mapa = () => `<div class="mapa" data-mapa="${E.mapaEmbed}">
  <div class="mapa-aviso">
    ${icono("ubicacion")}
    <p><b>${esc(E.direccion)}</b><br>${E.cp} ${E.ciudad}</p>
    <button class="btn btn-linea btn-p" type="button" data-cargar-mapa>Ver el mapa</button>
    <small>Al cargar el mapa, Google puede instalar cookies propias.</small>
  </div>
</div>`;

export const ldNegocio = {
  "@context": "https://schema.org", "@type": "AccountingService", name: "ProPymes Asesores",
  legalName: E.razon, url: E.web, telephone: "+34 953 24 40 01", email: E.email, image: `${E.web}/img/compartir.jpg`,
  logo: E.logo, sameAs: E.perfiles, hasMap: E.mapa, taxID: E.nif,
  address: { "@type": "PostalAddress", streetAddress: E.direccion, postalCode: E.cp, addressLocality: E.ciudad, addressRegion: "Jaén", addressCountry: "ES" },
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "20:00" }],
  areaServed: "Jaén", priceRange: "€€",
};

// ------------------------------------------------------------------ Inicio
export function inicio(posts = []) {
  return `<section class="hero">
  <div class="hero-in">
    <div class="hero-txt">
      <h1>Asesoría en Jaén para pymes y autónomos</h1>
      <p class="hero-lema">${esc(E.lema)}</p>
      <p class="hero-sub">Llevamos la gestión fiscal, contable, laboral y jurídica de su empresa para que usted dedique su tiempo a lo que de verdad importa: <em>su negocio</em>.</p>
      <div class="hero-btns">
        <a class="btn btn-arena btn-g" href="${R.contacto}#cita">${icono("calendario")}Pedir cita</a>
        <a class="btn btn-linea btn-g" href="${R.servicios}">Ver servicios ${icono("flecha")}</a>
      </div>
      <ul class="hero-datos">
        <li>${icono("check")}Primera consulta sin compromiso</li>
        <li>${icono("check")}Oficina, teléfono, WhatsApp o videollamada</li>
      </ul>
    </div>
    <aside class="hero-tarjeta" aria-label="Contacto rápido">
      <img class="hero-marca" src="/img/marca.png" alt="" width="120" height="120">
      <p class="hero-tarjeta-tit">Su asesoría, cerca</p>
      ${contactoRapido()}
      <p class="hero-horario">${icono("reloj")}${esc(E.horario)}</p>
    </aside>
  </div>
</section>

<section class="confianza" aria-label="Por qué ProPymes">
  <ul class="confianza-in">
    <li><b>+40 años</b><span>de experiencia del equipo</span></li>
    <li><b>12 áreas</b><span>de asesoramiento en un solo despacho</span></li>
    <li><b>24 h</b><span>acceso a su documentación</span></li>
    <li><b>Jaén</b><span>oficina en Avenida de Granada</span></li>
  </ul>
</section>

<section class="sec">
  <div class="sec-in">
    <div class="sec-cab">
      <p class="eyebrow">Servicios</p>
      <h2>Asesoramiento integral para pymes</h2>
      <p>Todo lo que su empresa necesita, coordinado por un mismo equipo que conoce su negocio.</p>
    </div>
    <div class="srv-grid">${SERVICIOS.map(tarjetaServicio).join("")}</div>
  </div>
</section>

<section class="sec sec-crema">
  <div class="sec-in dos">
    <div>
      <p class="eyebrow">Nosotros</p>
      <h2>Conocemos la realidad de la empresa jiennense</h2>
      <p>Detrás de ProPymes hay asesores fiscales, expertos contables y auditores de cuentas con más de cuatro décadas de experiencia, licenciados en Administración y Dirección de Empresas y en Derecho.</p>
      <p>Conocemos de primera mano sus plazos, sus obligaciones con Hacienda y la Seguridad Social y las ayudas a las que puede optar. Por eso le hablamos claro y nos anticipamos.</p>
      <a class="enlace" href="${R.nosotros}">Conozca el despacho ${icono("flecha", "ic ic-s")}</a>
    </div>
    <ul class="valores">
      <li>${icono("estrella")}<div><h3>Compromiso</h3><p>Sus plazos son nuestros plazos. Le avisamos antes de que sea tarde.</p></div></li>
      <li>${icono("personas")}<div><h3>Cercanía</h3><p>Un asesor de referencia que conoce su empresa y responde.</p></div></li>
      <li>${icono("escudo")}<div><h3>Rigor</h3><p>Normativa al día y cada gestión revisada.</p></div></li>
      <li>${icono("nube")}<div><h3>Sin papeles</h3><p>Documentación, avisos y mensajes en su área de cliente.</p></div></li>
    </ul>
  </div>
</section>

<section class="sec sec-marino">
  <div class="sec-in dos app">
    <div>
      <p class="eyebrow eyebrow-claro">Área de cliente y app</p>
      <h2>Toda su documentación, a un toque</h2>
      <p>Consulte facturas, contabilidad y declaraciones, envíenos documentos desde el móvil y escriba a su asesor cuando lo necesite. Sin horarios y sin desplazamientos.</p>
      <ul class="lista-check">
        <li>${icono("check")}Documentación ordenada por carpetas y ejercicios</li>
        <li>${icono("check")}Envío de facturas en PDF o foto, también desde WhatsApp</li>
        <li>${icono("check")}Avisos de plazos y mensajes de su asesor</li>
      </ul>
      <div class="hero-btns">
        <a class="btn btn-arena" href="${E.areaCliente}" target="_blank" rel="noopener">${icono("usuario")}Entrar al área de cliente</a>
        <a class="btn btn-claro" href="${R.app}">${icono("movil")}La app para el móvil</a>
      </div>
    </div>
    <div class="app-movil"><img src="/img/app-inicio.webp" alt="Pantalla de inicio del área de cliente de ProPymes en un móvil" width="360" height="780" loading="lazy"></div>
  </div>
</section>

<section class="sec">
  <div class="sec-in">
    <div class="sec-cab"><p class="eyebrow">Cómo trabajamos</p><h2>Claridad desde el primer día</h2></div>
    ${pasos()}
  </div>
</section>

<section class="sec sec-crema">
  <div class="sec-in">
    <div class="sec-cab sec-cab-fila"><div><p class="eyebrow">Blog</p><h2>Últimos artículos</h2></div><a class="enlace" href="${R.blog}">Todos los artículos ${icono("flecha", "ic ic-s")}</a></div>
    <div class="posts">${posts.length ? posts.slice(0, 3).map(tarjetaPost).join("") : '<p class="estado">Pronto publicaremos nuevos artículos.</p>'}</div>
  </div>
</section>

<section class="sec">
  <div class="sec-in dos">
    <div>
      <p class="eyebrow">Visítenos</p>
      <h2>En el centro de Jaén</h2>
      <p>Le atendemos en nuestra oficina de la Avenida de Granada y también por teléfono, WhatsApp o videollamada, para que pueda contar con nosotros esté donde esté.</p>
      ${contactoRapido()}
      <a class="opinion" href="${E.mapa}" target="_blank" rel="noopener">${icono("opinion")}<span><b>¿Ya es cliente?</b> Cuéntenos su experiencia en Google</span>${icono("flecha", "ic ic-s")}</a>
    </div>
    ${mapa()}
  </div>
</section>`;
}

// ------------------------------------------------------------------ Servicios
export function servicios() {
  return `${cabeceraPagina({ eyebrow: "Servicios", titulo: "¿Qué podemos ofrecerle?", texto: "Una amplia gama de servicios para facilitar la gestión y el control de su empresa: impuestos, contabilidad, personas, contratos y mucho más. Todo coordinado para que usted se centre en su negocio, con acceso a su documentación en cualquier momento." })}
<section class="sec sec-pegada">
  <div class="sec-in"><h2 class="sr">Nuestros servicios</h2><div class="srv-grid">${SERVICIOS.map(tarjetaServicio).join("")}</div></div>
</section>
<section class="sec sec-crema">
  <div class="sec-in"><div class="sec-cab"><p class="eyebrow">Cómo trabajamos</p><h2>Una propuesta clara, adaptada a su empresa</h2></div>${pasos()}</div>
</section>`;
}

export function servicio(s) {
  const t = TEXTOS[s.slug] || {};
  const otros = SERVICIOS.filter(x => x.slug !== s.slug).slice(0, 12);
  return `<section class="ph ph-srv">
  <div class="ph-in">
    <nav class="migas" aria-label="Ruta"><a href="${R.inicio}">Inicio</a><span>/</span><a href="${R.servicios}">Servicios</a><span>/</span><span>${esc(s.nombre)}</span></nav>
    <span class="ph-ic">${icono(s.icono)}</span>
    <p class="eyebrow eyebrow-claro">${esc(s.eyebrow)}</p>
    <h1>${esc(s.nombre)}</h1>
    <p class="ph-lema">${s.lema.map(esc).join("<br>")}</p>
    <p class="ph-texto">${esc(s.intro)}</p>
    <div class="hero-btns"><a class="btn btn-arena btn-g" href="${R.contacto}?servicio=${encodeURIComponent(s.nombre)}#formulario">Solicitar información</a><a class="btn btn-claro btn-g" href="https://wa.me/${E.whatsapp}?text=${encodeURIComponent(`Hola, quería información sobre ${s.nombre.toLowerCase()}.`)}" target="_blank" rel="noopener">${WHATSAPP}Preguntar por WhatsApp</a></div>
  </div>
</section>
${t.texto ? `<section class="sec">
  <div class="sec-in dos dos-arriba">
    <div class="texto-largo"><h2>${esc(t.titulo)}</h2>${t.texto.map(x => `<p>${esc(x)}</p>`).join("")}</div>
    <aside class="tarjeta-datos para-quien"><h3>¿Para quién es?</h3><ul class="lista-check">${t.paraQuien.map(x => `<li>${icono("check")}${esc(x)}</li>`).join("")}</ul>
      <a class="btn btn-arena" href="${R.contacto}?servicio=${encodeURIComponent(s.nombre)}#formulario">Pedir información</a></aside>
  </div>
</section>` : ""}
<section class="sec${t.texto ? " sec-crema" : ""}">
  <div class="sec-in">
    <div class="sec-cab"><p class="eyebrow">Lo que aportamos</p><h2>Ventajas para su empresa</h2></div>
    <div class="aportes">${s.aportes.map(([t, d]) => `<div><span class="punto"></span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div>
  </div>
</section>
<section class="sec">
  <div class="sec-in dos dos-arriba">
    <div class="pegajoso"><p class="eyebrow">Alcance del servicio</p><h2>Todo lo que necesita, bien coordinado</h2><p>Un mismo equipo se ocupa de cada parte y le mantiene informado en todo momento.</p></div>
    <ol class="alcance alcance-borde">${s.alcance.map(([t, d], i) => `<li><span>0${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join("")}</ol>
  </div>
</section>
<section class="sec sec-crema">
  <div class="sec-in"><div class="sec-cab"><p class="eyebrow">Cómo trabajamos</p><h2>${s.slug === "seguros" ? "Así revisamos sus seguros" : "Así empezamos"}</h2></div>${pasos(s.pasos)}</div>
</section>
${t.faq ? `<section class="sec">
  <div class="sec-in faq-in"><div class="sec-cab"><p class="eyebrow">Preguntas frecuentes</p><h2>Dudas habituales sobre ${esc(s.nombre.toLowerCase())}</h2></div>
  <div class="faq">${t.faq.map(([q, a]) => `<details><summary>${esc(q)}${icono("abajo", "ic ic-s")}</summary><p>${esc(a)}</p></details>`).join("")}</div></div>
</section>` : ""}
<section class="sec sec-crema">
  <div class="sec-in"><div class="sec-cab"><p class="eyebrow">Más servicios</p><h2>Todo en un mismo despacho</h2></div>
  <div class="chips">${otros.map(o => `<a href="${R.srv(o)}">${icono(o.icono)}${esc(o.nombre)}</a>`).join("")}</div></div>
</section>`;
}

// ------------------------------------------------------------------ Nosotros
export function nosotros() {
  return `${cabeceraPagina({ eyebrow: "Nosotros", titulo: "Un despacho cercano, con experiencia", texto: "ProPymes nace para ofrecer a las pymes y a los autónomos un servicio especializado e integral: fiscal, contable, laboral, jurídico y todo lo que su empresa necesita, en un mismo sitio." })}
<section class="sec sec-pegada">
  <div class="sec-in dos dos-arriba">
    <div class="texto-largo">
      <h2>Quiénes somos</h2>
      <p>Detrás de ProPymes hay asesores fiscales, expertos contables y auditores de cuentas con más de cuatro décadas de experiencia, licenciados en Administración y Dirección de Empresas y en Derecho.</p>
      <p>Conocemos de primera mano la realidad de la empresa jiennense: sus plazos, sus obligaciones con Hacienda y la Seguridad Social, y las ayudas a las que puede optar.</p>
      <p>Trabajamos desde nuestra oficina de la Avenida de Granada, en Jaén, y atendemos también por teléfono, por WhatsApp y por videollamada, para que pueda contar con nosotros esté donde esté.</p>
      <h2>Nuestra forma de trabajar</h2>
      <p>Cada cliente tiene un asesor de referencia que conoce su empresa y coordina al resto del equipo. Le avisamos de los plazos con antelación, le explicamos las cosas con claridad y tiene toda su documentación disponible en su área de cliente y en la app.</p>
    </div>
    <aside class="tarjeta-datos">
      <img src="/img/marca.png" alt="" width="96" height="96">
      <h3>${esc(E.razon)}</h3>
      <p>NIF ${E.nif}</p>
      ${contactoRapido()}
      <p class="hero-horario">${icono("reloj")}${esc(E.horario)}</p>
    </aside>
  </div>
</section>
<section class="sec" id="equipo">
  <div class="sec-in">
    <div class="sec-cab"><p class="eyebrow">Nuestro equipo</p><h2>Especialistas en cada área</h2>
      <p>Detrás de cada declaración, contrato o informe hay un profesional del área que corresponde. Son también quienes escriben los artículos de nuestro <a href="${R.blog}">blog</a>.</p></div>
    <ul class="valores valores-4">
      <li>${icono("porcentaje")}<div><h3>Fiscal y contable</h3><p>Asesores fiscales y expertos contables, licenciados en Administración y Dirección de Empresas: impuestos, contabilidad, cierres y planificación fiscal.</p></div></li>
      <li>${icono("personas")}<div><h3>Laboral</h3><p>Nóminas, contratos, Seguridad Social e inspecciones, con seguimiento de los convenios y de cada cambio normativo.</p></div></li>
      <li>${icono("escudo")}<div><h3>Jurídico</h3><p>Licenciados en Derecho para sociedades, contratos, reclamaciones, herencias y protección de datos.</p></div></li>
      <li>${icono("grafica")}<div><h3>Auditoría</h3><p>Auditores de cuentas con más de cuatro décadas de experiencia en la empresa jiennense.</p></div></li>
    </ul>
  </div>
</section>
<section class="sec sec-crema">
  <div class="sec-in">
    <div class="sec-cab"><p class="eyebrow">Nuestros valores</p><h2>Lo que nos define</h2></div>
    <ul class="valores valores-4">
      <li>${icono("estrella")}<div><h3>Compromiso</h3><p>Sus plazos son nuestros plazos. Nos anticipamos para que no haya sorpresas.</p></div></li>
      <li>${icono("personas")}<div><h3>Cercanía</h3><p>Le conocemos, le escuchamos y le respondemos rápido.</p></div></li>
      <li>${icono("escudo")}<div><h3>Rigor</h3><p>Normativa al día y cada gestión revisada antes de presentarla.</p></div></li>
      <li>${icono("nube")}<div><h3>Innovación</h3><p>Área de cliente y app para tenerlo todo a mano, sin papeles.</p></div></li>
    </ul>
  </div>
</section>
<section class="sec">
  <div class="sec-in"><div class="sec-cab"><p class="eyebrow">Servicios</p><h2>Asesoramiento integral</h2></div><div class="srv-grid">${SERVICIOS.map(tarjetaServicio).join("")}</div></div>
</section>`;
}

// ------------------------------------------------------------------ Blog
// posts: [{ slug, title, excerpt, dateISO, dateLabel, minutos, coverUrl, coverAlt, html, descripcion }]
export const tarjetaPost = p => `<a class="post" href="${R.post(p)}">
  <div class="post-img"${p.portadaMarca || p.coverUrl ? ` style="background-image:url('${esc(p.portadaMarca || p.coverUrl)}')" role="img" aria-label="${esc(p.coverAlt || p.title)}"` : ""}></div>
  <div class="post-txt"><p class="post-meta"><time datetime="${esc(p.dateISO)}">${esc(p.dateLabel)}</time>${p.minutos ? ` · ${p.minutos} min de lectura` : ""}</p><h3>${esc(p.title)}</h3>${p.excerpt ? `<p>${esc(p.excerpt)}</p>` : ""}</div>
</a>`;

export function blog(posts = []) {
  return `${cabeceraPagina({ eyebrow: "Blog", titulo: "Actualidad fiscal, laboral y empresarial", texto: "Novedades, plazos y consejos prácticos para pymes y autónomos de Jaén, explicados con claridad por nuestro equipo de asesores." })}
<section class="sec sec-pegada">
  <div class="sec-in">
    <h2 class="sr">Artículos publicados</h2>
    <div class="posts">${posts.length ? posts.map(tarjetaPost).join("") : '<p class="estado">Pronto publicaremos nuevos artículos.</p>'}</div>
    <div class="texto-largo blog-temas">
      <h2>De qué escribimos</h2>
      <p>En este blog explicamos, sin tecnicismos, lo que cambia y lo que conviene saber para llevar al día una pyme o una actividad de autónomo: las campañas de la Renta y de Sociedades, el calendario de impuestos trimestrales, las novedades del IVA y de la facturación electrónica, los cambios en cotizaciones y contratos, las ayudas y subvenciones abiertas en Jaén y Andalucía, y asuntos como herencias, donaciones o la creación de una sociedad.</p>
      <p>Los artículos son orientativos. Cada caso tiene matices, así que si tiene dudas sobre el suyo, <a href="${R.contacto}#cita">reserve una primera consulta sin compromiso</a> y lo vemos juntos.</p>
    </div>
  </div>
</section>`;
}

export function articulo(p, otros = []) {
  return `<article class="art">
  <header class="art-cab">
    <div class="art-cab-in">
      <nav class="migas" aria-label="Ruta"><a href="${R.inicio}">Inicio</a><span>/</span><a href="${R.blog}">Blog</a></nav>
      <h1>${esc(p.title)}</h1>
      <p class="art-meta"><time datetime="${esc(p.dateISO)}">${esc(p.dateLabel)}</time>${p.minutos ? ` · ${p.minutos} min de lectura` : ""} · Por el <a href="${R.nosotros}#equipo">equipo de asesores de ProPymes</a></p>
    </div>
  </header>
  ${p.coverUrl ? `<figure class="art-portada"><img src="${esc(p.coverUrl)}" alt="${esc(p.coverAlt || p.title)}" width="980" height="480"></figure>` : ""}
  <div class="art-cuerpo">${p.html}</div>
  <aside class="art-cta">
    <h2>¿Tiene dudas sobre su caso?</h2>
    <p>Cuéntenos su situación y le orientamos sin compromiso.</p>
    <div class="hero-btns"><a class="btn btn-arena" href="${R.contacto}#cita">${icono("calendario")}Pedir cita</a><a class="btn btn-linea" href="https://wa.me/${E.whatsapp}" target="_blank" rel="noopener">${WHATSAPP}WhatsApp</a></div>
  </aside>
  ${otros.length ? `<section class="sec-in art-rel"><h2>Le puede interesar</h2><div class="posts">${otros.slice(0, 3).map(tarjetaPost).join("")}</div></section>` : ""}
</article>`;
}

// ------------------------------------------------------------------ Formularios (sin Wix)
// Se envían a /api/consulta (servidor.mjs), que los hace llegar a la app del despacho con aviso al móvil.
const campo = (id, etiqueta, control, { obligatorio = false, ayuda = "" } = {}) =>
  `<div class="campo"><label for="${id}">${etiqueta}${obligatorio ? ' <span class="req" aria-hidden="true">*</span>' : ""}</label>${control}${ayuda ? `<p class="ayuda">${ayuda}</p>` : ""}<p class="err" data-err="${id}" hidden></p></div>`;
const entrada = (id, nombre, tipo, extra = "") => `<input id="${id}" name="${nombre}" type="${tipo}"${extra}>`;
const opciones = (lista, vacia) => `<option value="">${vacia}</option>${lista.map(o => `<option>${esc(o)}</option>`).join("")}`;
const ADJUNTOS = (titulo, texto, formatos) => `<div class="adjuntos">
  <div class="adj-cab">${icono("clip")}<div><p class="adj-tit">${titulo}</p><p class="adj-txt">${texto}</p></div></div>
  <label class="adj-zona"><input type="file" multiple data-adj accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.doc,.docx,.xls,.xlsx,image/*,application/pdf">
  <span><b>Elegir archivos</b> o arrástrelos aquí</span><small>${formatos}</small></label>
  <ul class="adj-lista"></ul><p class="err adj-err" hidden></p></div>`;
const PRIVACIDAD = id => `<div class="campo"><label class="campo-check"><input type="checkbox" id="${id}" name="privacidad" required><span>He leído y acepto la <a href="${R.privacidad}" target="_blank">política de privacidad</a> <span class="req" aria-hidden="true">*</span></span></label><p class="err" data-err="${id}" hidden></p></div>`;
const TRAMPA = '<div class="campo-trampa" aria-hidden="true"><label>No rellene este campo<input name="web" tabindex="-1" autocomplete="off"></label></div>';

function formContacto() {
  return `<form class="form" data-consulta="contacto" novalidate>
  ${campo("c-nombre", "Nombre", entrada("c-nombre", "nombre", "text", ' autocomplete="name" placeholder="Su nombre" required maxlength="120"'), { obligatorio: true })}
  ${campo("c-email", "Correo electrónico", entrada("c-email", "email", "email", ' autocomplete="email" placeholder="su@correo.es" required maxlength="160"'), { obligatorio: true })}
  ${campo("c-telefono", "Teléfono", entrada("c-telefono", "telefono", "tel", ' autocomplete="tel" placeholder="Opcional" maxlength="40"'))}
  ${campo("c-empresa", "Empresa", entrada("c-empresa", "empresa", "text", ' autocomplete="organization" placeholder="Opcional" maxlength="160"'))}
  ${campo("c-servicio", "Servicio", `<select id="c-servicio" name="servicio" required>${opciones([...SERVICIOS.map(s => s.nombre), "Otra consulta"], "Elija una opción")}</select>`, { obligatorio: true })}
  ${campo("c-mensaje", "Mensaje", '<textarea id="c-mensaje" name="mensaje" required maxlength="6000" placeholder="Cuéntenos en qué podemos ayudarle"></textarea>', { obligatorio: true })}
  ${ADJUNTOS("¿Nos adelanta la documentación?", "Adjunte facturas, nóminas, escrituras o esa carta de Hacienda que le preocupa: llegaremos a la primera conversación con su caso ya estudiado.", "Opcional · PDF, fotos, Word o Excel · hasta 5 archivos y 20 MB")}
  ${PRIVACIDAD("c-privacidad")}${TRAMPA}
  <p class="form-err" data-form-err hidden></p>
  <button class="btn btn-arena" type="submit">Enviar consulta</button>
</form>`;
}
function formCandidatura() {
  return `<form class="form" data-consulta="candidatura" novalidate>
  ${campo("t-nombre", "Nombre y apellidos", entrada("t-nombre", "nombre", "text", ' autocomplete="name" required maxlength="120"'), { obligatorio: true })}
  ${campo("t-email", "Correo electrónico", entrada("t-email", "email", "email", ' autocomplete="email" placeholder="su@correo.es" required maxlength="160"'), { obligatorio: true })}
  ${campo("t-telefono", "Teléfono", entrada("t-telefono", "telefono", "tel", ' autocomplete="tel" maxlength="40"'))}
  ${campo("t-area", "Área que le interesa", `<select id="t-area" name="servicio">${opciones(["Fiscal y contable", "Laboral", "Jurídico", "Auditoría", "Administración", "Prácticas", "Cualquiera"], "Elija una opción")}</select>`)}
  ${campo("t-mensaje", "Cuéntenos sobre usted", '<textarea id="t-mensaje" name="mensaje" maxlength="6000" placeholder="Formación, experiencia y qué busca"></textarea>')}
  ${ADJUNTOS("Adjunte su currículum", "En PDF o Word. Si quiere, añada también cartas de recomendación o certificados.", "PDF o Word · hasta 5 archivos y 20 MB")}
  ${PRIVACIDAD("t-privacidad")}${TRAMPA}
  <p class="form-err" data-form-err hidden></p>
  <button class="btn btn-arena" type="submit">Enviar candidatura</button>
</form>`;
}

// ------------------------------------------------------------------ Contacto
export function contacto() {
  return `${cabeceraPagina({ eyebrow: "Contacto", titulo: "Hablemos de su empresa", texto: "Cuéntenos qué necesita y le contestamos en menos de 24 horas laborables. Si lo prefiere, llámenos o escríbanos por WhatsApp." })}
<section class="sec sec-pegada" id="formulario">
  <div class="sec-in dos dos-arriba contacto">
    <div>
      <h2 class="h-peq">Otras formas de contactar</h2>
      ${contactoRapido()}
      <p class="hero-horario">${icono("reloj")}${esc(E.horario)}</p>
      <a class="cita" href="#cita">
        ${icono("calendario")}
        <div><h3>Reserve su cita</h3><p>Elija día y hora en nuestro calendario: primera consulta de 30 minutos, en la oficina o por videollamada.</p></div>
      </a>
    </div>
    <div class="caja-form">
      <h2 class="h-peq">Envíenos su consulta</h2>
      ${formContacto()}
    </div>
  </div>
</section>
<section class="sec sec-crema" id="cita">
  <div class="sec-in">
    <div class="sec-cab"><p class="eyebrow">Cita previa</p><h2>Reserve su primera consulta</h2>
      <p>Elija el día y la hora que mejor le vengan. Solo aparecen los huecos libres de nuestra agenda y recibirá la confirmación por correo, con el enlace de videollamada si la prefiere a distancia.</p></div>
    <div class="cal-reserva" data-cal="${E.calLink}"><p class="estado">Cargando el calendario… Si no aparece, <a href="${E.cita}" target="_blank" rel="noopener">reserve aquí</a>.</p></div>
  </div>
</section>
<section class="sec"><div class="sec-in">${mapa()}</div></section>`;
}

export function trabajo() {
  return `${cabeceraPagina({ eyebrow: "Trabaja con nosotros", titulo: "Únase a nuestro equipo", texto: "Buscamos personas con ganas de aprender y de ayudar a las empresas: asesoría fiscal, contable, laboral, jurídica y administración. Si quiere crecer en un despacho cercano y en plena digitalización, queremos conocerle." })}
<section class="sec sec-pegada">
  <div class="sec-in dos dos-arriba">
    <div>
      <h2 class="sr">Por qué trabajar en ProPymes</h2>
      <ul class="valores">
        <li>${icono("grafica")}<div><h3>Crecimiento</h3><p>Formación continua y trabajo con clientes de sectores muy distintos.</p></div></li>
        <li>${icono("personas")}<div><h3>Buen equipo</h3><p>Un despacho cercano, donde se comparte el conocimiento.</p></div></li>
        <li>${icono("nube")}<div><h3>Herramientas actuales</h3><p>Área de cliente, app y procesos digitales.</p></div></li>
      </ul>
      <p class="nota">También puede enviarnos su currículum a <a href="mailto:${E.email}?subject=${encodeURIComponent("Candidatura")}">${E.email}</a> indicando su nombre en el asunto.</p>
    </div>
    <div class="caja-form">
      <h2 class="h-peq">Envíenos su candidatura</h2>
      ${formCandidatura()}
    </div>
  </div>
</section>
<section class="sec sec-crema">
  <div class="sec-in dos dos-arriba">
    <div class="texto-largo">
      <h2>Qué perfiles buscamos</h2>
      <p>Nos interesan tanto profesionales con experiencia como personas que empiezan: graduados en Administración y Dirección de Empresas, Derecho, Economía, Relaciones Laborales o Finanzas y Contabilidad, y técnicos de Formación Profesional en Administración y Finanzas. Valoramos el manejo de programas de contabilidad y nóminas, pero sobre todo el rigor, las ganas de aprender y el trato cercano con el cliente.</p>
      <p>Si está estudiando y busca hacer prácticas en una asesoría, escríbanos igualmente y cuéntenos qué formación está cursando.</p>
    </div>
    <div class="texto-largo">
      <h2>Cómo es el proceso</h2>
      <p>Leemos todas las candidaturas. Si su perfil encaja con lo que necesitamos en ese momento, le llamamos para conocernos en una entrevista en nuestra oficina de la Avenida de Granada. Si no hay un puesto abierto, guardamos su currículum para futuros procesos durante un año, salvo que nos pida lo contrario.</p>
    </div>
  </div>
</section>`;
}

// ------------------------------------------------------------------ App
export function app() {
  return `${cabeceraPagina({ eyebrow: "App ProPymes Asesores", titulo: "Su asesoría, en el bolsillo", texto: "La app del área de cliente para iPhone y Android: su documentación, sus declaraciones y su asesor, siempre a mano." })}
<section class="sec sec-pegada">
  <div class="sec-in dos">
    <div>
      <h2 class="sr">Qué puede hacer con la app</h2>
      <ul class="valores">
        <li>${icono("carpeta")}<div><h3>Su documentación</h3><p>Facturas, bancos, contabilidad, declaraciones y escrituras, ordenadas por carpetas y ejercicios.</p></div></li>
        <li>${icono("movil")}<div><h3>Envíe documentos al momento</h3><p>Comparta una factura en PDF o en foto desde WhatsApp, el correo o la galería y llega a su carpeta.</p></div></li>
        <li>${icono("correo")}<div><h3>Hable con su asesor</h3><p>Mensajes directos con el equipo, sin esperas al teléfono.</p></div></li>
        <li>${icono("reloj")}<div><h3>Avisos a tiempo</h3><p>Notificaciones de plazos, documentación pendiente y novedades.</p></div></li>
      </ul>
      <p class="nota">La app estará muy pronto en el App Store y en Google Play. Mientras tanto, puede entrar desde el navegador del móvil o del ordenador.</p>
      <a class="btn btn-arena" href="${E.areaCliente}" target="_blank" rel="noopener">${icono("usuario")}Entrar al área de cliente</a>
    </div>
    <div class="app-movil app-movil-doble"><img src="/img/app-inicio.webp" alt="Inicio del área de cliente en la app" width="360" height="780" fetchpriority="high"><img src="/img/app-documentos.webp" alt="Documentación en la app" width="360" height="780" loading="lazy"></div>
  </div>
</section>
<section class="sec sec-crema">
  <div class="sec-in dos dos-arriba">
    <div class="texto-largo">
      <h2>Cómo empezar a usarla</h2>
      <p>Si ya es cliente de ProPymes, le damos de alta y recibirá por correo su usuario y una contraseña provisional. Descargue la app, entre con esos datos y elija su propia contraseña. Encontrará su documentación ordenada por carpetas y ejercicios, sus declaraciones presentadas con su justificante y un chat directo con su asesor.</p>
      <p>Para enviarnos una factura basta con compartirla desde WhatsApp, el correo o la galería del móvil y elegir la carpeta: llega al instante a su expediente y su asesor recibe un aviso.</p>
    </div>
    <div class="texto-largo">
      <h2>Seguridad y privacidad</h2>
      <p>Cada cliente solo ve su propia documentación. Las conexiones van cifradas y los documentos se guardan en servidores con copias de seguridad. Puede usar la app en el móvil y, con el mismo usuario, entrar desde el ordenador en <a href="${E.areaCliente}" target="_blank" rel="noopener">app.propymesasesores.es</a>.</p>
    </div>
  </div>
</section>`;
}

// ------------------------------------------------------------------ Legales
const legal = (titulo, secciones) => `${cabeceraPagina({ eyebrow: "Información legal", titulo })}
<section class="sec sec-pegada"><div class="sec-in texto-largo legal">${secciones}<p class="nota">Última actualización: noviembre de 2026.</p></div></section>`;

const titular = `<div class="caja-dato"><p><b>${esc(E.razon)}</b><br>NIF ${E.nif}<br>${esc(E.direccion)}, ${E.cp} ${E.ciudad} (España)<br>Teléfono ${E.telefono} · <a href="mailto:${E.email}">${E.email}</a></p></div>`;

export const avisoLegal = () => legal("Aviso legal", `
<h2>Titular de la web</h2>
<p>En cumplimiento de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), le informamos de que esta web, ${E.web.replace("https://", "")}, es de:</p>
${titular}
<h2>Objeto</h2>
<p>Esta web informa sobre los servicios de asesoramiento fiscal, contable, laboral, jurídico y demás servicios del despacho, y permite contactar con nosotros y acceder al área de cliente.</p>
<h2>Condiciones de uso</h2>
<p>El acceso a la web es libre y gratuito. Quien la usa se compromete a hacerlo de forma lícita y a no dañar su funcionamiento. La información publicada, incluido el blog, es de carácter general y no sustituye al asesoramiento profesional sobre un caso concreto.</p>
<h2>Propiedad intelectual e industrial</h2>
<p>Los textos, el diseño, los logotipos y la marca ProPymes son de su titular o se usan con autorización. No se permite su reproducción ni su uso comercial sin permiso previo y por escrito.</p>
<h2>Enlaces</h2>
<p>La web puede contener enlaces a sitios de terceros (por ejemplo, Google Maps o WhatsApp). No somos responsables de sus contenidos ni de sus políticas.</p>
<h2>Responsabilidad</h2>
<p>Ponemos todos los medios razonables para que la información sea correcta y esté actualizada, pero no garantizamos la ausencia de errores ni de interrupciones del servicio.</p>
<h2>Legislación aplicable</h2>
<p>Estas condiciones se rigen por la legislación española. Para cualquier controversia, las partes se someten a los juzgados y tribunales de Jaén, salvo que la ley disponga otra cosa.</p>`);

export const privacidad = () => legal("Política de privacidad", `
<h2>Responsable del tratamiento</h2>
${titular}
<h2>Qué datos tratamos y para qué</h2>
<ul>
<li><b>Formulario de contacto, correo, teléfono y WhatsApp:</b> nombre, datos de contacto y el contenido de su consulta, para responderle y, si lo solicita, preparar una propuesta. Si adjunta documentos, los usamos solo para estudiar su consulta y, si no llega a ser cliente, los eliminamos en el plazo indicado más abajo. Base legal: su consentimiento y la aplicación de medidas precontractuales.</li>
<li><b>Reserva de citas:</b> nombre, correo, teléfono y el motivo que indique, para gestionar su cita y enviarle la confirmación y los recordatorios. Base legal: su consentimiento y la aplicación de medidas precontractuales.</li>
<li><b>Candidaturas (Trabaja con nosotros):</b> datos de contacto y la información profesional que nos envíe, para valorar su candidatura en procesos de selección. Base legal: su consentimiento.</li>
<li><b>Clientes:</b> los datos necesarios para prestar los servicios contratados y cumplir nuestras obligaciones legales. El área de cliente y la app tienen su propia política de privacidad, disponible en <a href="${E.areaCliente}/privacidad.html" target="_blank" rel="noopener">app.propymesasesores.es/privacidad.html</a>.</li>
</ul>
<h2>Cuánto tiempo los conservamos</h2>
<p>Las consultas, durante el tiempo necesario para atenderlas y un máximo de un año si no se convierten en una relación profesional. Las candidaturas, un año. Los datos de clientes, mientras dure la relación y, después, durante los plazos legales de conservación.</p>
<h2>A quién se comunican</h2>
<p>No cedemos sus datos a terceros salvo obligación legal. Contamos con proveedores que nos prestan servicios (alojamiento de la web y de nuestra aplicación en Railway, almacenamiento de documentos en nuestro propio servidor y reserva de citas con Cal.com) con las garantías que exige el Reglamento General de Protección de Datos, incluidas las transferencias internacionales con cláusulas contractuales tipo.</p>
<h2>Sus derechos</h2>
<p>Puede ejercer sus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad escribiendo a <a href="mailto:${E.email}">${E.email}</a> o en nuestra dirección postal, indicando el derecho que ejerce. Si considera que no hemos atendido correctamente su solicitud, puede reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" target="_blank" rel="noopener">www.aepd.es</a>).</p>`);

export const cookies = () => legal("Política de cookies", `
<h2>Qué son las cookies</h2>
<p>Las cookies y tecnologías similares son pequeños archivos que se guardan en su navegador al visitar una web y que permiten, por ejemplo, recordar preferencias o que algunos servicios funcionen.</p>
<h2>Cookies que usa esta web</h2>
<ul>
<li><b>Técnicas y necesarias:</b> las imprescindibles para que la web y sus formularios funcionen (por ejemplo, la sesión anónima que usan los formularios de Wix). No requieren su consentimiento.</li>
<li><b>De terceros, solo si usted lo decide:</b> el mapa de Google Maps no se carga hasta que pulsa «Ver el mapa». Al cargarlo, Google puede instalar sus propias cookies, regidas por su política de privacidad.</li>
</ul>
<p>Esta web no usa cookies de publicidad ni de seguimiento.</p>
<h2>Cómo desactivarlas</h2>
<p>Puede bloquear o borrar las cookies desde la configuración de su navegador. Si bloquea las técnicas, es posible que los formularios no funcionen correctamente.</p>`);
