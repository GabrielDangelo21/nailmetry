// Paleta para tips: as fotos são da primeira impressão, com as calhas marcadas D e E (esquerda, em português).
// Desde 13/12/2026 a paleta sai com D e I (derecha, izquierda). Este retoque tira o E das fotos do site e põe no
// lugar um I feito com a haste do próprio D da foto (mesma luz, mesmo relevo), na foto e na máscara do seletor.
// Uso: node brand/scripts/retoca-paleta-di.mjs   (depois de build-accesorios.mjs e build-accesorios-liso.mjs)
// Quando houver foto da paleta nova (com D e I), tirar este passo.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false);   // lê e regrava os mesmos arquivos
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DIR = path.join(ROOT, 'website/assets/img/accesorios');

// [foto base, máscara, larguras de saída, posição aproximada do D e do E em frações da foto]
const FOTOS = [
  ['grande-paleta-tips', 'grande-paleta-tips-mascara', [600, 1200], [0.52, 0.376], [0.525, 0.54]],
  ['grande-paleta-tips-liso', 'grande-paleta-tips-liso-mascara', [600, 1200], [0.52, 0.376], [0.525, 0.54]],
  ['mini-paleta-tips', 'mini-paleta-tips-mascara', [480], [0.527, 0.34], [0.53, 0.546]],
];

async function retoca(base, masc, larguras, hintD, hintE) {
  const W0 = Math.max(...larguras);
  const { data, info } = await sharp(path.join(DIR, `${base}-${W0}.webp`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const { data: mk } = await sharp(path.join(DIR, `${masc}.webp`)).removeAlpha().resize(W, H).raw().toBuffer({ resolveWithObject: true });
  const mk0 = Buffer.from(mk);
  const verde = (x, y) => mk0[(y * W + x) * 3 + 1] > 128;
  const peca = (x, y) => mk0[(y * W + x) * 3] > 128 || verde(x, y);
  // caixa dos pixels verdes numa janela em volta da posição aproximada
  const caixa = ([fx, fy]) => {
    const r = Math.round(0.03 * W), cx = Math.round(fx * W), cy = Math.round(fy * H);
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (verde(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) throw new Error(`${base}: letra não encontrada perto de ${fx}, ${fy}`);
    return { x0, y0, x1, y1 };
  };
  const D = caixa(hintD), E = caixa(hintE), pad = Math.max(3, Math.round(0.006 * W));
  // haste do D: colunas da esquerda com verde em quase toda a altura
  // (as primeiras colunas, na borda antisserrilhada, podem não chegar lá: começa na primeira que chega)
  const hD = D.y1 - D.y0 + 1; let haste = 0, hx = -1;
  for (let x = D.x0; x <= D.x1; x++) { let n = 0; for (let y = D.y0; y <= D.y1; y++) n += verde(x, y); if (n >= 0.75 * hD) { if (hx < 0) hx = x; haste++; } else if (hx >= 0) break; }
  D.x0 = Math.max(D.x0, hx - 1); haste += hx - D.x0;
  if (haste < 2) throw new Error(`${base}: haste do D não encontrada`);

  // 1) apaga o E: cada linha liga a cor da peça à esquerda e à direita (a superfície é lisa na horizontal)
  const ax = E.x0 - pad, bx = E.x1 + pad;
  const media = (xi, xf, y) => { const v = [0, 0, 0]; let k = 0; for (let x = xi; x <= xf; x++) { if (verde(x, y) || !peca(x, y)) continue; const i = (y * W + x) * 3; for (let c = 0; c < 3; c++) v[c] += data[i + c]; k++; } return k ? v.map(t => t / k) : null; };
  for (let y = E.y0 - pad; y <= E.y1 + pad; y++) {
    let e = media(ax - 6, ax - 1, y), d = media(bx + 1, bx + 6, y); if (!e && !d) continue; e ||= d; d ||= e;
    for (let x = ax; x <= bx; x++) {                                  // tudo na caixa (a borda escura do E não é peça nem detalhe na máscara)
      const t = (x - ax) / (bx - ax), i = (y * W + x) * 3;
      for (let c = 0; c < 3; c++) data[i + c] = Math.round(e[c] * (1 - t) + d[c] * t);
      mk[i] = 255; mk[i + 1] = 0; mk[i + 2] = 0;
    }
  }
  // 2) põe o I: a haste do D (com a sombra em volta), centrada no lugar do E
  const ox = Math.round((E.x0 + E.x1) / 2 - (D.x0 + (haste - 1) / 2)), oy = Math.round((E.y0 + E.y1) / 2 - (D.y0 + D.y1) / 2);
  const naHaste = (x, y) => x >= D.x0 && x < D.x0 + haste && verde(x, y);
  const src = Buffer.from(data), srcMk = Buffer.from(mk);
  for (let y = D.y0 - pad; y <= D.y1 + pad; y++) for (let x = D.x0 - pad; x < D.x0 + haste + pad; x++) {
    let w;
    if (naHaste(x, y)) w = 1;
    else if (srcMk[(y * W + x) * 3 + 1] > 128 || x >= D.x0 + haste) w = 0;   // o resto do D (barras e curva) não vem
    else {                                                            // borda: sombra e luz em volta da haste
      let dist = 99;
      for (let yy = y - 3; yy <= y + 3; yy++) for (let xx = x - 3; xx <= x + 3; xx++) if (naHaste(xx, yy)) dist = Math.min(dist, Math.hypot(xx - x, yy - y));
      w = dist > 3 ? 0 : 0.7 * (1 - dist / 4);
    }
    if (!w) continue;
    const s = (y * W + x) * 3, t = ((y + oy) * W + (x + ox)) * 3;
    for (let c = 0; c < 3; c++) data[t + c] = Math.round(w * src[s + c] + (1 - w) * data[t + c]);
    if (naHaste(x, y)) { mk[t] = 0; mk[t + 1] = srcMk[s + 1]; mk[t + 2] = 0; }
  }

  const png = await sharp(data, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
  for (const lw of larguras) await sharp(png).resize({ width: lw }).webp({ quality: 82, smartSubsample: true }).toFile(path.join(DIR, `${base}-${lw}.webp`));
  const mW = (await sharp(path.join(DIR, `${masc}.webp`)).metadata()).width;
  await sharp(mk, { raw: { width: W, height: H, channels: 3 } }).resize({ width: mW }).webp({ lossless: true }).toFile(path.join(DIR, `${masc}.webp`));
  console.log(base, 'D', D, 'E', E, 'haste', haste);
}

for (const f of FOTOS) await retoca(...f);
console.log('ok');
