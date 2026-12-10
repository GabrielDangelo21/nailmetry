// Dedo liso para a prévia do gravado (passo 3 do «Monta tu kit»).
// Uso: node brand/scripts/build-dedo.mjs
// Gera website/assets/img/dedo-liso-600/1000.webp a partir da foto do dedo sem gravado (Photos/Dedo/Dedo.JPEG),
// no mesmo enquadramento da foto de exemplo dedo-grabado-*.webp (recorte da IMG_6135, com o logo da Nailmetry),
// e mede nessa foto de exemplo onde fica o gravado: centro, caixa do logo, raio do dedo nessa altura e tom.
// Resultado em website/assets/data/dedo.json (px da imagem de 1000 de largura).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const FOTOS = 'G:/Nailmetry/Arquivos e fotos/Photos/Dedo';
const OUT = path.join(ROOT, 'website/assets/img');
const EXEMPLO = path.join(OUT, 'dedo-grabado-1000.webp');
const NAVY = [21, 31, 43];
const L = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];

// caixa da peça (pixels claros) em frações da imagem
async function caixa(file) {
  const { data, info } = await sharp(file).rotate().removeAlpha().resize({ width: 400 }).raw().toBuffer({ resolveWithObject: true });
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) if (L(data, (y * info.width + x) * 3) > 110) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0: x0 / info.width, x1: (x1 + 1) / info.width, y0: y0 / info.height, y1: (y1 + 1) / info.height };
}

// fundo quase preto → azul da marca (mesmo tratamento das fotos dos acessórios)
async function grade(buf) {
  const img = sharp(buf).removeAlpha();
  const { data, info } = await img.clone().raw().toBuffer({ resolveWithObject: true });
  const { data: soft } = await img.clone().blur(24).raw().toBuffer({ resolveWithObject: true });
  const ref = []; for (let i = 0; i < info.width * Math.round(info.height * 0.04); i++) ref.push(L(soft, i * 3));
  ref.sort((a, b) => a - b); const bg = ref[ref.length >> 1];
  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 3) {
    const l = L(data, i), sat = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
    const w = (1 - Math.min(1, Math.max(0, (l - (bg + 14)) / 40))) * (1 - Math.min(1, Math.max(0, (sat - 22) / 16)));
    const f = Math.min(1.04, Math.max(0.85, L(soft, i) / bg));
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(w * NAVY[c] * f + (1 - w) * data[i + c]);
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } });
}

// 1) enquadramento: o dedo liso ocupa a mesma fração da imagem que o dedo da foto de exemplo
const ex = await caixa(EXEMPLO), li = await caixa(path.join(FOTOS, 'Dedo.JPEG'));
const meta = await sharp(path.join(FOTOS, 'Dedo.JPEG')).metadata();
const cw = (li.x1 - li.x0) / (ex.x1 - ex.x0);                 // largura do recorte, em fração da foto
const left = Math.round((li.x0 - ex.x0 * cw) * meta.width), wpx = Math.round(cw * meta.width), hpx = Math.round(wpx * 1.25);
const top = Math.round(li.y0 * meta.height - ex.y0 * hpx);
const crop = await sharp(path.join(FOTOS, 'Dedo.JPEG')).rotate()
  .extract({ left: Math.max(0, left), top: Math.max(0, top), width: Math.min(wpx, meta.width - Math.max(0, left)), height: Math.min(hpx, meta.height - Math.max(0, top)) })
  .resize(1000, 1250, { fit: 'cover' }).png().toBuffer();
const png = await (await grade(crop)).png().toBuffer();
for (const w of [600, 1000]) await sharp(png).resize({ width: w }).webp({ quality: 82, smartSubsample: true }).toFile(path.join(OUT, `dedo-liso-${w}.webp`));

// 2) onde fica o gravado: na foto de exemplo, os traços do logo são bem mais escuros que a pele em volta,
//    abaixo da dobra da unha (entre 66% e 84% da altura da foto; mais acima, a dobra também é escura)
const { data, info } = await sharp(EXEMPLO).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { data: soft } = await sharp(EXEMPLO).removeAlpha().blur(8).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const py0 = ex.y0 * H, py1 = ex.y1 * H, alt = py1 - py0;
let lx0 = W, lx1 = 0, ly0 = H, ly1 = 0, tom = 0, nt = 0;
for (let y = Math.round(H * 0.66); y < H * 0.84; y++) for (let x = Math.round(W * 0.3); x < W * 0.7; x++) {
  const i = (y * W + x) * 3, l = L(data, i), s = L(soft, i);
  if (s > 70 && l < s * 0.85) { lx0 = Math.min(lx0, x); lx1 = Math.max(lx1, x); ly0 = Math.min(ly0, y); ly1 = Math.max(ly1, y); tom += l / s; nt++; }
}
const cy = (ly0 + ly1) / 2, cx = (lx0 + lx1) / 2;
// raio do dedo na altura do gravado: metade da largura da peça nessa linha
const { data: li2, info: inf2 } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const linha = Math.round(cy); let a = 0, b = inf2.width - 1;
while (a < b && L(li2, (linha * inf2.width + a) * 3) < 60) a++;
while (b > a && L(li2, (linha * inf2.width + b) * 3) < 60) b--;
const geo = {
  _nota: 'Gerado por brand/scripts/build-dedo.mjs. Px da imagem de 1000 de largura. cx/cy = centro do logo da Nailmetry na foto de exemplo; caja = tamanho dele; dedo_cx/raio = eixo e meia largura do dedo liso nessa altura; tono = brilho do gravado ÷ pele.',
  ancho: 1000, alto: 1250,
  cx: Math.round(cx), cy: Math.round(cy),
  caja: { ancho: lx1 - lx0, alto: ly1 - ly0 },
  dedo_cx: Math.round((a + b) / 2), raio: Math.round((b - a) / 2),
  tono: +(nt ? tom / nt : 0.6).toFixed(3),
};
fs.writeFileSync(path.join(ROOT, 'website/assets/data/dedo.json'), JSON.stringify(geo, null, 2) + '\n');
console.log(geo);
