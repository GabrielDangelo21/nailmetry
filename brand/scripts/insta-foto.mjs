// Foto bruta (HEIC ou JPEG do celular) → foto 4:5 pronta para os posts do Instagram.
// Uso: node brand/scripts/insta-foto.mjs <foto> <nome> [--azul] [--folga 0.18] [--y 0.5]
//   --azul   leva o fundo escuro para o azul da marca, como nas fotos do site (só para fundo escuro e liso)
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

export async function instaFoto(src, nome, { azul = false, folga = 0.18, y = 0.5, inteira = false } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nailmetry-insta-'));
  try {
    let file = src;
    if (/\.heic$/i.test(src)) { file = path.join(tmp, 'heic.jpg'); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-frames:v', '1', '-q:v', '1', file]); }
    const upright = path.join(tmp, 'upright.jpg');
    await sharp(file).rotate().jpeg({ quality: 97 }).toFile(upright);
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
  if (!src || !nome) { console.error('Uso: node brand/scripts/insta-foto.mjs <foto> <nome> [--azul] [--folga 0.18] [--y 0.5] [--inteira]'); process.exit(1); }
  const opt = (k, d) => { const i = rest.indexOf(k); return i < 0 ? d : Number(rest[i + 1]); };
  const out = await instaFoto(src, nome, { azul: rest.includes('--azul'), inteira: rest.includes('--inteira'), folga: opt('--folga', 0.18), y: opt('--y', 0.5) });
  console.log('foto', path.relative(process.cwd(), out));
}
