// Gera os SVGs dos três conceitos da Etapa 1 com o texto convertido em curvas.
// Uso: node build-concepts.mjs <pasta node_modules com @fontsource e opentype.js>
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const NM = process.argv[2] || fileURLToPath(new URL("../../node_modules", import.meta.url));
const require = createRequire(path.join(NM, 'x.js'));
const opentype = require('opentype.js');
const font = (fam, w) => { const b = fs.readFileSync(path.join(NM, `@fontsource/${fam}/files/${fam}-latin-${w}-normal.woff`)); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };

const MONT = { 500: font('montserrat', 500), 600: font('montserrat', 600) };
const MANR = { 500: font('manrope', 500), 600: font('manrope', 600) };

const OUT = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), 'concepts');

const PALETTES = {
  color:   { main: '#151F2B', accent: '#C9AA83', sub: '#52606B', bg: null },
  inverse: { main: '#F4F1EB', accent: '#C9AA83', sub: '#9BA6B2', bg: '#151F2B' },
  black:   { main: '#000000', accent: '#000000', sub: '#000000', bg: null },
  white:   { main: '#FFFFFF', accent: '#FFFFFF', sub: '#FFFFFF', bg: '#000000' },
};

// ---------- texto em curvas ----------
// Devolve { d, width, skip } com rastreamento (tracking em em). skipIndex: posições onde não desenha o glifo.
function textPath(f, str, size, tracking, { x = 0, y = 0, hide = [] } = {}) {
  const scale = size / f.unitsPerEm;
  let cx = x; const parts = []; const slots = [];
  const glyphs = f.stringToGlyphs(str);
  glyphs.forEach((g, i) => {
    const adv = g.advanceWidth * scale;
    slots.push({ x: cx, w: adv });
    if (!hide.includes(i)) parts.push(g.getPath(cx, y, size).toPathData(2));
    cx += adv;
    if (i < glyphs.length - 1) cx += f.getKerningValue(g, glyphs[i + 1]) * scale + tracking * size;
  });
  return { d: parts.join(''), width: cx - x, slots };
}
const capH = (f, size) => (f.tables.os2.sCapHeight / f.unitsPerEm) * size;

// ---------- símbolos (viewBox lógico 64×64) ----------
const SYMBOLS = {
  // A: unha construída com compasso e régua
  a: (p, mfg = false) => mfg
    ? `<path d="M32 3v58" stroke="${p.accent}" stroke-width="3" stroke-linecap="round"/>
       <path d="M19 47V22a13 13 0 0 1 26 0v25q-13 10-26 0z" fill="none" stroke="${p.main}" stroke-width="4.5" stroke-linejoin="round"/>
       <path d="M24.5 50.3Q32 37.5 39.5 50.3" fill="none" stroke="${p.main}" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M32 3v58M11 22h42" stroke="${p.accent}" stroke-width="1.5" stroke-linecap="round"/>
       <circle cx="32" cy="22" r="1.9" fill="${p.accent}"/>
       <path d="M20 46V22a12 12 0 0 1 24 0v24q-12 9-24 0z" fill="none" stroke="${p.main}" stroke-width="3" stroke-linejoin="round"/>
       <path d="M25 49Q32 38.5 39 49" fill="none" stroke="${p.main}" stroke-width="2" stroke-linecap="round"/>`,
  // B: N e M num traço contínuo sob o arco do borde libre
  b: (p, mfg = false) => `<path d="M9 17A26 26 0 0 1 55 17" fill="none" stroke="${p.accent}" stroke-width="${mfg ? 3.5 : 2}" stroke-linecap="round"/>
       <path d="M10 55V24l16 31V24l14 23 14-23v31" fill="none" stroke="${p.main}" stroke-width="${mfg ? 6 : 4.5}" stroke-linejoin="round" stroke-linecap="round"/>`,
  // C: N com a régua de medida (a mesma do I do wordmark)
  c: (p, mfg = false) => {
    const f = MONT[mfg ? 600 : 500]; const cap = 36;
    const size = cap / (f.tables.os2.sCapHeight / f.unitsPerEm);
    const n = textPath(f, 'N', size, 0, { x: 0, y: 0 });
    const w = n.width; const x0 = (64 - (w + 14)) / 2; // N + respiro + régua
    const rx = x0 + w + 10;
    return `<path transform="translate(${x0.toFixed(2)} 50)" d="${n.d}" fill="${p.main}"/>
       <path d="M${rx} 6v52M${rx - 5} 14h10M${rx - 5} 50h10" stroke="${p.accent}" stroke-width="${mfg ? 3.5 : 2}" stroke-linecap="square"/>`;
  },
};

// ---------- wordmarks ----------
// Devolve conteúdo SVG posicionado com a linha de base em y e o x inicial; e a largura.
function wordmark(concept, p, cap, x, base) {
  if (concept === 'c') {
    const f = MONT[500];
    const size = cap / (f.tables.os2.sCapHeight / f.unitsPerEm);
    const t = textPath(f, 'NAILMETRY', size, 0.2, { x, y: base, hide: [2] });
    const s = t.slots[2]; const cx = s.x + s.w / 2; const ext = cap * 0.28; const tick = cap * 0.22;
    const sw = cap * 0.075;
    const rule = `<path d="M${cx} ${base - cap - ext}V${base + ext}M${cx - tick} ${base - cap}H${cx + tick}M${cx - tick} ${base}H${cx + tick}" stroke="${p.accent}" stroke-width="${sw.toFixed(2)}" fill="none"/>`;
    return { svg: `<path d="${t.d}" fill="${p.main}"/>${rule}`, width: t.width, top: base - cap - ext, bottom: base + ext };
  }
  const f = MONT[concept === 'a' ? 600 : 500];
  const size = cap / (f.tables.os2.sCapHeight / f.unitsPerEm);
  const t = textPath(f, 'NAILMETRY', size, concept === 'a' ? 0.18 : 0.26, { x, y: base });
  return { svg: `<path d="${t.d}" fill="${p.main}"/>`, width: t.width, top: base - cap, bottom: base };
}

function tagline(text, p, size, x, base) {
  const f = MANR[500];
  const t = textPath(f, text, size, 0.04, { x, y: base });
  return { svg: `<path d="${t.d}" fill="${p.sub}"/>`, width: t.width };
}

const svgDoc = (w, h, body, title, p, pad = 0) => {
  const vb = [-pad, -pad, w + pad * 2, h + pad * 2].map(n => +n.toFixed(2)).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>\n`;
};

const symbolAt = (concept, p, x, y, size, mfg) =>
  `<g transform="translate(${x} ${y}) scale(${(size / 64).toFixed(4)})">${SYMBOLS[concept](p, mfg)}</g>`;

function build(concept) {
  const dir = path.join(OUT, concept);
  fs.mkdirSync(dir, { recursive: true });
  for (const [pname, p] of Object.entries(PALETTES)) {
    const files = {};
    // isotipo
    files.isotipo = svgDoc(64, 64, symbolAt(concept, p, 0, 0, 64), 'Nailmetry', p);
    files['isotipo-fabricacion'] = svgDoc(64, 64, symbolAt(concept, p, 0, 0, 64, true), 'Nailmetry', p);
    // wordmark isolado
    {
      const cap = 20; const w = wordmark(concept, p, cap, 0, 0);
      files.wordmark = svgDoc(w.width, w.bottom - w.top, `<g transform="translate(0 ${-w.top})">${w.svg}</g>`, 'Nailmetry', p);
    }
    // horizontal
    const H = 64, cap = 21, gap = 20;
    {
      const base = 32 + cap / 2; const w = wordmark(concept, p, cap, H + gap, base);
      files.horizontal = svgDoc(H + gap + w.width, 64, symbolAt(concept, p, 0, 0, H) + w.svg, 'Nailmetry', p);
    }
    // vertical
    {
      const vcap = 17; const tmp = wordmark(concept, p, vcap, 0, 0); const W = Math.max(tmp.width, 64);
      const base = 64 + 18 + vcap; const w = wordmark(concept, p, vcap, (W - tmp.width) / 2, base);
      files.vertical = svgDoc(W, w.bottom, symbolAt(concept, p, (W - 64) / 2, 0, 64) + w.svg, 'Nailmetry', p);
    }
    // assinaturas com slogan
    for (const [key, text] of [['firma-en', 'Precision in Education.'], ['firma-es', 'Precisión en la formación.']]) {
      const base = 30; const w = wordmark(concept, p, cap, H + gap, base);
      const tsize = 9.6; const t = tagline(text, p, tsize, H + gap, base + 17);
      files[key] = svgDoc(H + gap + Math.max(w.width, t.width), 64, symbolAt(concept, p, 0, 0, H) + w.svg + t.svg, 'Nailmetry', p);
    }
    for (const [k, v] of Object.entries(files)) fs.writeFileSync(path.join(dir, `${k}-${pname}.svg`), v);
  }
  // favicon (com fundo marfim, cantos suaves)
  const p = PALETTES.color;
  fs.writeFileSync(path.join(dir, 'favicon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#F4F1EB"/>${symbolAt(concept, p, 6, 6, 52, true)}</svg>\n`);
}

for (const c of ['a', 'b', 'c']) build(c);
console.log('ok', fs.readdirSync(path.join(OUT, 'a')).length, 'arquivos por conceito');
