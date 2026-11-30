// Genera la web de ProPymes en web/dist (páginas HTML en la raíz + css, js e img).
//   node web/build.mjs            → web/dist (para revisar en local)
//   node web/build.mjs --wix      → además web/wix/generar.js: el generador en un solo archivo, que se
//                                   ejecuta dentro de Wix para subir la web sin mandar cada página.
// Los módulos de Wix (/js/wix/…) los instala Wix en el sitio: no están aquí.
import { mkdirSync, rmSync, writeFileSync, cpSync } from "node:fs";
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
  mkdirSync(join(RAIZ, "wix"), { recursive: true });
  execFileSync("npx", ["-y", "esbuild@0.24.0", join(RAIZ, "src", "generar.mjs"), "--bundle", "--format=iife", "--global-name=GEN", "--minify", `--outfile=${join(RAIZ, "wix", "generar.js")}`], { stdio: "inherit" });
}
