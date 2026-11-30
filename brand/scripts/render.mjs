// Nailmetry: exporta os modelos de redes (PNG) e as peças de impressão (PDF)
// abrindo as páginas HTML num Chrome/Edge sem janela.
// Uso: node brand/scripts/render.mjs social | print
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileP = promisify(execFile);
import { fileURLToPath } from 'node:url';

const BRAND = fileURLToPath(new URL('../', import.meta.url));
const what = process.argv[2];

const BROWSERS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
const browser = BROWSERS.find(p => fs.existsSync(p));
if (!browser) { console.error('Chrome ou Edge não encontrado. Defina CHROME_PATH.'); process.exit(1); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const server = http.createServer((q, r) => {
  const p = path.join(BRAND, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(BRAND)) return r.writeHead(403).end();
  fs.readFile(p, (e, b) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }).end(b));
});
await new Promise(res => server.listen(0, '127.0.0.1', res));
const base = `http://127.0.0.1:${server.address().port}`;
const tmpProfile = fs.mkdtempSync(path.join(BRAND, '.chrome-'));

async function run(args) { // assíncrono: o servidor acima precisa continuar respondendo
  await execFileP(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${tmpProfile}`, '--virtual-time-budget=4000', ...args], { timeout: 90000 });
}

try {
  if (what === 'social') {
    // terceiro argumento opcional: só os posts cujo id começa com ele (ex.: ig-)
    const prefix = process.argv[3] || '';
    const posts = JSON.parse(fs.readFileSync(path.join(BRAND, 'social/posts.json'), 'utf8')).posts.filter(p => p.id.startsWith(prefix));
    const sizes = { portada: [1080, 1350], educativo: [1080, 1350], carrusel: [1080, 1350], cuadrado: [1080, 1080], story: [1080, 1920], reel: [1080, 1920], og: [1200, 630], foto: [1080, 1350], lista: [1080, 1350], destaque: [1080, 1920], roteiro: [1080, 1920] };
    const out = path.join(BRAND, 'social/export'); fs.mkdirSync(out, { recursive: true });
    for (const p of posts) {
      const [w, h] = sizes[p.layout];
      const file = path.join(out, `${p.id}.png`);
      await run([`--window-size=${w},${h}`, '--force-device-scale-factor=1', `--screenshot=${file}`, `${base}/social/templates/social.html?id=${encodeURIComponent(p.id)}`]);
      console.log('PNG', path.relative(BRAND, file));
    }
  } else if (what === 'print') {
    const out = path.join(BRAND, 'print/pdf'); fs.mkdirSync(out, { recursive: true });
    for (const f of fs.readdirSync(path.join(BRAND, 'print')).filter(f => f.endsWith('.html'))) {
      const file = path.join(out, f.replace('.html', '.pdf'));
      await run(['--no-pdf-header-footer', '--generate-pdf-document-outline=false', `--print-to-pdf=${file}`, `${base}/print/${f}`]);
      console.log('PDF', path.relative(BRAND, file));
    }
  } else {
    console.error('Use: social | print');
  }
} finally {
  server.close();
  fs.rmSync(tmpProfile, { recursive: true, force: true });
}
