// Fotos «lisas» dos acessórios, para a prévia do nome ou logo da cliente (seção Accesorios).
// Uso: node brand/scripts/build-accesorios-liso.mjs   (depois de build-accesorios.mjs; lê as fotos e máscaras dele)
//
// set: o logo da Nailmetry na ponta da bandeja é impresso na cor dos detalhes (azul): sai da foto (preenchido com
//   a cor da bandeja em volta) e sai da máscara (vira corpo). O site desenha o nome ou logo da cliente na máscara,
//   como detalhe, e ele ganha a cor de detalhe escolhida.
// grande-portapinceles / grande-portaalgodon: o logo fica na gola, em relevo na mesma cor da gola: sai da foto
//   (preenchido com a gola em volta). O site desenha o nome ou logo da cliente como relevo (sombra), enrolado na gola.
// Saída: <id>-liso-600/1200.webp, <id>-liso-mascara.webp e website/assets/data/accesorios-grabado.json
//   (px da imagem de 1200: centro e caixa do logo, eixo e raio da peça nessa altura, tipo e tom).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DIR = path.join(ROOT, 'website/assets/img/accesorios');
const L = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
const raw = async (file, w) => sharp(file).removeAlpha().resize({ width: w }).raw().toBuffer({ resolveWithObject: true });

// preenche os pixels marcados (alvo) com a média ponderada dos vizinhos válidos (convolução normalizada, raio grande)
async function preencher(data, W, H, alvo, valido) {
  const n = W * H, soma = new Float32Array(n * 3), peso = new Float32Array(n);
  for (let j = 0; j < n; j++) if (valido[j]) { peso[j] = 1; for (let c = 0; c < 3; c++) soma[j * 3 + c] = data[j * 3 + c]; }
  // desfoque de caixa separável (feito à mão: o sharp não desfoca bem valores decimais), 3 passadas ≈ gaussiano
  const R = 14;
  const blur = async arr => {
    let a = Float32Array.from(arr), b = new Float32Array(n);
    for (let k = 0; k < 3; k++) {
      for (let y = 0; y < H; y++) { let acc = 0; const o = y * W; for (let x = -R; x <= R; x++) acc += a[o + Math.min(W - 1, Math.max(0, x))];
        for (let x = 0; x < W; x++) { b[o + x] = acc / (2 * R + 1); acc += a[o + Math.min(W - 1, x + R + 1)] - a[o + Math.max(0, x - R)]; } }
      for (let x = 0; x < W; x++) { let acc = 0; for (let y = -R; y <= R; y++) acc += b[Math.min(H - 1, Math.max(0, y)) * W + x];
        for (let y = 0; y < H; y++) { a[y * W + x] = acc / (2 * R + 1); acc += b[Math.min(H - 1, y + R + 1) * W + x] - b[Math.max(0, y - R) * W + x]; } }
    }
    return a;
  };
  // sharp não borra float em mais de 1 canal com segurança: borra canal a canal
  const sp = await blur(peso);
  for (let c = 0; c < 3; c++) {
    const can = new Float32Array(n); for (let j = 0; j < n; j++) can[j] = soma[j * 3 + c];
    const sc = await blur(can);
    for (let j = 0; j < n; j++) if (alvo[j] && sp[j] > 1e-3) data[j * 3 + c] = Math.round(sc[j] / sp[j]);
  }
}
// dilata uma máscara binária r px
function dilatar(m, W, H, r) {
  const out = new Uint8Array(m.length);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x])
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H) out[yy * W + xx] = 1; }
  return out;
}

const GEO = { _nota: 'Gerado por brand/scripts/build-accesorios-liso.mjs. Px da imagem de 1200 de largura. tipo color = logo impresso na cor dos detalhes (o site desenha na máscara); relieve = em relevo na cor da gola (o site escurece). cx/cy/ancho/alto = caixa do logo da Nailmetry; eje/raio = eixo e meia largura da peça (gola) nessa altura.' };

async function processa(id, tipo, zona, caixa, modo = 'liga') {
  const { data, info } = await raw(path.join(DIR, `${id}-1200.webp`), 1200);
  const W = info.width, H = info.height, n = W * H;
  const { data: mk } = await raw(path.join(DIR, `${id}-mascara.webp`), 1200);    // R = corpo, G = detalhe
  const det = j => mk[j * 3 + 1] > 128, cor = j => mk[j * 3] > 128;
  const logo = new Uint8Array(n);
  const [zx0, zy0, zx1, zy1] = zona.map((v, k) => Math.round(v * (k % 2 ? H : W)));
  if (tipo === 'color') {
    // logo = pixels de detalhe dentro da zona da ponta da bandeja (o contorno azul da bandeja fica de fora da zona)
    for (let y = zy0; y < zy1; y++) for (let x = zx0; x < zx1; x++) if (det(y * W + x)) logo[y * W + x] = 1;
  } else {
    // relevo: o logo em relevo é sutil demais para detectar sem pegar a textura da gola; usa a caixa medida na foto
    const [cx0, cy0, cx1, cy1] = caixa;
    for (let y = cy0; y <= cy1; y++) for (let x = cx0; x <= cx1; x++) if (det(y * W + x)) logo[y * W + x] = 1;
  }
  let x0 = W, x1 = -1, y0 = H, y1 = -1, cnt = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (logo[y * W + x]) { cnt++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (!cnt) throw new Error(`${id}: logo não encontrado na zona`);
  const tirar = dilatar(logo, W, H, tipo === 'color' ? 6 : 2);
  // vizinhos válidos: mesma parte (corpo para o set, gola para o relevo), fora do logo
  const valido = new Uint8Array(n); for (let j = 0; j < n; j++) valido[j] = !tirar[j] && (tipo === 'color' ? cor(j) : det(j)) ? 1 : 0;
  // só preenche dentro da caixa do logo (com folga), nunca no fundo
  // set: tudo o que foi dilatado em volta do logo (a borda do relevo não é nem corpo nem detalhe na máscara)
  const alvo = new Uint8Array(n); for (let y = y0 - 8; y <= y1 + 8; y++) for (let x = x0 - 8; x <= x1 + 8; x++) { const j = y * W + x; if (tirar[j] && !(det(j) && !logo[j])) alvo[j] = 1; }   // a linha azul do contorno (detalhe fora do logo) fica
  // tom do relevo: brilho dos traços ÷ gola em volta (antes de apagar)
  let tom = 0, nt = 0;
  // (no relevo o tom fica fixo: escurecer 25% dá a sombra do relevo da foto)
  if (tipo === 'relieve') { tom = 0.75; nt = 1; }
  if (tipo === 'color' && modo === 'linha') {
    // faixa lisa na horizontal (frente do suporte do torno): cada linha é refeita ligando a cor à esquerda e à
    // direita do logo; assim a sombra da borda de cima, que corta o logo, continua no lugar
    const F = 14, xa = x0 - 10, xb = x1 + 10;
    const med = (xi, xf, y) => { const v = [0, 0, 0]; let k = 0; for (let x = xi; x <= xf; x++) { const j = y * W + x; if (!valido[j]) continue; for (let c = 0; c < 3; c++) v[c] += data[j * 3 + c]; k++; } return k ? v.map(t => t / k) : null; };
    for (let y = y0 - 8; y <= y1 + 8; y++) {
      let esq = med(xa - F, xa - 1, y), dir = med(xb + 1, xb + F, y);
      if (!esq && !dir) continue; esq ||= dir; dir ||= esq;
      for (let x = xa; x <= xb; x++) {
        const j = y * W + x; if (!alvo[j]) continue;
        const t = (x - xa) / (xb - xa);
        for (let c = 0; c < 3; c++) data[j * 3 + c] = Math.round(esq[c] * (1 - t) + dir[c] * t);
      }
    }
  } else if (tipo === 'color') await preencher(data, W, H, alvo, valido);
  else {
    // gola: cada coluna da caixa é refeita ligando a cor logo acima e logo abaixo do logo (a gola é lisa na vertical);
    // nas laterais, mistura de 10 px com a foto
    const [cx0, cy0, cx1, cy1] = caixa, F = 10;
    // média só de pixels de gola (detalhe): na borda curva de baixo, o corpo bege não entra; sem gola, null
    const med = (x, ya, yb) => { const v = [0, 0, 0]; let k = 0; for (let y = ya; y <= yb; y++) { if (!det(y * W + x)) continue; const i = (y * W + x) * 3; for (let c = 0; c < 3; c++) v[c] += data[i + c]; k++; } return k ? v.map(t => t / k) : null; };
    const orig = Buffer.from(data);
    for (let x = cx0 - F; x <= cx1 + F; x++) {
      let cima = med(x, cy0 - 5, cy0 - 2), baixo = med(x, cy1 + 2, cy1 + 5);
      if (modo === 'mediana') {   // a borda de cima encosta no lado de dentro da gola (escuro): mediana da coluna na caixa
        const v = []; for (let y = cy0; y <= cy1; y++) if (det(y * W + x)) v.push(y);
        if (v.length) { v.sort((a, b) => L(data, (a * W + x) * 3) - L(data, (b * W + x) * 3)); const ym = v[v.length >> 1], i = (ym * W + x) * 3; cima = baixo = [data[i], data[i + 1], data[i + 2]]; }
      }
      if (!cima && !baixo) continue; cima ||= baixo; baixo ||= cima;
      const w = x < cx0 ? (x - (cx0 - F)) / F : x > cx1 ? ((cx1 + F) - x) / F : 1;
      for (let y = cy0 - 1; y <= cy1 + 1; y++) {
        const t = (y - cy0 + 1) / (cy1 - cy0 + 2), i = (y * W + x) * 3;
        if (!det(y * W + x)) continue;                                  // só a gola muda
        for (let c = 0; c < 3; c++) data[i + c] = Math.round(w * (cima[c] * (1 - t) + baixo[c] * t) + (1 - w) * orig[i + c]);
      }
    }
  }
  const png = await sharp(data, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
  for (const w of [600, 1200]) await sharp(png).resize({ width: w }).webp({ quality: 82, smartSubsample: true }).toFile(path.join(DIR, `${id}-liso-${w}.webp`));
  // máscara lisa: no set, o logo vira corpo
  const mm = Buffer.from(mk);
  if (tipo === 'color') for (let j = 0; j < n; j++) if (alvo[j]) { mm[j * 3] = 255; mm[j * 3 + 1] = 0; }
  await sharp(mm, { raw: { width: W, height: H, channels: 3 } }).webp({ lossless: true }).toFile(path.join(DIR, `${id}-liso-mascara.webp`));
  // eixo e raio da peça na altura do logo: extensão da gola (relevo) ou da bandeja (set) nessa linha
  const cy = Math.round((y0 + y1) / 2); let a = 0, b = W - 1;
  const parte = j => tipo === 'color' ? (cor(j) || det(j)) : det(j);
  while (a < b && !parte(cy * W + a)) a++; while (b > a && !parte(cy * W + b)) b--;
  GEO[id] = { tipo, cx: Math.round((x0 + x1) / 2), cy, ancho: x1 - x0, alto: y1 - y0, eje: Math.round((a + b) / 2), raio: Math.round((b - a) / 2), tono: +(nt ? tom / nt : 0.8).toFixed(3) };
  console.log(id, GEO[id]);
}

// zonas de busca do logo [x0, y0, x1, y1] em frações da foto (conferidas nas fotos de 1200 × 1500)
await processa('set', 'color', [0.31, 0.71, 0.75, 0.785]);
await processa('grande-portapinceles', 'relieve', [0, 0, 1, 1], [480, 518, 745, 572]);
await processa('grande-portaalgodon', 'relieve', [0, 0, 1, 1], [705, 458, 1025, 528], 'mediana');
// soporte para torno e paleta para tips (13/12): logo impresso na cor dos detalhes, como no set
// (na paleta, a zona para antes do «E» e depois do apoio do pincel: as letras D e E ficam)
await processa('grande-soporte-torno', 'color', [0.2, 0.74, 0.8, 0.82], null, 'linha');
await processa('grande-paleta-tips', 'color', [0.18, 0.535, 0.505, 0.6]);
fs.writeFileSync(path.join(ROOT, 'website/assets/data/accesorios-grabado.json'), JSON.stringify(GEO, null, 2) + '\n');
console.log('ok');
