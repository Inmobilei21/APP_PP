// Genera la web de ProPymes en web/dist (páginas HTML en la raíz + css, js e img).
//   node web/build.mjs            → web/dist (para revisar en local)
//   node web/build.mjs --wix      → además web/wix/generar.js: el generador en un solo archivo, que se
//                                   ejecuta dentro de Wix para subir la web sin mandar cada página.
// Los módulos de Wix (/js/wix/…) los instala Wix en el sitio: no están aquí.
import { mkdirSync, rmSync, writeFileSync, cpSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { generar } from "./src/generar.mjs";

const RAIZ = dirname(fileURLToPath(import.meta.url)), DIST = join(RAIZ, "dist");
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync(join(RAIZ, "static"), DIST, { recursive: true });
const paginas = generar();
for (const [ruta, html] of Object.entries(paginas)) writeFileSync(join(DIST, ruta), html);
console.log(`${Object.keys(paginas).length - 1} páginas en web/dist`);
if (process.argv.includes("--wix")) {
  // Versión para Wix: imágenes desde Wix Media (no van en el zip) y todo lo demás en wix/web.zip.
  const { conMedia } = await import("./src/datos.mjs");
  const W = join(RAIZ, "wix", "sitio");
  rmSync(join(RAIZ, "wix"), { recursive: true, force: true });
  mkdirSync(join(W, "css"), { recursive: true }); mkdirSync(join(W, "js"), { recursive: true }); mkdirSync(join(W, "img"), { recursive: true });
  for (const [ruta, html] of Object.entries(generar({ wix: true }))) writeFileSync(join(W, ruta), html);
  writeFileSync(join(W, "css", "web.css"), conMedia(readFileSync(join(RAIZ, "static", "css", "web.css"), "utf8")));
  for (const f of readdirSync(join(RAIZ, "static", "js"))) cpSync(join(RAIZ, "static", "js", f), join(W, "js", f));
  execFileSync("python3", ["-c", "import shutil,sys; shutil.make_archive(sys.argv[1], 'zip', sys.argv[2])", join(RAIZ, "wix", "web"), W]);
  console.log("wix/web.zip listo");
  execFileSync("npx", ["-y", "esbuild@0.24.0", join(RAIZ, "src", "generar.mjs"), "--bundle", "--format=iife", "--global-name=GEN", "--minify", `--outfile=${join(RAIZ, "wix", "generar.js")}`], { stdio: "inherit" });
}
// Subida (desde una sesión con las herramientas de Wix): el zip se sube a Wix Media del sitio y un
// ExecuteWixAPI lo descarga (generate-file-download-url), lo descomprime y lo publica con el «drop»;
// después wix.headless.modules.install({ solutions: ['blog', 'forms'] }). Ver web/README.md.
