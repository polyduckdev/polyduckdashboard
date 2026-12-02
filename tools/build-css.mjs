// Baut das Tailwind-CSS fest in index.html ein (zwischen den TW-Markern).
// Nutzung: npm i tailwindcss@4 && node tools/build-css.mjs
// Nach neuen Tailwind-Klassen in index.html einfach erneut ausführen.
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const dir = path.resolve(process.env.TAILWIND_DIR || './node_modules/tailwindcss');
const { compile } = await import(pathToFileURL(path.join(dir, 'dist/lib.mjs')).href);
const file = path.resolve(process.argv[2] || 'index.html');
let html = fs.readFileSync(file, 'utf8');
const START = '<!--TW-START-->', END = '<!--TW-END-->';
// Marker-Block ausblenden, damit alte Ausgabe nicht als Klassen zählt
const bare = html.replace(new RegExp(START + '[\\s\\S]*?' + END), '');
const cands = [...new Set(bare.match(/[^\s"'`<>=(){};,]+/g))];

const input = `@import "tailwindcss"; @custom-variant dark (&:where(.dark, .dark *));
@theme { --font-sans: Inter, sans-serif; --font-mono: 'JetBrains Mono', monospace; --breakpoint-xs: 420px;
--color-void:#0b0d10; --color-obsidian:#11141a; --color-steel:#181d26; --color-borderline:#232a36;
--color-emeraldNeon:#10b981; --color-amberNeon:#f59e0b; --color-crimsonNeon:#ef4444; --color-violetNeon:#8b5cf6; }`;
const resolve = (id, b) => id.startsWith('.') ? new URL(id, 'file://' + b + '/').pathname : path.join(dir, id);
const c = await compile(input, { base: dir, loadStylesheet: async (id, b) => {
  const p = id === 'tailwindcss' ? path.join(dir, 'index.css') : resolve(id, b);
  return { path: p, base: path.dirname(p), content: fs.readFileSync(p, 'utf8') };
}});
let css = c.build(cands);

// @layer-Klammern entfernen: Tailwind 3 (CDN) war ungeschichtet und kam nach dem Seiten-CSS
function unlayer(s) {
  s = s.replace(/@layer\s+[\w\s,.-]+;/g, '');
  let out = '', i = 0;
  while (i < s.length) {
    const m = /@layer\s+[\w.-]+\s*\{/g; m.lastIndex = i;
    const r = m.exec(s);
    if (!r) { out += s.slice(i); break; }
    out += s.slice(i, r.index);
    let d = 1, j = r.index + r[0].length;
    const st = j;
    while (j < s.length && d) { const ch = s[j++]; if (ch === '{') d++; else if (ch === '}') d--; }
    out += s.slice(st, j - 1);
    i = j;
  }
  return out;
}
css = unlayer(css);
// Verhalten wie Tailwind 3
css += `
*,::after,::before{border-color:#e5e7eb}
button:not(:disabled),[role=button]:not(:disabled){cursor:pointer}
input::placeholder,textarea::placeholder{color:#9ca3af}
`;
css = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').replace(/\n(?=[^\n]*[{;,]$)/g, '\n');
const block = `${START}\n<style id="tailwind-compiled">\n${css}\n</style>\n${END}`;
if (html.includes(START)) html = html.replace(new RegExp(START + '[\\s\\S]*?' + END), () => block);
else html = html.replace('</head>', () => block + '\n</head>');
fs.writeFileSync(file, html);
console.log('Tailwind-CSS eingebaut:', Math.round(css.length / 1024), 'KB');
