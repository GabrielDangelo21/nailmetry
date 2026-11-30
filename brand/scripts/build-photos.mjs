// Trata as fotos das fresas e do suporte para o site.
// Uso: node brand/scripts/build-photos.mjs   (precisa do ffmpeg no PATH para ler HEIC)
//
// Para cada fresa: acha a peça sobre o fundo escuro, mede a largura da haste
// (igual em todas) e usa essa medida como escala. Assim todas as fotos ficam
// com a mesma escala, a haste no mesmo lugar e os tamanhos reais comparáveis.
// O fundo neutro é levado para o azul da marca (#151F2B) só nas sombras;
// o prata das peças não muda.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand/photos/fotos.json'), 'utf8'));
const OUT = path.join(ROOT, 'website/assets/img');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'nailmetry-fotos-'));
const W = 1200, H = 1500;                 // 4:5
const NAVY = [21, 31, 43];

// Procura a foto nas pastas de origem (HEIC do iPhone ou JPEG baixado do iCloud, que vem reduzido).
export function findPhoto(cfg, name) {
  for (const dir of cfg.origens) for (const ext of ['.HEIC', '.heic', '.JPEG', '.jpeg', '.JPG', '.jpg']) {
    const f = path.join(dir, name + ext); if (fs.existsSync(f)) return f;
  }
  throw new Error(`Foto ${name} não encontrada em ${cfg.origens.join(', ')}`);
}
function decode(name) {
  const src = findPhoto(CFG, name);
  if (!/.heic$/i.test(src)) return src;
  const jpg = path.join(TMP, `${name}.jpg`);
  if (!fs.existsSync(jpg)) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-frames:v', '1', '-q:v', '1', jpg]);
  return jpg;
}

// mede a peça numa versão reduzida (1/4)
async function measure(file) {
  const { data, info } = await sharp(file).resize({ width: 756 }).greyscale().blur(1).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info; const k = (await sharp(file).metadata()).width / w;
  const top = [...data.subarray(0, w * Math.round(h * 0.08))].sort((a, b) => a - b);
  const bg = top[top.length >> 1]; const thr = bg + 38;
  const rows = [];
  for (let y = 0; y < h; y++) {
    let l = -1, r = -1, n = 0;
    for (let x = 0; x < w; x++) if (data[y * w + x] > thr) { n++; if (l < 0) l = x; r = x; }
    rows.push(n >= 3 ? [l, r] : null);
  }
  // a peça é o maior trecho contínuo de linhas com pixels claros (ignora poeira e reflexos soltos; tolera falhas de até 60 linhas, como o anel vermelho e a base escura do Pino)
  let y0 = 0, y1 = -1;
  for (let y = 0, s0 = -1, gap = 0; y <= h; y++) {
    if (y < h && rows[y]) { if (s0 < 0) s0 = y; gap = 0; continue; }
    if (s0 >= 0 && (++gap > 60 || y === h)) { const e = y - gap; if (e - s0 > y1 - y0) { y0 = s0; y1 = e; } s0 = -1; gap = 0; }
  }
  // haste: entre 4% e 14% da altura da peça acima da ponta de baixo
  const ws = [], cs = [];
  for (let y = Math.round(y1 - (y1 - y0) * 0.14); y <= y1 - (y1 - y0) * 0.04; y++) if (rows[y]) { ws.push(rows[y][1] - rows[y][0] + 1); cs.push((rows[y][0] + rows[y][1]) / 2); }
  ws.sort((a, b) => a - b); cs.sort((a, b) => a - b);
  return { bg, top: y0 * k, bottom: (y1 + 1) * k, shank: ws[ws.length >> 1] * k, cx: (cs[cs.length >> 1] + 0.5) * k };
}

// fundo para o azul da marca, só nas sombras, com o ruído do fundo suavizado
export async function grade(buf) {
  const img = sharp(buf);
  const { data, info } = await img.clone().raw().toBuffer({ resolveWithObject: true });
  const { data: soft } = await img.clone().blur(2.2).raw().toBuffer({ resolveWithObject: true });
  const ch = info.channels; const n = info.width * info.height;
  const lum = (a, i) => 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2];
  const topRows = Math.round(info.height * 0.06); const ref = [];
  for (let i = 0; i < info.width * topRows; i++) ref.push(lum(soft, i * ch));
  ref.sort((a, b) => a - b); const bg = ref[ref.length >> 1];
  // máscara da peça: tudo bem mais claro que o fundo, alargado e suavizado; ali o ajuste não entra
  const bin = Buffer.alloc(n);
  for (let p = 0; p < n; p++) bin[p] = lum(soft, p * ch) > bg + 42 ? 255 : 0;
  const mask = await sharp(bin, { raw: { width: info.width, height: info.height, channels: 1 } }).blur(5).raw().toBuffer();
  const out = Buffer.alloc(n * 3);
  for (let p = 0; p < n; p++) {
    const i = p * ch; const l = lum(data, i) / 255;
    const t = Math.min(1, Math.max(0, (l - 0.2) / 0.22));
    // cores saturadas (o anel vermelho) ficam como estão
    const mx = Math.max(data[i], data[i + 1], data[i + 2]), mn = Math.min(data[i], data[i + 1], data[i + 2]);
    const u = Math.min(1, Math.max(0, ((mx ? (mx - mn) / mx : 0) - 0.18) / 0.17));
    const m = Math.min(1, mask[p] / 110);
    const w = (1 - t * t * (3 - 2 * t)) * (1 - u * u * (3 - 2 * u)) * (1 - m);
    const f = lum(soft, i) / bg;
    for (let c = 0; c < 3; c++) out[p * 3 + c] = Math.round(w * Math.min(255, NAVY[c] * f) + (1 - w) * data[i + c]);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } });
}

// caixa da peça: pixels bem mais claros ou mais saturados que o fundo (unhas coloridas)
export async function box(file) {
  const { data, info } = await sharp(file).resize({ width: 512 }).removeAlpha().blur(1.5).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info; const k = (await sharp(file).metadata()).width / w;
  const L = i => 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  const ref = []; for (let x = 0; x < w; x++) for (let y = 0; y < h * 0.06; y++) ref.push(L((y * w + x) * 3)); ref.sort((a, b) => a - b);
  const bg = ref[ref.length >> 1];
  const col = new Uint32Array(w), row = new Uint32Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 3, sat = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
    if (L(i) > bg + 40 || sat > 60) { col[x]++; row[y]++; }
  }
  const span = (a, min) => { let s = 0; while (s < a.length && a[s] < min) s++; let e = a.length - 1; while (e > s && a[e] < min) e--; return [s, e]; };
  const [x0, x1] = span(col, 4), [y0, y1] = span(row, 4);
  return { x0: x0 * k, x1: (x1 + 1) * k, y0: y0 * k, y1: (y1 + 1) * k };
}

async function write(img, base, widths = [600, 1200]) {
  const png = await img.png().toBuffer();
  for (const wd of widths) {
    await sharp(png).resize({ width: wd }).webp({ quality: 82, smartSubsample: true }).toFile(path.join(OUT, `${base}-${wd}.webp`));
  }
  await sharp(png).resize({ width: 1200 }).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, `${base}.jpg`));
}

async function main() {
  fs.mkdirSync(path.join(OUT, 'fresas'), { recursive: true });
  const ms = [];
  for (const f of CFG.fresas) { const file = decode(f.foto); ms.push({ f, file, m: await measure(file), mw: (await sharp(file).metadata()).width }); }
  if (process.argv.includes('--medir')) { for (const { f, m } of ms) console.log(f.id.padEnd(34), JSON.stringify(m), ((m.bottom - m.top) / m.shank).toFixed(1)); return; }
  // escala comum: haste com S px de largura. O recorte 4:5 tem de caber dentro da foto (sem preencher bordas),
  // o que fixa o mínimo de S; a peça mais alta (em hastes) tem de caber acima da base.
  const tallest = Math.max(...ms.map(({ m }) => (m.bottom - m.top) / m.shank));
  const S = Math.max(...ms.map(({ m, mw }) => (m.shank * W) / mw));
  const baseY = H * 0.94;
  if (S * tallest > baseY - H * 0.04) console.warn('  a peça mais alta fica muito perto do topo');
  for (const { f, file, m } of ms) {
    const s = S / m.shank;                     // px de saída por px da foto
    const cw = Math.round(W / s), chh = Math.round(H / s);
    const left = Math.round(m.cx - cw / 2), top = Math.round(m.bottom - baseY / s);
    const meta = await sharp(file).metadata();
    const L = Math.min(Math.max(0, left), meta.width - cw), T = Math.min(Math.max(0, top), meta.height - chh);
    if (L !== left || T !== top) console.warn(`  ${f.id}: recorte deslocado ${L - left}, ${T - top} px para caber na foto`);
    const crop = await sharp(file).extract({ left: L, top: T, width: cw, height: chh }).resize(W, H).toBuffer();
    await write(await grade(crop), `fresas/${f.id}`);
    // detalhe: só a cabeça, quadrado, para uso futuro
    const dfile = decode(f.detalle); const dm = await measure(dfile); const dmeta = await sharp(dfile).metadata();
    const side = Math.min(dmeta.width, Math.round((dm.bottom - dm.top) * 0.62));
    const dtop = Math.max(0, Math.round(dm.top - side * 0.08)), dleft = Math.max(0, Math.min(dmeta.width - side, Math.round(dm.cx - side / 2)));
    const dcrop = await sharp(dfile).extract({ left: dleft, top: dtop, width: side, height: Math.min(side, dmeta.height - dtop) }).resize(1200, 1200, { fit: 'cover' }).toBuffer();
    await write(await grade(dcrop), `fresas/${f.id}-detalle`, [600]);
    console.log(`${f.id.padEnd(34)} haste ${m.shank.toFixed(0)} px, peça ${((m.bottom - m.top) / m.shank).toFixed(1)} hastes`);
  }
  // suporte: 4:5 na largura toda da foto (a peça já ocupa ~75% dela), peça no terço de baixo
  const bfile = decode(CFG.base.foto);
  const bmeta = await sharp(bfile).metadata();
  const bh = Math.round(bmeta.width * 5 / 4);
  const btop = Math.round((bmeta.height - bh) * 0.55);
  const bcrop = await sharp(bfile).extract({ left: 0, top: btop, width: bmeta.width, height: bh }).resize(W, H).toBuffer();
  await write(await grade(bcrop), CFG.base.id);

  // kit montado (seção «El kit»): 4:5 centrado na peça, com folga em volta
  if (CFG.kit) {
    const kf = decode(CFG.kit.foto); const km = await sharp(kf).metadata(); const kb = await box(kf);
    let ch = Math.round(Math.max((kb.y1 - kb.y0) * 1.5, (kb.x1 - kb.x0) * 1.3 * 5 / 4)); ch = Math.min(ch, km.height, Math.floor(km.width * 5 / 4));
    const cw = Math.round(ch * 4 / 5);
    const L = Math.max(0, Math.min(km.width - cw, Math.round((kb.x0 + kb.x1) / 2 - cw / 2)));
    const T = Math.max(0, Math.min(km.height - ch, Math.round((kb.y0 + kb.y1) / 2 - ch * 0.52)));
    await write(await grade(await sharp(kf).extract({ left: L, top: T, width: cw, height: ch }).resize(W, H).toBuffer()), CFG.kit.id);
  }
  // miniaturas quadradas da lista do kit
  fs.mkdirSync(path.join(OUT, 'kit'), { recursive: true });
  for (const t of CFG.miniaturas || []) {
    if (t.desde) {   // uma imagem do site já tratada (ex.: o detalhe de uma fresa)
      await sharp(path.join(OUT, t.desde)).resize(480, 480).webp({ quality: 82 }).toFile(path.join(OUT, 'kit', `mini-${t.id}.webp`));
      console.log('miniatura', t.id); continue;
    }
    const f = decode(t.foto); const mt = await sharp(f).metadata(); const b = await box(f);
    const side = Math.min(mt.width, mt.height, Math.round(Math.max(b.x1 - b.x0, b.y1 - b.y0) * 1.25));
    const L = Math.max(0, Math.min(mt.width - side, Math.round((b.x0 + b.x1) / 2 - side / 2)));
    const T = Math.max(0, Math.min(mt.height - side, Math.round((b.y0 + b.y1) / 2 - side / 2)));
    const buf = await grade(await sharp(f).extract({ left: L, top: T, width: side, height: side }).resize(480, 480).toBuffer());
    await sharp(await buf.png().toBuffer()).webp({ quality: 82 }).toFile(path.join(OUT, 'kit', `mini-${t.id}.webp`));
    console.log('miniatura', t.id);
  }
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('ok');
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
