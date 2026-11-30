// Contenido de cada página.
import { EMPRESA as E, SERVICIOS, PASOS, WIX } from "./datos.mjs";
import { icono, WHATSAPP } from "./iconos.mjs";
import { esc, cabeceraPagina } from "./plantilla.mjs";

const tarjetaServicio = s => `<a class="srv" href="/servicio-${s.slug}.html">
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
  address: { "@type": "PostalAddress", streetAddress: E.direccion, postalCode: E.cp, addressLocality: E.ciudad, addressRegion: "Jaén", addressCountry: "ES" },
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "20:00" }],
  areaServed: "Jaén", priceRange: "€€",
};

// ------------------------------------------------------------------ Inicio
export function inicio() {
  return `<section class="hero">
  <div class="hero-in">
    <div class="hero-txt">
      <p class="eyebrow">Asesoría en Jaén para pymes y autónomos</p>
      <h1>${esc(E.lema)}</h1>
      <p class="hero-sub">Llevamos la gestión fiscal, contable, laboral y jurídica de su empresa para que usted dedique su tiempo a lo que de verdad importa: <em>su negocio</em>.</p>
      <div class="hero-btns">
        <a class="btn btn-arena btn-g" href="/contacto.html#formulario">${icono("calendario")}Pedir cita</a>
        <a class="btn btn-linea btn-g" href="/servicios.html">Ver servicios ${icono("flecha")}</a>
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
      <a class="enlace" href="/nosotros.html">Conozca el despacho ${icono("flecha", "ic ic-s")}</a>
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
        <a class="btn btn-claro" href="/app.html">${icono("movil")}La app para el móvil</a>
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
    <div class="sec-cab sec-cab-fila"><div><p class="eyebrow">Blog</p><h2>Últimos artículos</h2></div><a class="enlace" href="/blog.html">Todos los artículos ${icono("flecha", "ic ic-s")}</a></div>
    <div class="posts" data-ultimos="3"><p class="estado">Cargando artículos…</p></div>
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
  <div class="sec-in"><div class="srv-grid">${SERVICIOS.map(tarjetaServicio).join("")}</div></div>
</section>
<section class="sec sec-crema">
  <div class="sec-in"><div class="sec-cab"><p class="eyebrow">Cómo trabajamos</p><h2>Una propuesta clara, adaptada a su empresa</h2></div>${pasos()}</div>
</section>`;
}

export function servicio(s) {
  const otros = SERVICIOS.filter(x => x.slug !== s.slug).slice(0, 12);
  return `<section class="ph ph-srv">
  <div class="ph-in">
    <nav class="migas" aria-label="Ruta"><a href="/index.html">Inicio</a><span>/</span><a href="/servicios.html">Servicios</a><span>/</span><span>${esc(s.nombre)}</span></nav>
    <span class="ph-ic">${icono(s.icono)}</span>
    <p class="eyebrow eyebrow-claro">${esc(s.eyebrow)}</p>
    <h1>${esc(s.nombre)}</h1>
    <p class="ph-lema">${s.lema.map(esc).join("<br>")}</p>
    <p class="ph-texto">${esc(s.intro)}</p>
    <div class="hero-btns"><a class="btn btn-arena btn-g" href="/contacto.html?servicio=${encodeURIComponent(s.nombre)}#formulario">Solicitar información</a><a class="btn btn-claro btn-g" href="https://wa.me/${E.whatsapp}?text=${encodeURIComponent(`Hola, quería información sobre ${s.nombre.toLowerCase()}.`)}" target="_blank" rel="noopener">${WHATSAPP}Preguntar por WhatsApp</a></div>
  </div>
</section>
<section class="sec">
  <div class="sec-in">
    <div class="sec-cab"><p class="eyebrow">Lo que aportamos</p><h2>Ventajas para su empresa</h2></div>
    <div class="aportes">${s.aportes.map(([t, d]) => `<div><span class="punto"></span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div>
  </div>
</section>
<section class="sec sec-crema">
  <div class="sec-in dos dos-arriba">
    <div class="pegajoso"><p class="eyebrow">Alcance del servicio</p><h2>Todo lo que necesita, bien coordinado</h2><p>Un mismo equipo se ocupa de cada parte y le mantiene informado en todo momento.</p></div>
    <ol class="alcance">${s.alcance.map(([t, d], i) => `<li><span>0${i + 1}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div></li>`).join("")}</ol>
  </div>
</section>
<section class="sec">
  <div class="sec-in"><div class="sec-cab"><p class="eyebrow">Cómo trabajamos</p><h2>${s.slug === "seguros" ? "Así revisamos sus seguros" : "Así empezamos"}</h2></div>${pasos(s.pasos)}</div>
</section>
<section class="sec sec-crema">
  <div class="sec-in"><div class="sec-cab"><p class="eyebrow">Más servicios</p><h2>Todo en un mismo despacho</h2></div>
  <div class="chips">${otros.map(o => `<a href="/servicio-${o.slug}.html">${icono(o.icono)}${esc(o.nombre)}</a>`).join("")}</div></div>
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
export function blog() {
  return `${cabeceraPagina({ eyebrow: "Blog", titulo: "Actualidad fiscal, laboral y empresarial", texto: "Novedades, plazos y consejos prácticos para pymes y autónomos, explicados con claridad." })}
<section class="sec sec-pegada">
  <div class="sec-in">
    <div class="cats" data-categorias></div>
    <div class="posts" data-feed><p class="estado">Cargando artículos…</p></div>
    <div class="centrado"><button class="btn btn-linea" type="button" data-mas hidden>Ver más artículos</button></div>
  </div>
</section>`;
}

export function articulo() {
  return `<article class="art" data-articulo>
  <header class="art-cab">
    <div class="art-cab-in">
      <nav class="migas" aria-label="Ruta"><a href="/index.html">Inicio</a><span>/</span><a href="/blog.html">Blog</a></nav>
      <h1 data-titulo>Cargando…</h1>
      <p class="art-meta" data-meta></p>
    </div>
  </header>
  <figure class="art-portada" data-portada hidden><img alt=""></figure>
  <div class="art-cuerpo" data-cuerpo></div>
  <aside class="art-cta">
    <h2>¿Tiene dudas sobre su caso?</h2>
    <p>Cuéntenos su situación y le orientamos sin compromiso.</p>
    <div class="hero-btns"><a class="btn btn-arena" href="/contacto.html#formulario">Contactar</a><a class="btn btn-linea" href="https://wa.me/${E.whatsapp}" target="_blank" rel="noopener">${WHATSAPP}WhatsApp</a></div>
  </aside>
  <section class="sec-in art-rel" data-relacionados hidden><h2>Le puede interesar</h2><div class="posts"></div></section>
</article>`;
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
      <div class="cita">
        ${icono("calendario")}
        <div><h3>Reserve su cita</h3><p>Indique en el formulario el día y la franja que le vienen mejor (oficina, teléfono o videollamada) y se la confirmamos.</p></div>
      </div>
    </div>
    <div class="caja-form">
      <h2 class="h-peq">Envíenos su consulta</h2>
      <form class="form" data-form="${WIX.formContacto}" novalidate><p class="estado">Cargando el formulario…</p></form>
    </div>
  </div>
</section>
<section class="sec sec-crema"><div class="sec-in">${mapa()}</div></section>`;
}

export function trabajo() {
  return `${cabeceraPagina({ eyebrow: "Trabaja con nosotros", titulo: "Únase a nuestro equipo", texto: "Buscamos personas con ganas de aprender y de ayudar a las empresas: asesoría fiscal, contable, laboral, jurídica y administración. Si quiere crecer en un despacho cercano y en plena digitalización, queremos conocerle." })}
<section class="sec sec-pegada">
  <div class="sec-in dos dos-arriba">
    <div>
      <ul class="valores">
        <li>${icono("grafica")}<div><h3>Crecimiento</h3><p>Formación continua y trabajo con clientes de sectores muy distintos.</p></div></li>
        <li>${icono("personas")}<div><h3>Buen equipo</h3><p>Un despacho cercano, donde se comparte el conocimiento.</p></div></li>
        <li>${icono("nube")}<div><h3>Herramientas actuales</h3><p>Área de cliente, app y procesos digitales.</p></div></li>
      </ul>
      <p class="nota">Puede enviarnos su currículum en PDF a <a href="mailto:${E.email}?subject=${encodeURIComponent("Candidatura")}">${E.email}</a> indicando su nombre en el asunto.</p>
    </div>
    <div class="caja-form">
      <h2 class="h-peq">Envíenos su candidatura</h2>
      <form class="form" data-form="${WIX.formTrabajo}" novalidate><p class="estado">Cargando el formulario…</p></form>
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
      <ul class="valores">
        <li>${icono("carpeta")}<div><h3>Su documentación</h3><p>Facturas, bancos, contabilidad, declaraciones y escrituras, ordenadas por carpetas y ejercicios.</p></div></li>
        <li>${icono("movil")}<div><h3>Envíe documentos al momento</h3><p>Comparta una factura en PDF o en foto desde WhatsApp, el correo o la galería y llega a su carpeta.</p></div></li>
        <li>${icono("correo")}<div><h3>Hable con su asesor</h3><p>Mensajes directos con el equipo, sin esperas al teléfono.</p></div></li>
        <li>${icono("reloj")}<div><h3>Avisos a tiempo</h3><p>Notificaciones de plazos, documentación pendiente y novedades.</p></div></li>
      </ul>
      <p class="nota">La app estará muy pronto en el App Store y en Google Play. Mientras tanto, puede entrar desde el navegador del móvil o del ordenador.</p>
      <a class="btn btn-arena" href="${E.areaCliente}" target="_blank" rel="noopener">${icono("usuario")}Entrar al área de cliente</a>
    </div>
    <div class="app-movil app-movil-doble"><img src="/img/app-inicio.webp" alt="Inicio del área de cliente en la app" width="360" height="780" loading="lazy"><img src="/img/app-documentos.webp" alt="Documentación en la app" width="360" height="780" loading="lazy"></div>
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
<li><b>Formulario de contacto, correo, teléfono y WhatsApp:</b> nombre, datos de contacto y el contenido de su consulta, para responderle y, si lo solicita, preparar una propuesta. Base legal: su consentimiento y la aplicación de medidas precontractuales.</li>
<li><b>Candidaturas (Trabaja con nosotros):</b> datos de contacto y la información profesional que nos envíe, para valorar su candidatura en procesos de selección. Base legal: su consentimiento.</li>
<li><b>Clientes:</b> los datos necesarios para prestar los servicios contratados y cumplir nuestras obligaciones legales. El área de cliente y la app tienen su propia política de privacidad, disponible en <a href="${E.areaCliente}/privacidad.html" target="_blank" rel="noopener">app.propymesasesores.es/privacidad.html</a>.</li>
</ul>
<h2>Cuánto tiempo los conservamos</h2>
<p>Las consultas, durante el tiempo necesario para atenderlas y un máximo de un año si no se convierten en una relación profesional. Las candidaturas, un año. Los datos de clientes, mientras dure la relación y, después, durante los plazos legales de conservación.</p>
<h2>A quién se comunican</h2>
<p>No cedemos sus datos a terceros salvo obligación legal. Contamos con proveedores que nos prestan servicios (alojamiento web y formularios de Wix.com) con las garantías que exige el Reglamento General de Protección de Datos, incluidas las transferencias internacionales con cláusulas contractuales tipo.</p>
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
