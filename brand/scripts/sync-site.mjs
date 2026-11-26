// Copia para website/ o que o site usa da marca: tokens, fontes, logotipos, ícones e imagem de compartilhamento.
// A marca continua tendo uma fonte única (brand/); o site recebe cópias. Uso: npm run site:sync
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const B = p => path.join(ROOT, 'brand', p);
const W = p => path.join(ROOT, 'website', p);
const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };

copy(B('tokens/tokens.css'), W('assets/css/tokens.css'));
for (const f of fs.readdirSync(B('fonts')).filter(f => f.endsWith('.woff2') || f.startsWith('OFL'))) copy(B(`fonts/${f}`), W(`assets/fonts/${f}`));
for (const v of ['horizontal-color', 'horizontal-inverse', 'isotipo-color', 'isotipo-inverse', 'isotipo-reducido-color'])
  copy(B(`logo/approved/svg/nailmetry-${v}.svg`), W(`assets/logo/nailmetry-${v}.svg`));
for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png']) copy(B(`logo/approved/favicon/${f}`), W(f));
const og = B('social/export/og-web.png');
if (fs.existsSync(og)) copy(og, W('assets/og.png'));
console.log('website/assets sincronizado com brand/');
