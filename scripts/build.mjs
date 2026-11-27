// Builds a single self-contained dist/index.html (JS + CSS inlined).
// Usage: node scripts/build.mjs
import { build } from "esbuild";
import { compile } from "tailwindcss";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const require = createRequire(path.join(root, "package.json"));
const nodeModules = path.join(root, "node_modules");

// 1) Bundle JS
const js = await build({
  entryPoints: [path.join(root, "src/main.tsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  write: false,
  jsx: "automatic",
  loader: { ".css": "empty" },
  alias: { "@": path.join(root, "src") },
  nodePaths: [nodeModules],
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
});
const jsCode = js.outputFiles[0].text;

// 2) Tailwind v4: collect candidates from sources and compile
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css)$/.test(f)) files.push(p);
  }
})(path.join(root, "src"));
const candidates = new Set();
for (const f of files) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/[^\s"'`{}()<>,;\\]+/g)) candidates.add(m[0]);
}
const twDir = path.dirname(require.resolve("tailwindcss/package.json"));
const inputCss = fs.readFileSync(path.join(root, "src/index.css"), "utf8");
const compiler = await compile(inputCss, {
  base: root,
  loadStylesheet: async (id, base) => {
    const map = { tailwindcss: "index.css", "tailwindcss/theme": "theme.css", "tailwindcss/preflight": "preflight.css", "tailwindcss/utilities": "utilities.css" };
    const file = map[id] ? path.join(twDir, map[id]) : path.resolve(base, id);
    return { path: file, base: path.dirname(file), content: fs.readFileSync(file, "utf8") };
  },
});
let css = compiler.build([...candidates]);
const minCss = (await build({ stdin: { contents: css, loader: "css" }, minify: true, write: false, loader: { ".css": "css" } })).outputFiles[0].text;

// 3) Assemble HTML
const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Guskamla Koarmada I Learning</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@500;600;700;800&display=swap" rel="stylesheet" />
<style>${minCss}</style>
</head>
<body>
<div id="root"></div>
<script>${jsCode.replace(/<\/script/gi, "<\\/script")}</script>
</body>
</html>`;
fs.mkdirSync(path.join(root, "dist"), { recursive: true });
fs.writeFileSync(path.join(root, "dist/index.html"), html);
console.log(`dist/index.html  ${(html.length / 1024).toFixed(0)} KB  (js ${(jsCode.length / 1024).toFixed(0)} KB, css ${(minCss.length / 1024).toFixed(0)} KB)`);
