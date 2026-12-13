// Fotos da seção «Accesorios» (linha Estudio Nailmetry) a partir das fotos originais.
// Uso: node brand/scripts/build-accesorios.mjs
// Lista em brand/photos/fotos.json → "accesorios": foto principal 4:5 e miniaturas quadradas recortadas
// de uma foto do conjunto (ainda não há foto de cada peça sozinha). O fundo vai para o azul da marca (grade).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const NAVY = [21, 31, 43];
// fundo quase preto → azul da marca. Diferente do grade() das fresas: o fundo destas fotos é muito escuro,
// e dividir pela luminância amplificava o ruído e a vinheta (manchas). Aqui o tom vem de um desfoque largo
// e fica entre 85% e 104% do azul (mais que isso fazia halo claro em volta da peça); a peça (clara) não muda.
async function grade(buf, bg) {
  const img = sharp(buf);
  const { data, info } = await img.clone().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data: soft } = await img.clone().removeAlpha().blur(24).raw().toBuffer({ resolveWithObject: true });
  const { data: near } = await img.clone().removeAlpha().blur(1.5).raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height, L = (a, i) => 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2];
  const out = Buffer.alloc(n * 3);
  for (let p = 0; p < n; p++) {
    const i = p * 3, l = L(near, i);
    const sat = Math.max(near[i], near[i + 1], near[i + 2]) - Math.min(near[i], near[i + 1], near[i + 2]);
    // fundo = escuro E cinza; o azul da gola e dos frisos (escuro, mas saturado) fica como está
    const w = (1 - Math.min(1, Math.max(0, (l - (bg + 14)) / 40))) * (1 - Math.min(1, Math.max(0, (sat - 14) / 16)));   // 1 = fundo, 0 = peça
    const f = Math.min(1.04, Math.max(0.85, L(soft, i) / bg));
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(w * NAVY[c] * f + (1 - w) * data[i + c]);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } });
}

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand/photos/fotos.json'), 'utf8')).accesorios;
const OUT = path.join(ROOT, 'website/assets/img/accesorios');
fs.mkdirSync(OUT, { recursive: true });

// tom do fundo medido no alto da foto inteira (nos recortes de perto, o alto é a própria peça)
async function fundo(file) {
  const { data, info } = await sharp(file).removeAlpha().resize({ width: 400 }).blur(3).raw().toBuffer({ resolveWithObject: true });
  const ref = []; for (let i = 0; i < info.width * Math.round(info.height * 0.05); i++) ref.push(0.2126 * data[i * 3] + 0.7152 * data[i * 3 + 1] + 0.0722 * data[i * 3 + 2]);
  ref.sort((a, b) => a - b); return ref[ref.length >> 1];
}
// procura a foto em origen e depois em origens (as fotos de cada peça ficam na pasta de impressão dela)
const PASTAS = [CFG.origen, ...(CFG.origens || [])];
// HEIC (original do iPhone): convertido uma vez pelo ffmpeg para um JPEG temporário (o sharp não lê HEIC)
const TMP = path.join(os.tmpdir(), 'nailmetry-accesorios');
const src = name => {
  for (const dir of PASTAS) for (const ext of ['.JPEG', '.jpeg', '.JPG', '.jpg', '.HEIC', '.heic']) {
    const f = path.join(dir, name + ext); if (!fs.existsSync(f)) continue;
    if (!/\.heic$/i.test(f)) return f;
    fs.mkdirSync(TMP, { recursive: true });
    const jpg = path.join(TMP, `${name}.jpg`);
    if (!fs.existsSync(jpg)) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', f, '-frames:v', '1', '-q:v', '1', jpg]);
    return jpg;
  }
  throw new Error(`Foto ${name} não encontrada em ${PASTAS.join(', ')}`);
};
// suaviza as linhas de camada da impressão 3D só nas superfícies lisas: onde a foto difere pouco da versão
// filtrada (textura fina, contraste baixo) usa a filtrada; bordas, frisos azuis e o logo (contraste alto) ficam.
async function suavizar(buf, { raio = 9, limite = 16 } = {}) {
  const base = sharp(buf).removeAlpha();
  const { data, info } = await base.clone().raw().toBuffer({ resolveWithObject: true });
  const { data: med } = await base.clone().median(raio).blur(1.2).raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 3) {
    const d = Math.max(Math.abs(data[i] - med[i]), Math.abs(data[i + 1] - med[i + 1]), Math.abs(data[i + 2] - med[i + 2]));
    const w = d <= limite ? 1 : d >= limite * 2 ? 0 : 1 - (d - limite) / limite;   // 1 = textura, 0 = borda
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(w * med[i + c] + (1 - w) * data[i + c]);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).png().toBuffer();
}
// máscara para o seletor de cores do site: R = corpo (claro, não azul), G = detalhes (azul saturado).
// Junto, a luminância mediana de cada parte na foto final (o site pinta mantendo a sombra relativa a ela).
const MASCARAS = {};
async function mascara(crop, bg, png, largura, base) {
  const { data, info } = await sharp(crop).removeAlpha().blur(0.6).raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height, m = Buffer.alloc(n * 3);
  for (let p = 0; p < n; p++) {
    const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2], l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    // azul = bem mais azul que vermelho, em proporção (pega também o azul escuro das linhas finas, pouco saturado)
    const azul = Math.min(1, Math.max(0, (b - r - 6) / 10)) * Math.min(1, Math.max(0, ((b - r) / Math.max(b, 1) - 0.2) / 0.15));
    const claro = Math.min(1, Math.max(0, (l - (bg + 30)) / 30));
    m[p * 3] = Math.round(claro * (1 - azul) * 255); m[p * 3 + 1] = Math.round(azul * 255);
  }
  const mk = await sharp(m, { raw: { width: info.width, height: info.height, channels: 3 } }).resize({ width: largura }).png().toBuffer();
  await sharp(mk).webp({ lossless: true }).toFile(path.join(OUT, `${base}-mascara.webp`));
  // luminância de referência na foto final, do mesmo tamanho da máscara
  const { data: f } = await sharp(png).resize({ width: largura }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data: mm } = await sharp(mk).raw().toBuffer({ resolveWithObject: true });
  const cuerpo = [], detalle = [];
  for (let p = 0, q = 0; p < f.length; p += 3, q += 3) {
    const l = 0.2126 * f[p] + 0.7152 * f[p + 1] + 0.0722 * f[p + 2];
    if (mm[q] > 230) cuerpo.push(l); else if (mm[q + 1] > 230) detalle.push(l);
  }
  const med = a => (a.sort((x, y) => x - y), Math.round(a[a.length >> 1] || 128));
  MASCARAS[base] = { cuerpo: med(cuerpo), detalle: med(detalle) };
}
// recorte em frações da foto: [x, y, largura] (a altura sai da proporção)
async function corte(foto, [fx, fy, fw], ratio, larguras, base, opts = {}) {
  const file = src(foto); const m = await sharp(file).metadata();
  // opts.origem: proporção do recorte na foto (ex.: 1.25 = 4:5); o resto do quadrado é completado com o fundo
  const w = Math.round(fw * m.width), h = Math.round(w * (opts.origem || ratio));
  const left = Math.max(0, Math.min(m.width - w, Math.round(fx * m.width)));
  const top = Math.max(0, Math.min(m.height - h, Math.round(fy * m.height)));
  let crop = await sharp(file).extract({ left, top, width: w, height: h }).png().toBuffer();
  if (opts.origem && opts.origem !== ratio) {
    const bgv = Math.round(await fundo(file)), lado = Math.max(w, h);
    crop = await sharp(crop).resize(lado, Math.round(lado * ratio), { fit: 'contain', background: { r: bgv, g: bgv, b: bgv } }).png().toBuffer();
  }
  if (opts.suavizar) crop = await suavizar(crop, opts.suavizar === true ? {} : opts.suavizar);
  const png = await (await grade(crop, await fundo(file))).png().toBuffer();
  for (const lw of larguras) await sharp(png).resize({ width: lw }).webp({ quality: 82, smartSubsample: true }).toFile(path.join(OUT, `${base}-${lw}.webp`));
  await mascara(crop, await fundo(file), png, Math.max(...larguras), base);
  console.log(base, `${w}×${h}`);
}


// sem corte: quadrado centrado na peça (pixels bem mais claros que o fundo), com folga de `folga` × o lado maior
async function auto(foto, folga = 1.3) {
  const file = src(foto), m = await sharp(file).metadata(), bg = await fundo(file);
  const { data, info } = await sharp(file).removeAlpha().resize({ width: 384 }).blur(1.5).raw().toBuffer({ resolveWithObject: true });
  const k = m.width / info.width; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 3;
    if (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2] > bg + 45) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  const side = Math.min(m.width, m.height, Math.max(x1 - x0, y1 - y0) * k * folga);
  return [((x0 + x1) / 2 * k - side / 2) / m.width, ((y0 + y1) / 2 * k - side / 2) / m.height, side / m.width];
}
// fotos grandes 4:5 (a do set e uma de cada peça, para a foto grande da seção); sem corte, quadrado automático completado em 4:5
for (const f of CFG.fotos) await corte(f.foto, f.corte || await auto(f.foto, f.folga), 5 / 4, [600, 1200], f.id, f);
for (const t of CFG.miniaturas) await corte(t.foto, t.corte || await auto(t.foto, t.folga), 1, [480], `mini-${t.id}`, t);
fs.writeFileSync(path.join(ROOT, 'website/assets/data/accesorios-mascaras.json'), JSON.stringify({ _nota: 'Gerado por brand/scripts/build-accesorios.mjs: luminância mediana do corpo e dos detalhes em cada foto, para o seletor de cores.', ...MASCARAS }, null, 2) + '\n');
console.log('ok');
