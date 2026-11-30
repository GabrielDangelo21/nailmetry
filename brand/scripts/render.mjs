// Nailmetry: exporta os modelos de redes (PNG) e as peças de impressão (PDF)
// abrindo as páginas HTML num Chrome/Edge sem janela.
// Uso: node brand/scripts/render.mjs social [prefixo] | print
import fs from 'node:fs';
import path from 'node:path';
import { BRAND, openChrome } from './lib/chrome.mjs';

export const SIZES = { portada: [1080, 1350], educativo: [1080, 1350], carrusel: [1080, 1350], cuadrado: [1080, 1080], story: [1080, 1920], reel: [1080, 1920], og: [1200, 630], foto: [1080, 1350], lista: [1080, 1350], destaque: [1080, 1920], roteiro: [1080, 1920], 'texto-video': [1080, 1920] };

async function main() {
  const what = process.argv[2];
  const chrome = await openChrome();
  try {
    if (what === 'social') {
      // terceiro argumento opcional: só os posts cujo id começa com ele (ex.: ig-)
      const prefix = process.argv[3] || '';
      const posts = JSON.parse(fs.readFileSync(path.join(BRAND, 'social/posts.json'), 'utf8')).posts.filter(p => p.id.startsWith(prefix));
      const out = path.join(BRAND, 'social/export'); fs.mkdirSync(out, { recursive: true });
      for (const p of posts) {
        const [w, h] = SIZES[p.layout];
        const file = path.join(out, `${p.id}.png`);
        await chrome.shot(`social/templates/social.html?id=${encodeURIComponent(p.id)}`, w, h, file);
        console.log('PNG', path.relative(BRAND, file));
      }
    } else if (what === 'print') {
      const out = path.join(BRAND, 'print/pdf'); fs.mkdirSync(out, { recursive: true });
      for (const f of fs.readdirSync(path.join(BRAND, 'print')).filter(f => f.endsWith('.html'))) {
        const file = path.join(out, f.replace('.html', '.pdf'));
        await chrome.pdf(`print/${f}`, file);
        console.log('PDF', path.relative(BRAND, file));
      }
    } else {
      console.error('Use: social [prefixo] | print');
    }
  } finally {
    chrome.close();
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'))) await main();
