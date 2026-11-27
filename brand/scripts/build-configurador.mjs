// Recortes do configurador «Monta tu kit»: a base e cada fresa sem fundo, na mesma escala.
// Uso: node brand/scripts/build-configurador.mjs   (precisa do ffmpeg no PATH para ler HEIC)
//
// A base vira três pedaços: o início (com os furos 1 a 6 e o logo), um trecho de um furo
// (copiado entre o 5º e o 6º furo, onde não há logo) e o fim. Repetindo o trecho, a base
// ganha furos: 6 + n. As fresas são recortadas até a altura do encaixe no furo.
// Saída: website/assets/img/kit/*.webp e website/assets/data/configurador.json (geometria).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand/photos/fotos.json'), 'utf8'));
const OUT = path.join(ROOT, 'website/assets/img/kit');
const DATA = path.join(ROOT, 'website/assets/data');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'nailmetry-config-'));
const PX_MM = 13.65;          // px por mm nas fotos originais (base e fresas)
const BASE_W = 900;           // largura da base de 6 furos no site (px da imagem, 2x)

// HEIC do iPhone ou JPEG baixado do iCloud (reduzido): procura nas pastas de fotos.json
function decode(name) {
  let src = null;
  for (const dir of CFG.origens) for (const ext of ['.HEIC', '.heic', '.JPEG', '.jpeg', '.JPG', '.jpg']) { const f = path.join(dir, name + ext); if (!src && fs.existsSync(f)) src = f; }
  if (!src) throw new Error(`Foto ${name} não encontrada`);
  if (!/.heic$/i.test(src)) return src;
  const jpg = path.join(TMP, `${name}.jpg`);
  if (!fs.existsSync(jpg)) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-frames:v', '1', '-q:v', '1', jpg]);
  return jpg;
}

// máscara da peça: mais clara que o fundo (o fundo é uniforme). Com `faixa`, só vale o que está
// a até `faixa` px da coluna com mais pixels claros (a haste), o que descarta as laterais do estúdio.
// Devolve RGBA com a borda suavizada.
async function cutout(file, extra = 30, faixa = 0) {
  const img = sharp(file);
  const { data: g, info } = await img.clone().greyscale().blur(1.5).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const top = [...g.subarray(0, w * Math.round(h * 0.06))].sort((a, b) => a - b);
  const thr = top[top.length >> 1] + extra;
  const bin = Buffer.alloc(w * h);
  for (let i = 0; i < bin.length; i++) bin[i] = g[i] > thr ? 255 : 0;
  let xa = 0, xb = w - 1;
  if (faixa) {
    const col = new Uint32Array(w);
    for (let i = 0; i < bin.length; i++) if (bin[i]) col[i % w]++;
    let best = 0; for (let x = 1; x < w; x++) if (col[x] > col[best]) best = x;
    xa = Math.max(0, best - faixa); xb = Math.min(w - 1, best + faixa);
    for (let i = 0; i < bin.length; i++) { const x = i % w; if (x < xa || x > xb) bin[i] = 0; }
  }
  // preenche buracos internos (partes escuras dentro da peça): linha a linha, entre a 1ª e a última coluna clara
  for (let y = 0; y < h; y++) {
    let l = -1, r = -1;
    for (let x = xa; x <= xb; x++) if (bin[y * w + x]) { if (l < 0) l = x; r = x; }
    if (l >= 0 && r - l < w * 0.9) for (let x = l; x <= r; x++) bin[y * w + x] = 255;
  }
  // fiapos soltos acima/abaixo da peça: descarta linhas com menos de 6 px claros
  for (let y = 0; y < h; y++) {
    let n = 0; for (let x = xa; x <= xb; x++) if (bin[y * w + x]) n++;
    if (n < 6) for (let x = xa; x <= xb; x++) bin[y * w + x] = 0;
  }
  const alpha = await sharp(bin, { raw: { width: w, height: h, channels: 1 } }).blur(1.2).extractChannel(0).raw().toBuffer();
  const rgb = await img.clone().removeAlpha().raw().toBuffer();
  const rgba = Buffer.alloc(w * h * 4);
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let p = 0; p < w * h; p++) {
    rgba[p * 4] = rgb[p * 3]; rgba[p * 4 + 1] = rgb[p * 3 + 1]; rgba[p * 4 + 2] = rgb[p * 3 + 2]; rgba[p * 4 + 3] = alpha[p];
    if (alpha[p] > 128) { const x = p % w, y = (p / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return { rgba, w, h, box: { x0, x1, y0, y1 } };
}

// Perfil de uma peça de revolução a partir do STL: raio máximo (mm) em cada altura, de baixo para cima.
// Em um triângulo, o ponto mais distante do eixo numa altura fica sempre numa aresta: basta amostrar as arestas.
function profile(stlFile) {
  const b = fs.readFileSync(stlFile); const n = b.readUInt32LE(80); const tris = [];
  if (84 + n * 50 === b.length) for (let i = 0; i < n; i++) { const o = 84 + i * 50 + 12; tris.push([0, 1, 2].map(k => [b.readFloatLE(o + k * 12), b.readFloatLE(o + k * 12 + 4), b.readFloatLE(o + k * 12 + 8)])); }
  else { const v = [...b.toString().matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].map(m => [+m[1], +m[2], +m[3]]); for (let i = 0; i < v.length; i += 3) tris.push(v.slice(i, i + 3)); }
  let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const t of tris) for (const p of t) for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], p[i]); mx[i] = Math.max(mx[i], p[i]); }
  const cx = (mn[0] + mx[0]) / 2, cy = (mn[1] + mx[1]) / 2, alto = mx[2] - mn[2], STEP = 0.2;
  const bins = new Float32Array(Math.ceil(alto / STEP) + 2);
  for (const t of tris) for (let e = 0; e < 3; e++) {
    const a = t[e], c = t[(e + 1) % 3]; const len = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); const m = Math.max(1, Math.ceil(len / 0.1));
    for (let s = 0; s <= m; s++) {
      const u = s / m, x = a[0] + (c[0] - a[0]) * u, y = a[1] + (c[1] - a[1]) * u, z = a[2] + (c[2] - a[2]) * u - mn[2];
      const i = Math.round(z / STEP), r = Math.hypot(x - cx, y - cy); if (r > bins[i]) bins[i] = r;
    }
  }
  // bins sem amostra (faces muito altas) herdam o vizinho
  for (let i = 1; i < bins.length; i++) if (!bins[i]) bins[i] = bins[i - 1];
  const rmax = Math.max(...bins);
  return { alto, rmax, r: z => (z < 0 || z > alto ? 0 : bins[Math.round(z / STEP)]) };
}

// Na foto da fresa: coluna da haste e a ponta de baixo (versão reduzida para medir).
async function locate(file) {
  const { data, info } = await sharp(file).resize({ width: 756 }).greyscale().blur(1).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info; const k = (await sharp(file).metadata()).width / w;
  const top = [...data.subarray(0, w * Math.round(h * 0.08))].sort((a, b) => a - b);
  const thr = top[top.length >> 1] + 38; const rows = [];
  for (let y = 0; y < h; y++) { let l = -1, r = -1, n = 0; for (let x = 0; x < w; x++) if (data[y * w + x] > thr) { n++; if (l < 0) l = x; r = x; } rows.push(n >= 3 ? [l, r] : null); }
  // a peça é o maior trecho contínuo de linhas com pixels claros (ignora poeira e reflexos soltos; tolera falhas de até 60 linhas, como o anel vermelho e a base escura do Pino)
  let y0 = 0, y1 = -1;
  for (let y = 0, s0 = -1, gap = 0; y <= h; y++) {
    if (y < h && rows[y]) { if (s0 < 0) s0 = y; gap = 0; continue; }
    if (s0 >= 0 && (++gap > 60 || y === h)) { const e = y - gap; if (e - s0 > y1 - y0) { y0 = s0; y1 = e; } s0 = -1; gap = 0; }
  }
  const cs = [];
  for (let y = Math.round(y1 - (y1 - y0) * 0.14); y <= y1 - (y1 - y0) * 0.04; y++) if (rows[y]) cs.push((rows[y][0] + rows[y][1]) / 2);
  cs.sort((a, b) => a - b);
  return { cx: (cs[cs.length >> 1] + 0.5) * k, top: y0 * k, bottom: (y1 + 1) * k };
}

// brilho do fundo: mediana das faixas laterais da foto, na altura do meio
async function bgLevel(file) {
  const { data, info } = await sharp(file).resize({ width: 756 }).greyscale().raw().toBuffer({ resolveWithObject: true });
  const v = [];
  for (let y = Math.round(info.height * 0.3); y < info.height * 0.7; y += 2) for (const x of [20, 60, info.width - 60, info.width - 20]) v.push(data[y * info.width + x]);
  v.sort((a, b) => a - b); return v[v.length >> 1];
}

const save = (c, area, scale, file) => sharp(c.rgba, { raw: { width: c.w, height: c.h, channels: 4 } })
  .extract(area).resize({ width: Math.round(area.width * scale) })
  .webp({ quality: 84, alphaQuality: 90, smartSubsample: true }).toFile(file);

async function main() {
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(DATA, { recursive: true });
  const B = CFG.base;
  const base = await cutout(decode(B.foto), 45);
  console.log('caixa da base', base.box);
  const pad = 8;
  const bx0 = base.box.x0 - pad, bx1 = base.box.x1 + pad, by0 = Math.min(base.box.y0, B.furo_y - 40) - pad, by1 = base.box.y1 + pad;
  const k = BASE_W / (bx1 - bx0);                      // escala do site
  const [c5, c6] = B.furos_x.slice(-2);
  const hgt = by1 - by0;
  await save(base, { left: bx0, top: by0, width: c6 - bx0, height: hgt }, k, path.join(OUT, 'base-inicio.webp'));
  await save(base, { left: c5, top: by0, width: c6 - c5, height: hgt }, k, path.join(OUT, 'base-tramo.webp'));
  await save(base, { left: c6, top: by0, width: bx1 - c6, height: hgt }, k, path.join(OUT, 'base-fin.webp'));
  const r = v => Math.round(v * k * 10) / 10;
  const geo = {
    escala_px_mm: +(PX_MM * k).toFixed(3),
    base: { inicio: r(c6 - bx0), tramo: r(c6 - c5), fin: r(bx1 - c6), alto: r(hgt), furos_x: B.furos_x.map(x => r(x - bx0)), furo_y: r(B.furo_y - by0) },
    fresas: {},
  };
  // fresas: o contorno vem do STL (raio em cada altura), alinhado à foto pela haste e pela ponta de baixo
  for (const f of CFG.fresas) {
    let prof = profile(path.join(CFG.modelos, f.stl));
    if (f.stl_luva) {          // banda de lija encaixada no topo do mandril: o contorno é o maior dos dois
      const m = prof, l = profile(path.join(CFG.modelos, f.stl_luva)), off = m.alto - l.alto;
      prof = { alto: m.alto, rmax: Math.max(m.rmax, l.rmax), r: z => Math.max(m.r(z), l.r(z - off)) };
    }
    const file = decode(f.foto);
    const { cx, top, bottom } = await locate(file);
    const { width: w, height: h } = await sharp(file).metadata();
    // escala desta foto: comprimento na foto ÷ altura do STL (cada foto pode ter outra distância ou resolução)
    const SF = (bottom - top) / prof.alto, kf = k * PX_MM / SF;   // mesma escala em mm que a base
    const esperado = CFG.escala_px_mm.fresas * w / 3024;
    if (Math.abs(SF / esperado - 1) > 0.06) console.warn(`  ${f.id}: ${SF.toFixed(1)} px/mm (o habitual nesta resolução seria ${esperado.toFixed(1)}): foto tirada a outra distância`);
    const rgb = await sharp(file).removeAlpha().raw().toBuffer();
    const cut = bottom - CFG.encaixe_mm * SF;                // o que fica dentro do furo não aparece
    const topY = Math.max(0, Math.floor(bottom - prof.alto * SF) - 4);
    const half = Math.ceil(prof.rmax * SF) + 4;
    const area = { left: Math.round(cx - half), top: topY, width: half * 2, height: Math.round(cut - topY) };
    // dentro do contorno, o que tem a cor do fundo (halo, vãos entre lâminas) também fica transparente
    const bgL = await bgLevel(file);
    const ss = (e0, e1, v) => { const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
    const rgba = Buffer.alloc(area.width * area.height * 4);
    for (let yy = 0; yy < area.height; yy++) {
      const y = area.top + yy, z = (bottom - y) / SF, hw = prof.r(z) * SF - 2;
      for (let xx = 0; xx < area.width; xx++) {
        const x = area.left + xx, a = Math.max(0, Math.min(1, hw - Math.abs(x + 0.5 - cx) + 0.5));
        const o = (yy * area.width + xx) * 4, i = (Math.min(h - 1, y) * w + Math.max(0, Math.min(w - 1, x))) * 3;
        const L = 0.2126 * rgb[i] + 0.7152 * rgb[i + 1] + 0.0722 * rgb[i + 2];
        const sat = Math.max(rgb[i], rgb[i + 1], rgb[i + 2]) - Math.min(rgb[i], rgb[i + 1], rgb[i + 2]);
        const keep = Math.max(ss(bgL + 10, bgL + 32, L), ss(25, 60, sat));
        rgba[o] = rgb[i]; rgba[o + 1] = rgb[i + 1]; rgba[o + 2] = rgb[i + 2]; rgba[o + 3] = Math.round(a * keep * 255);
      }
    }
    await sharp(rgba, { raw: { width: area.width, height: area.height, channels: 4 } })
      .resize({ width: Math.round(area.width * kf) }).webp({ quality: 84, alphaQuality: 90, smartSubsample: true })
      .toFile(path.join(OUT, `${f.id}.webp`));
    geo.fresas[f.id] = { ancho: +(area.width * kf).toFixed(1), alto: +(area.height * kf).toFixed(1) };
    console.log(`${f.id.padEnd(34)} ${prof.alto.toFixed(0)} mm, ${(area.height / SF).toFixed(0)} mm acima do furo`);
  }
  fs.writeFileSync(path.join(DATA, 'configurador.json'), JSON.stringify(geo, null, 2) + '\n');
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('base:', geo.base);
}
main();
