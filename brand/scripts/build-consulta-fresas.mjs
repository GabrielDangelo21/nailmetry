// Imagem para consultar uma profissional espanhola sobre os nomes das fresas.
// Uso: node brand/scripts/build-consulta-fresas.mjs  → brand/consulta/nombres-fresas.png
// Lê os nomes de brand/photos/fotos.json e os detalhes já tratados em website/assets/img/fresas.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand/photos/fotos.json'), 'utf8'));
const OUT = path.join(ROOT, 'brand/consulta');
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const b64 = (p, type) => `data:${type};base64,${fs.readFileSync(path.join(ROOT, p)).toString('base64')}`;
const font = (file, fam, w) => `@font-face{font-family:${fam};font-weight:${w};src:url(${b64('website/assets/fonts/' + file, 'font/woff2')}) format('woff2')}`;

const W = 1080, H = 2760;
const tiles = CFG.fresas.map((f, i) => `
  <div class="t"><img src="${b64(`website/assets/img/fresas/${f.id}-detalle-600.webp`, 'image/webp')}" alt="">
    <p><span>${i + 1}</span>${f.nombre}</p></div>`).join('');

const html = `<!doctype html><html lang="es-ES"><meta charset="utf-8"><style>
${font('montserrat-latin-600-normal.woff2', 'M', 600)}${font('manrope-latin-400-normal.woff2', 'R', 400)}${font('manrope-latin-600-normal.woff2', 'R', 600)}
*{box-sizing:border-box;margin:0}
body{width:${W}px;height:${H}px;background:#151F2B;color:#F4F1EB;font-family:R;padding:88px 72px 64px;display:flex;flex-direction:column}
h1{font:600 64px/1.08 M;letter-spacing:-.015em;max-width:15ch}
.lede{margin-top:28px;font-size:30px;line-height:1.45;color:#F4F1EB;max-width:30em}
.g{margin-top:56px;display:grid;grid-template-columns:1fr 1fr;gap:40px 28px}
.t img{width:100%;aspect-ratio:1;border-radius:20px;border:1px solid rgb(244 241 235 / .14);display:block}
.t p{margin-top:16px;font:600 32px/1.25 M;display:flex;gap:14px;align-items:baseline}
.t span{color:#C9AA83;font-variant-numeric:tabular-nums;min-width:1ch}
footer{margin-top:auto;padding-top:40px;border-top:1px solid rgb(244 241 235 / .14);display:flex;justify-content:space-between;align-items:center}
footer img{height:34px}
footer p{font-size:24px;color:#9BA6B2}
</style><body>
<h1>¿Cómo llamas a estas fresas?</h1>
<p class="lede">Estos son los nombres que pensamos usar. Si en España se conocen con otro nombre, dinos cuál, con el número de la foto.</p>
<div class="g">${tiles}</div>
<footer><img src="${b64('website/assets/logo/nailmetry-horizontal-inverse.svg', 'image/svg+xml')}" alt=""><p>Modelos de demostración impresos en 3D</p></footer>
</body></html>`;

fs.mkdirSync(OUT, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nailmetry-consulta-'));
const page = path.join(tmp, 'consulta.html');
fs.writeFileSync(page, html);
const png = path.join(OUT, 'nombres-fresas.png');
execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${path.join(tmp, 'p')}`,
  `--window-size=${W},${H}`, '--force-device-scale-factor=1', '--virtual-time-budget=3000', `--screenshot=${png}`, 'file:///' + page.replace(/\\/g, '/')], { stdio: 'ignore' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log(png);
