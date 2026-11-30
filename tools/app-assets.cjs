// Genera las imágenes de partida de la app móvil (mobile/assets) a partir de los logos oficiales.
// Después: cd mobile && npm run assets   (crea todos los tamaños de iconos y pantallas de arranque)
const path = require("path");
const sharp = require(path.join(__dirname, "../mobile/node_modules/sharp"));
const B = path.join(__dirname, "../brand/oficial"), OUT = path.join(__dirname, "../mobile/assets"), WWW = path.join(__dirname, "../mobile/www");
const CREAM = "#f4ede5", NAVY = "#07213d";
const trim = file => sharp(path.join(B, file)).trim().png().toBuffer();
const fit = async (buf, w, h) => sharp(buf).resize({ width: w, height: h, fit: "inside" }).png().toBuffer();
const canvas = (size, bg) => sharp({ create: { width: size, height: size, channels: 4, background: bg } });

(async () => {
  // Icono (opción B elegida): P arena + P blanca sobre azul marino con un ligero degradado.
  const markLight = await sharp(path.join(__dirname, "../public/mark-pp-light.png")).trim().png().toBuffer();
  const navyBg = () => sharp(Buffer.from(`<svg width="1024" height="1024"><defs><radialGradient id="g" cx="30%" cy="20%" r="95%"><stop offset="0" stop-color="#16406b"/><stop offset=".55" stop-color="${NAVY}"/><stop offset="1" stop-color="#041526"/></radialGradient></defs><rect width="1024" height="1024" fill="url(#g)"/></svg>`));
  await navyBg().composite([{ input: await fit(markLight, 600, 600), gravity: "center" }]).flatten({ background: NAVY }).png().toFile(path.join(OUT, "icon-only.png"));
  await canvas(1024, { r: 0, g: 0, b: 0, alpha: 0 }).composite([{ input: await fit(markLight, 540, 540), gravity: "center" }]).png().toFile(path.join(OUT, "icon-foreground.png"));
  await navyBg().flatten({ background: NAVY }).png().toFile(path.join(OUT, "icon-background.png"));
  await sharp(path.join(OUT, "icon-only.png")).resize(512, 512).png().toFile(path.join(__dirname, "../mobile/tienda/icono-512.png"));
  const horiz = await trim("horizontal-arena-marino.png");
  // Arranque: logo horizontal en crema (claro) y vertical blanco/arena en marino (oscuro).
  // En vertical el móvil solo enseña la franja central (~1260 px de ancho): el logo no debe pasar de ~1000.
  await canvas(2732, CREAM).composite([{ input: await fit(horiz, 1000, 1000), gravity: "center" }]).png().toFile(path.join(OUT, "splash.png"));
  await canvas(2732, NAVY).composite([{ input: await fit(await trim("vertical-arena-blanco.png"), 760, 760), gravity: "center" }]).png().toFile(path.join(OUT, "splash-dark.png"));
  // Logo de la página «Sin conexión»
  await sharp(await fit(horiz, 900, 900)).toFile(path.join(WWW, "logo.png"));
  console.log("ok");
})();
