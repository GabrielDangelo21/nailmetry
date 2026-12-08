// Foto bruta (HEIC ou JPEG do celular) → foto 4:5 pronta para os posts do Instagram.
// Uso: node brand/scripts/insta-foto.mjs <foto> <nome> [--azul|--plano] [--folga 0.18] [--y 0.5]
//   --azul   leva o fundo escuro para o azul da marca, como nas fotos do site (só para fundo escuro e liso)
//   --plano  troca o fundo pelo azul liso da marca e põe margem azul em volta (peça clara sobre fundo escuro;
//            o tom fica igual ao do post, sem retângulo de outra cor)
//   --folga  espaço em volta da peça, em fração do lado maior da peça (padrão 0,18)
//   --y      posição vertical da peça no quadro, de 0 (alto) a 1 (baixo); padrão 0,5
//   sem peça clara sobre fundo escuro (ex.: foto de ambiente), use --inteira: só corta o centro em 4:5
// Sai em brand/social/fotos/<nome>.jpg (1200 × 1500).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { grade, box } from './build-photos.mjs';

const W = 1200, H = 1500;
const OUT = fileURLToPath(new URL('../social/fotos/', import.meta.url));

// --plano: troca o fundo inteiro pelo azul liso da marca (#151F2B), para a foto não formar um retângulo
// de outro tom dentro do post. Fundo = pixels escuros e sem cor, ligados à borda da foto (as sombras de dentro
// da peça ficam); o tom de referência vem das laterais de cada linha, por causa do degradê do fundo.
// A foto ganha uma margem azul em volta, para o enquadramento não cortar peça que encosta na borda.
const NAVY = [21, 31, 43];
async function fundoPlano(src, out, margem = 0.35) {
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, n = w * h;
  const { data: s } = await sharp(src).removeAlpha().blur(2).raw().toBuffer({ resolveWithObject: true });
  const L = i => 0.2126 * s[i] + 0.7152 * s[i + 1] + 0.0722 * s[i + 2];
  const sat = i => Math.max(s[i], s[i + 1], s[i + 2]) - Math.min(s[i], s[i + 1], s[i + 2]);
  const lado = Math.round(w * 0.05), ref = new Float32Array(h);
  for (let y = 0; y < h; y++) {
    const v = []; for (let x = 0; x < lado; x++) { v.push(L((y * w + x) * 3)); v.push(L((y * w + w - 1 - x) * 3)); }
    v.sort((a, b) => a - b); ref[y] = v[v.length >> 2];
  }
  const cand = p => { const i = p * 3, y = (p / w) | 0; return L(i) < ref[y] + 28 && sat(i) < 16; };
  const bg = new Uint8Array(n), fila = new Int32Array(n); let a = 0, b = 0;
  const pus = p => { if (!bg[p] && cand(p)) { bg[p] = 1; fila[b++] = p; } };
  for (let x = 0; x < w; x++) { pus(x); pus((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { pus(y * w); pus(y * w + w - 1); }
  while (a < b) { const p = fila[a++], x = p % w; if (x > 0) pus(p - 1); if (x < w - 1) pus(p + 1); if (p >= w) pus(p - w); if (p < n - w) pus(p + w); }
  const m = Buffer.alloc(n); for (let p = 0; p < n; p++) m[p] = bg[p] ? 255 : 0;
  const mb = await sharp(m, { raw: { width: w, height: h, channels: 1 } }).blur(1.6).extractChannel(0).raw().toBuffer();
  const o = Buffer.alloc(n * 3);
  for (let p = 0; p < n; p++) { const k = mb[p] / 255; for (let c = 0; c < 3; c++) o[p * 3 + c] = Math.round(k * NAVY[c] + (1 - k) * data[p * 3 + c]); }
  const mx = Math.round(w * margem), my = Math.round(h * margem);
  await sharp(o, { raw: { width: w, height: h, channels: 3 } })
    .extend({ top: my, bottom: my, left: mx, right: mx, background: { r: NAVY[0], g: NAVY[1], b: NAVY[2] } })
    .png().toFile(out);
}

export async function instaFoto(src, nome, { azul = false, plano = false, folga = 0.18, y = 0.5, inteira = false } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nailmetry-insta-'));
  try {
    let file = src;
    if (/\.heic$/i.test(src)) { file = path.join(tmp, 'heic.jpg'); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-frames:v', '1', '-q:v', '1', file]); }
    let upright = path.join(tmp, 'upright.jpg');
    await sharp(file).rotate().jpeg({ quality: 97 }).toFile(upright);
    if (plano) { const p = path.join(tmp, 'plano.png'); await fundoPlano(upright, p); upright = p; }
    const { width: iw, height: ih } = await sharp(upright).metadata();

    let crop;
    if (inteira) {
      const cw = Math.min(iw, Math.round(ih * W / H)), ch = Math.round(cw * H / W);
      crop = { left: Math.round((iw - cw) / 2), top: Math.round((ih - ch) / 2), width: cw, height: ch };
    } else {
      // quadro 4:5 em volta da peça, com folga; se não couber na foto, encosta na borda
      const b = await box(upright);
      const pw = b.x1 - b.x0, ph = b.y1 - b.y0, pad = Math.max(pw, ph) * folga;
      let ch = Math.max(ph + 2 * pad, (pw + 2 * pad) * H / W); ch = Math.min(ch, ih, iw * H / W);
      const cw = ch * W / H;
      const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
      const left = Math.min(Math.max(0, cx - cw / 2), iw - cw);
      const top = Math.min(Math.max(0, cy - ch * y), ih - ch);
      crop = { left: Math.round(left), top: Math.round(top), width: Math.round(cw), height: Math.round(ch) };
    }
    let img = await sharp(upright).extract(crop).resize(W, H).toBuffer();
    if (azul) img = await (await grade(img)).jpeg().toBuffer();
    fs.mkdirSync(OUT, { recursive: true });
    const out = path.join(OUT, `${nome}.jpg`);
    await sharp(img).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
    return out;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [src, nome, ...rest] = process.argv.slice(2);
  if (!src || !nome) { console.error('Uso: node brand/scripts/insta-foto.mjs <foto> <nome> [--azul|--plano] [--folga 0.18] [--y 0.5] [--inteira]'); process.exit(1); }
  const opt = (k, d) => { const i = rest.indexOf(k); return i < 0 ? d : Number(rest[i + 1]); };
  const out = await instaFoto(src, nome, { azul: rest.includes('--azul'), plano: rest.includes('--plano'), inteira: rest.includes('--inteira'), folga: opt('--folga', 0.18), y: opt('--y', 0.5) });
  console.log('foto', path.relative(process.cwd(), out));
}
