// Nailmetry: exporta o logotipo aprovado (proposta A) em SVG, PNG, PDF e ICO,
// e a versão de fabricação em geometria preenchida, em milímetros.
// Uso: npm run brand:logo
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const opentype = require('opentype.js');
const sharp = require('sharp');
const PDFDocument = require('pdfkit');
const SVGtoPDF = require('svg-to-pdfkit');

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = path.join(ROOT, 'brand/logo/approved');
const MFG = path.join(ROOT, 'brand/logo/manufacturing');
const SOCIAL = path.join(ROOT, 'brand/social');

const loadFont = (fam, w) => {
  const b = fs.readFileSync(path.join(ROOT, `node_modules/@fontsource/${fam}/files/${fam}-latin-${w}-normal.woff`));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const MONT600 = loadFont('montserrat', 600);
const MANR500 = loadFont('manrope', 500);

// ---------- cores ----------
export const PALETTES = {
  color:   { main: '#151F2B', accent: '#C9AA83', sub: '#52606B' }, // sobre claro
  inverse: { main: '#F4F1EB', accent: '#C9AA83', sub: '#9BA6B2' }, // sobre azul
  black:   { main: '#000000', accent: '#000000', sub: '#000000' },
  white:   { main: '#FFFFFF', accent: '#FFFFFF', sub: '#FFFFFF' },
};

// ---------- símbolo aprovado (caixa lógica 64×64) ----------
// Completo: para 32 px ou mais. Reduzido: traços mais grossos, só o eixo, para tamanhos pequenos.
const SYMBOL = {
  full: p => `<path d="M32 3v58M11 22h42" stroke="${p.accent}" stroke-width="1.5" stroke-linecap="round" fill="none"/><circle cx="32" cy="22" r="1.9" fill="${p.accent}"/><path d="M20 46V22a12 12 0 0 1 24 0v24q-12 9-24 0z" fill="none" stroke="${p.main}" stroke-width="3" stroke-linejoin="round"/><path d="M25 49Q32 38.5 39 49" fill="none" stroke="${p.main}" stroke-width="2" stroke-linecap="round"/>`,
  small: p => `<path d="M32 3v58" stroke="${p.accent}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M19 47V22a13 13 0 0 1 26 0v25q-13 10-26 0z" fill="none" stroke="${p.main}" stroke-width="4.5" stroke-linejoin="round"/><path d="M24.5 50.3Q32 37.5 39.5 50.3" fill="none" stroke="${p.main}" stroke-width="3" stroke-linecap="round"/>`,
};

// Versão de fabricação: o símbolo reduzido com os traços convertidos em áreas
// preenchidas (offset exato com cantos redondos), pronta para extrusão em CAD.
const ClipperLib = require('clipper-lib');
const K = 1000; // precisão: 0,001 unidade
const quad = (p0, c, p1, n = 64) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]; });
const arc = (cx, cy, r, a0, a1, n = 96) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
function outline(points, width, closed) {
  const co = new ClipperLib.ClipperOffset(2, 0.05 * K / 10);
  co.AddPath(points.map(([x, y]) => ({ X: Math.round(x * K), Y: Math.round(y * K) })), ClipperLib.JoinType.jtRound, closed ? ClipperLib.EndType.etClosedLine : ClipperLib.EndType.etOpenRound);
  const sol = new ClipperLib.Paths(); co.Execute(sol, (width / 2) * K); return sol;
}
const toD = paths => paths.map(p => 'M' + p.map(q => `${(q.X / K).toFixed(3)} ${(q.Y / K).toFixed(3)}`).join('L') + 'Z').join('');
// centro dos traços = símbolo reduzido: M19 47V22a13 13 0 0 1 26 0v25q-13 10-26 0z
const ringLine = [[19, 47], ...arc(32, 22, 13, Math.PI, 2 * Math.PI), ...quad([45, 47], [32, 57], [19, 47]).slice(0, -1)];
const FAB = {
  ring: toD(outline(ringLine, 4.5, true)),
  lunula: toD(outline(quad([24.5, 50.3], [32, 37.5], [39.5, 50.3]), 3, false)),
  axis: toD(outline([[32, 3], [32, 61]], 3, false)),
  box: [16.75, 1.5, 30.5, 61], // x, y, largura, altura
};

// ---------- texto em curvas ----------
function textPath(f, str, size, tracking, x, y) {
  const scale = size / f.unitsPerEm; let cx = x; const parts = [];
  const gs = f.stringToGlyphs(str);
  gs.forEach((g, i) => {
    parts.push(g.getPath(cx, y, size).toPathData(2));
    cx += g.advanceWidth * scale;
    if (i < gs.length - 1) cx += f.getKerningValue(g, gs[i + 1]) * scale + tracking * size;
  });
  return { d: parts.join(''), width: cx - x };
}
const sizeForCap = (f, cap) => cap / (f.tables.os2.sCapHeight / f.unitsPerEm);
const wordmark = (p, cap, x, base) => {
  const t = textPath(MONT600, 'NAILMETRY', sizeForCap(MONT600, cap), 0.18, x, base);
  return { svg: `<path d="${t.d}" fill="${p.main}"/>`, width: t.width };
};
const sym = (p, x, y, s, kind = 'full') => `<g transform="translate(${x} ${y}) scale(${(s / 64).toFixed(4)})">${SYMBOL[kind](p)}</g>`;
const doc = (w, h, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${+w.toFixed(2)} ${+h.toFixed(2)}" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}"${extra}><title>Nailmetry</title>${body}</svg>\n`;

// ---------- peças ----------
const H = 64, CAP = 21, GAP = 20;
const PIECES = {
  isotipo: p => doc(64, 64, sym(p, 0, 0, 64)),
  'isotipo-reducido': p => doc(64, 64, sym(p, 0, 0, 64, 'small')),
  horizontal: p => { const w = wordmark(p, CAP, H + GAP, 32 + CAP / 2); return doc(H + GAP + w.width, 64, sym(p, 0, 0, H) + w.svg); },
  vertical: p => {
    const cap = 17; const W = wordmark(p, cap, 0, 0).width; const w = wordmark(p, cap, 0, 64 + 18 + cap);
    return doc(W, 64 + 18 + cap, sym(p, (W - 64) / 2, 0, 64) + w.svg);
  },
  wordmark: p => { const w = wordmark(p, 20, 0, 20); return doc(w.width, 20, w.svg); },
  ...Object.fromEntries([['firma-es', 'Precisión en la formación.'], ['firma-en', 'Precision in Education.']].map(([k, text]) => [k, p => {
    const w = wordmark(p, CAP, H + GAP, 30);
    const t = textPath(MANR500, text, 9.6, 0.04, H + GAP, 47);
    return doc(H + GAP + Math.max(w.width, t.width), 64, sym(p, 0, 0, H) + w.svg + `<path d="${t.d}" fill="${p.sub}"/>`);
  }])),
};

const dims = svg => svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);

async function png(svg, width, file) {
  const [w, h] = dims(svg);
  await sharp(Buffer.from(svg), { density: Math.max(72, (72 * width) / w) })
    .resize({ width, height: Math.round((width * h) / w), fit: 'fill' }).png().toFile(file);
}

function pdf(svg, file, widthMm) {
  const [w, h] = dims(svg); const pt = (widthMm / 25.4) * 72; const ph = (pt * h) / w;
  return new Promise(res => {
    const d = new PDFDocument({ size: [pt, ph], margin: 0, info: { Title: 'Nailmetry', Author: 'Nailmetry' } });
    const s = fs.createWriteStream(file); d.pipe(s);
    SVGtoPDF(d, svg, 0, 0, { width: pt, height: ph, assumePt: false });
    d.end(); s.on('finish', res);
  });
}

function ico(pngs, file) { // ICO com PNGs embutidos
  const head = Buffer.alloc(6 + 16 * pngs.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let off = head.length;
  pngs.forEach(([size, buf], i) => {
    const e = 6 + 16 * i; head[e] = size % 256; head[e + 1] = size % 256;
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(buf.length, e + 8); head.writeUInt32LE(off, e + 12);
    off += buf.length;
  });
  fs.writeFileSync(file, Buffer.concat([head, ...pngs.map(p => p[1])]));
}

async function main() {
  for (const d of ['svg', 'png', 'pdf', 'favicon']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
  fs.mkdirSync(MFG, { recursive: true }); fs.mkdirSync(SOCIAL, { recursive: true });

  let n = 0;
  for (const [piece, make] of Object.entries(PIECES)) for (const [pal, p] of Object.entries(PALETTES)) {
    const name = `nailmetry-${piece}-${pal}`; const svg = make(p);
    fs.writeFileSync(path.join(OUT, 'svg', `${name}.svg`), svg);
    for (const w of [512, 1024, 2048]) await png(svg, w, path.join(OUT, 'png', `${name}-${w}.png`));
    await pdf(svg, path.join(OUT, 'pdf', `${name}.pdf`), piece.startsWith('isotipo') ? 40 : 120);
    n++;
  }

  // favicon e ícones de app
  const fav = doc(64, 64, `<rect width="64" height="64" rx="12" fill="#F4F1EB"/>` + sym(PALETTES.color, 6, 6, 52, 'small'));
  fs.writeFileSync(path.join(OUT, 'favicon', 'favicon.svg'), fav);
  const icoPngs = [];
  for (const s of [16, 32, 48]) icoPngs.push([s, await sharp(Buffer.from(fav), { density: 72 * s / 64 * 4 }).resize(s, s).png().toBuffer()]);
  ico(icoPngs, path.join(OUT, 'favicon', 'favicon.ico'));
  const touch = doc(180, 180, `<rect width="180" height="180" fill="#F4F1EB"/>` + sym(PALETTES.color, 30, 30, 120));
  await png(touch, 180, path.join(OUT, 'favicon', 'apple-touch-icon.png'));
  for (const s of [192, 512]) await png(doc(s, s, `<rect width="${s}" height="${s}" fill="#F4F1EB"/>` + sym(PALETTES.color, s * 0.2, s * 0.2, s * 0.6)), s, path.join(OUT, 'favicon', `icon-${s}.png`));

  // avatar de redes (o recorte é circular: símbolo dentro de 60% do diâmetro)
  for (const [k, bg, p] of [['marfil', '#F4F1EB', PALETTES.color], ['azul', '#151F2B', PALETTES.inverse]]) {
    const a = doc(1080, 1080, `<rect width="1080" height="1080" fill="${bg}"/>` + sym(p, 270, 270, 540));
    fs.writeFileSync(path.join(SOCIAL, `avatar-${k}.svg`), a); await png(a, 1080, path.join(SOCIAL, `avatar-${k}-1080.png`));
  }

  // fabricação
  const [bx, by, bw, bh] = FAB.box;
  const fabSvg = (heightMm, color = '#000000', accent = color) => {
    const wMm = (bw / bh) * heightMm;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bx} ${by} ${bw} ${bh}" width="${+wMm.toFixed(3)}mm" height="${heightMm}mm"><title>Nailmetry, isotipo de fabricación ${heightMm} mm</title>` +
      `<path id="contorno" d="${FAB.ring}" fill="${color}" fill-rule="nonzero"/><path id="lunula" d="${FAB.lunula}" fill="${color}"/><path id="eje" d="${FAB.axis}" fill="${accent}"/></svg>\n`;
  };
  fs.writeFileSync(path.join(MFG, 'nailmetry-isotipo-fabricacion.svg'), fabSvg(20));
  for (const h of [18, 25, 40]) fs.writeFileSync(path.join(MFG, `nailmetry-isotipo-fabricacion-${h}mm.svg`), fabSvg(h));
  fs.writeFileSync(path.join(MFG, 'nailmetry-isotipo-fabricacion-color.svg'), fabSvg(20, '#151F2B', '#C9AA83'));
  const fab0 = doc(bw, bh, `<g transform="translate(${-bx} ${-by})"><path d="${FAB.ring}" fill="#000"/><path d="${FAB.lunula}" fill="#000"/><path d="${FAB.axis}" fill="#000"/></g>`);
  await pdf(fab0, path.join(MFG, 'nailmetry-isotipo-fabricacion-20mm.pdf'), (bw / bh) * 20);
  // horizontal de fabricação: símbolo reduzido preenchido + wordmark em curvas,
  // nas mesmas proporções do horizontal aprovado (wordmark em x=84, maiúsculas de 21 unidades).
  // A altura em mm corresponde à caixa do símbolo (bh); o wordmark fica centrado nela.
  const wmH = wordmark(PALETTES.black, CAP, H + GAP, 32 + CAP / 2);
  const hzW = H + GAP + wmH.width - bx;
  const fabHorizontal = (heightMm, color = '#000000', accent = color, text = color) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bx} ${by} ${+hzW.toFixed(3)} ${bh}" width="${+((hzW / bh) * heightMm).toFixed(3)}mm" height="${heightMm}mm"><title>Nailmetry, horizontal de fabricación ${heightMm} mm</title>` +
    `<path id="contorno" d="${FAB.ring}" fill="${color}"/><path id="lunula" d="${FAB.lunula}" fill="${color}"/><path id="eje" d="${FAB.axis}" fill="${accent}"/>` +
    wmH.svg.replace('<path ', '<path id="nailmetry" ').replace(/fill="[^"]+"/, `fill="${text}"`) + `</svg>\n`;
  fs.writeFileSync(path.join(MFG, 'nailmetry-horizontal-fabricacion-18mm.svg'), fabHorizontal(18));
  fs.writeFileSync(path.join(MFG, 'nailmetry-horizontal-fabricacion-color.svg'), fabHorizontal(18, '#151F2B', '#C9AA83', '#151F2B'));
  const hz0 = doc(hzW, bh, `<g transform="translate(${-bx} ${-by})"><path d="${FAB.ring}" fill="#000"/><path d="${FAB.lunula}" fill="#000"/><path d="${FAB.axis}" fill="#000"/>${wmH.svg}</g>`);
  await pdf(hz0, path.join(MFG, 'nailmetry-horizontal-fabricacion-18mm.pdf'), (hzW / bh) * 18);

  // wordmark em curvas para gravação
  const wm = PIECES.wordmark(PALETTES.black);
  fs.writeFileSync(path.join(MFG, 'nailmetry-wordmark-fabricacion.svg'), wm);

  // medidas úteis para o guia
  const stemRatio = 130 / 700; // haste do I em Montserrat 600 / altura das maiúsculas
  const wmRatio = dims(wm)[0] / 20; // largura do wordmark / altura das maiúsculas
  const info = {
    simbolo: { caixa_unidades: bh, contorno: 4.5, lunula: 3, eje: 3, mm_por_unidad_a_20mm: +(20 / bh).toFixed(4) },
    wordmark: { asta_sobre_altura_mayusculas: +stemRatio.toFixed(3), ancho_sobre_altura_mayusculas: +wmRatio.toFixed(2) },
    horizontal_18mm: {
      ancho_mm: +((hzW / bh) * 18).toFixed(1), alto_mm: 18,
      altura_mayusculas_mm: +((CAP / bh) * 18).toFixed(2), asta_letras_mm: +((CAP / bh) * 18 * stemRatio).toFixed(2),
      contorno_mm: +((4.5 / bh) * 18).toFixed(2), eje_y_lunula_mm: +((3 / bh) * 18).toFixed(2),
    },
  };
  fs.writeFileSync(path.join(MFG, 'medidas.json'), JSON.stringify(info, null, 2) + '\n');
  console.log(`${n} versões × (SVG + 3 PNG + PDF), favicon, avatares e fabricação gerados.`, info);
}
main();
