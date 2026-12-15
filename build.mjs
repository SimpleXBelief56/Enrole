
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { transform } from "esbuild";

// Create distribution directory
await mkdir("dist", { recursive: true });

const scripts = [
  "scripts/nav.js",
  "scripts/footer.js",
  "scripts/sidebar-menu.js",
  "scripts/utils.js",
  "scripts/register.js",
  "scripts/subHeader.js"
];

// Combine JavaScript in loader.js order
const sources = await Promise.all(
  scripts.map(file => readFile(file, "utf8"))
);

const combined = sources.join("\n;\n");

// Minify JavaScript
const js = await transform(combined, {
  loader: "js",
  minify: true,
  target: "es2020"
});

await writeFile("dist/enrole.min.js", js.code);

// Adjust relative font paths for dist/
const cssSource = (await readFile("style.css", "utf8"))
  .replaceAll('url("fonts/', 'url("../fonts/');

// Minify CSS
const css = await transform(cssSource, {
  loader: "css",
  minify: true
});

await writeFile("dist/style.min.css", css.code);

console.log("✅ Enrole distribution files generated!");
