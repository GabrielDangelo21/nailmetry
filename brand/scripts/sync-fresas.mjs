// Reescreve os botões das fresas do configurador «Monta tu kit» (website/index.html)
// a partir de brand/photos/fotos.json.
// Uso: node brand/scripts/sync-fresas.mjs   (depois de build-photos.mjs e build-configurador.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand/photos/fotos.json'), 'utf8'));
const file = path.join(ROOT, 'website/index.html');
const html = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const items = CFG.fresas.map((f, i) => `          <li><button type="button" class="fresa" data-id="${f.id}" data-nombre="${esc(f.nombre)}" data-num="${i + 1}" aria-pressed="false">
            <img src="/assets/img/fresas/${f.id}-detalle-600.webp" width="600" height="600" loading="eager" decoding="async" alt="">
            <span class="fresa-name">${i + 1}. ${esc(f.nombre)}</span>${f.largo_mm ? `
            <span class="fresa-medida">${f.largo_mm}&nbsp;mm</span>` : ''}
          </button></li>`).join('\n');

const re = /(<ul class="fresas-grid"[^>]*>)[\s\S]*?<\/ul>/;
if (!re.test(html)) { console.error('Lista de fresas não encontrada em website/index.html'); process.exit(1); }
fs.writeFileSync(file, html.replace(re, (m, open) => `${open}\n${items}\n        </ul>`));
console.log(`${CFG.fresas.length} fresas no configurador`);
