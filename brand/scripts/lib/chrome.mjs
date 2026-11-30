// Chrome/Edge sem janela servindo a pasta brand/: tira capturas PNG e gera PDFs.
// Usado por render.mjs (posts e impressos) e insta-reel.mjs (textos sobre o vídeo).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
const execFileP = promisify(execFile);

export const BRAND = fileURLToPath(new URL('../../', import.meta.url));

const BROWSERS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);

const TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

// abre o servidor e o perfil temporário; devolve { shot, pdf, close }
export async function openChrome() {
  const browser = BROWSERS.find(p => fs.existsSync(p));
  if (!browser) throw new Error('Chrome ou Edge não encontrado. Defina CHROME_PATH.');
  const server = http.createServer((q, r) => {
    const p = path.join(BRAND, decodeURIComponent(q.url.split('?')[0]));
    if (!p.startsWith(BRAND)) return r.writeHead(403).end();
    fs.readFile(p, (e, b) => e ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }).end(b));
  });
  await new Promise(res => server.listen(0, '127.0.0.1', res));
  const base = `http://127.0.0.1:${server.address().port}`;
  const profile = fs.mkdtempSync(path.join(BRAND, '.chrome-'));
  // assíncrono: o servidor acima precisa continuar respondendo
  const run = args => execFileP(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, '--virtual-time-budget=4000', ...args], { timeout: 90000 });
  return {
    // url relativa a brand/ (ex.: social/templates/social.html?id=x)
    shot: (url, w, h, file, { transparent = false } = {}) => run([`--window-size=${w},${h}`, '--force-device-scale-factor=1',
      ...(transparent ? ['--default-background-color=00000000'] : []), `--screenshot=${file}`, `${base}/${url}`]),
    pdf: (url, file) => run(['--no-pdf-header-footer', '--generate-pdf-document-outline=false', `--print-to-pdf=${file}`, `${base}/${url}`]),
    close: () => { server.close(); fs.rmSync(profile, { recursive: true, force: true }); },
  };
}
