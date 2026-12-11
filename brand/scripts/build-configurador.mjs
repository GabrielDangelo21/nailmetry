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
// LISAS=1: só as fresas, a partir das fotos de haste lisa (foto_lisa em fotos.json, as do kit sem logo do DM Atelier),
// gravadas em brand/photos/_fresas-lisas/ para o build-fresas-lisas.mjs; nada do site é sobrescrito
const LISAS = !!process.env.LISAS;
const OUT = path.join(ROOT, LISAS ? 'brand/photos/_fresas-lisas' : 'website/assets/img/kit');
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

// Bases de 6 a 9 furos a partir da foto da base de 6:
// 1) endireita a foto (o topo da peça vira horizontal) e corta o reflexo na mesa;
// 2) iguala a luz ao longo do comprimento (cada coluna dividida pela tendência suave do brilho);
// 3) monta: ponta esquerda + N trechos de um furo SEM logo + ponta direita, e cola o logo da foto no centro
//    (só os traços do logo, por máscara), como na peça real, que tem o logo centrado.
async function construirBases(c, B) {
  const lum = (d, i) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  // --- 1. inclinação: regressão do topo da silhueta no meio da peça
  const { x0, x1 } = c.box;
  const topo = [];
  for (let x = Math.round(x0 + (x1 - x0) * 0.15); x < x0 + (x1 - x0) * 0.85; x += 4) {
    let y = 0; while (y < c.h && c.rgba[(y * c.w + x) * 4 + 3] < 128) y++;
    if (y < c.h) topo.push([x, y]);
  }
  const mx = topo.reduce((s, p) => s + p[0], 0) / topo.length, my = topo.reduce((s, p) => s + p[1], 0) / topo.length;
  const m = topo.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / topo.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  const ang = -Math.atan(m) * 180 / Math.PI;                       // graus, sentido horário no sharp
  const rot = await sharp(c.rgba, { raw: { width: c.w, height: c.h, channels: 4 } })
    .rotate(ang, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).raw().toBuffer({ resolveWithObject: true });
  const W = rot.info.width, H = rot.info.height, px = rot.data;
  const th = ang * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
  const gira = ([x, y]) => { const dx = x - c.w / 2, dy = y - c.h / 2; return [dx * cs - dy * sn + W / 2, dx * sn + dy * cs + H / 2]; };
  const furos = B.furos_x.map(x => gira([x, B.furo_y]));
  console.log(`base: inclinação ${ang.toFixed(2)}°`);

  // --- caixa endireitada; corta o reflexo abaixo do fundo da peça
  let bx0 = W, bx1 = 0, by0 = H;
  const fundo = [];
  for (let x = 0; x < W; x++) {
    let a = -1, b = -1;
    for (let y = 0; y < H; y++) if (px[(y * W + x) * 4 + 3] > 128) { if (a < 0) a = y; b = y; }
    if (a < 0) continue;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (a < by0) by0 = a;
    if (x > furos[1][0] && x < furos[4][0]) fundo.push(b);
  }
  fundo.sort((a, b) => a - b);
  const by1 = fundo[fundo.length >> 1] - 1;                           // fundo real da peça (mediana no meio), sem a linha do reflexo
  for (let y = by1 + 1; y < H; y++) for (let x = 0; x < W; x++) px[(y * W + x) * 4 + 3] = 0;
  // pontas: só onde a peça é inteira (descarta colunas com pouca altura, como restos do reflexo)
  const altCol = x => { let n = 0; for (let y = by0; y <= by1; y++) if (px[(y * W + x) * 4 + 3] > 128) n++; return n; };
  const hMax = altCol(Math.round((furos[2][0] + furos[3][0]) / 2));
  while (altCol(bx0) < hMax * 0.5) bx0++;
  while (altCol(bx1) < hMax * 0.5) bx1--;
  bx0 -= 2; bx1 += 2;

  // --- 2. luz uniforme no comprimento: mediana do brilho da face da frente por coluna, suavizada
  const f0 = Math.round(furos[0][1] + (by1 - furos[0][1]) * 0.35), f1 = by1 - 8;   // faixa da face da frente
  const med = new Float64Array(W);
  for (let x = bx0; x <= bx1; x++) {
    const v = []; for (let y = f0; y <= f1; y++) { const i = (y * W + x) * 4; if (px[i + 3] > 200) v.push(lum(px, i)); }
    v.sort((a, b) => a - b); med[x] = v.length ? v[v.length >> 1] : 0;
  }
  const R = 120, suave = new Float64Array(W);
  for (let x = bx0; x <= bx1; x++) { let s = 0, n = 0; for (let k = Math.max(bx0 + 30, x - R); k <= Math.min(bx1 - 30, x + R); k++) if (med[k]) { s += med[k]; n++; } suave[x] = n ? s / n : 1; }
  const alvo = [...suave.slice(bx0, bx1 + 1)].sort((a, b) => a - b)[Math.round((bx1 - bx0) * 0.5)];
  for (let x = bx0; x <= bx1; x++) {
    const g = alvo / Math.max(1, suave[Math.min(Math.max(x, bx0 + 30), bx1 - 30)]);
    for (let y = 0; y < H; y++) { const i = (y * W + x) * 4; for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, Math.round(px[i + k] * g)); }
  }

  // --- 3. trechos: passo médio entre furos; trecho limpo = em volta do 6º furo (sem logo)
  const p = (furos[5][0] - furos[0][0]) / 5;
  const ini = Math.round(furos[0][0] - p / 2), lim0 = Math.round(furos[5][0] - p / 2), lim1 = lim0 + Math.round(p), fim = Math.round(furos[5][0] + p / 2);
  const altura = by1 - by0 + 1;
  // referência sem logo: para cada linha, o brilho médio do trecho limpo
  const ref = new Float64Array(H);
  for (let y = by0; y <= by1; y++) { let s = 0, n = 0; for (let x = lim0 + 20; x < lim1 - 20; x++) { const i = (y * W + x) * 4; if (px[i + 3] > 200) { s += lum(px, i); n++; } } ref[y] = n ? s / n : 0; }
  // máscara do logo: pixels da face da frente bem mais escuros que a referência, entre o 1º e o 6º trecho
  const mk = new Float32Array(W * H); let lx0 = W, lx1 = 0, ly0 = H, ly1 = 0;
  for (let y = f0 - 4; y <= f1; y++) for (let x = ini + Math.round(p / 2); x < lim0; x++) {
    const i = (y * W + x) * 4; if (px[i + 3] < 200) continue;
    const d = ref[y] - lum(px, i), t = Math.max(0, Math.min(1, (d - 10) / 22));
    if (t > 0) { mk[y * W + x] = t * t * (3 - 2 * t); if (t > 0.5) { lx0 = Math.min(lx0, x); lx1 = Math.max(lx1, x); ly0 = Math.min(ly0, y); ly1 = Math.max(ly1, y); } }
  }
  const mkb = await sharp(Buffer.from(mk.map(v => Math.round(v * 255))), { raw: { width: W, height: H, channels: 1 } }).blur(0.8).extractChannel(0).raw().toBuffer();
  const logoCx = (lx0 + lx1) / 2;
  console.log(`base: logo de ${lx0} a ${lx1} px (centro ${(logoCx - bx0).toFixed(0)} de ${bx1 - bx0} na foto)`);

  // tom do gravado: brilho dos traços do logo ÷ brilho da face sem logo (o nome da cliente é desenhado com o mesmo tom)
  let tom = 0, nt = 0;
  for (let y = ly0; y <= ly1; y++) for (let x = lx0; x <= lx1; x++) if (mk[y * W + x] > 0.8 && ref[y]) { tom += lum(px, (y * W + x) * 4) / ref[y]; nt++; }
  const out = { alto: altura, furo_y: furos[0][1] - by0,
    grabado: { cy: (ly0 + ly1) / 2 - by0, alto: ly1 - ly0, ancho: lx1 - lx0, cara_y0: f0 - by0, cara_y1: f1 - by0, tono: nt ? tom / nt : 0.6 } };
  // face da frente vista: do degrau logo abaixo dos furos (maior subida de brilho) até o fundo da peça.
  // O nome ou o logo da cliente fica centrado nela (o logo da Nailmetry da foto fica um pouco abaixo do meio)
  {
    const perfil = []; for (let y = by0; y <= by1; y++) {
      const v = []; for (let j = 0; j < 5; j++) { const x = Math.round((furos[j][0] + furos[j + 1][0]) / 2); const i = (y * W + x) * 4; if (px[i + 3] > 200) v.push(lum(px, i)); }
      v.sort((a, b) => a - b); perfil.push(v.length ? v[v.length >> 1] : 0);
    }
    let topo = 0, melhor = -1;
    for (let y = Math.round(furos[0][1] - by0) + 4; y < perfil.length * 0.5; y++) { const d = (perfil[y + 2] || 0) - (perfil[y - 2] || 0); if (d > melhor) { melhor = d; topo = y; } }
    let fim = perfil.length - 1; while (fim > topo && perfil[fim] < 60) fim--;      // última linha visível da peça
    out.grabado.cara_cy = (topo + fim) / 2; out.grabado.cara_alto = fim - topo;
  }
  for (const n of [6, 7, 8, 9]) {
    const capL = ini - bx0, capR = bx1 + 1 - fim, ancho = capL + n * (lim1 - lim0) + capR;
    // cada pedaço entra com O px a mais de cada lado e as junções são mescladas num degradê (sem emenda seca)
    const O = 40, soma = new Float64Array(ancho * altura * 4), peso = new Float64Array(ancho * altura);
    const cola = (sx0, sx1, dx, abreE, abreD) => {
      const a0 = abreE ? sx0 - O / 2 : sx0, a1 = abreD ? sx1 + O / 2 : sx1;
      for (let sx = a0; sx < a1; sx++) {
        const x = dx + (sx - sx0); if (x < 0 || x >= ancho) continue;
        let w = 1;
        if (abreE && sx < sx0 + O / 2) w = Math.min(w, (sx - a0 + 0.5) / O);
        if (abreD && sx >= sx1 - O / 2) w = Math.min(w, (a1 - sx - 0.5) / O);
        for (let y = 0; y < altura; y++) {
          const si = ((y + by0) * W + sx) * 4, di = y * ancho + x;
          for (let k = 0; k < 4; k++) soma[di * 4 + k] += px[si + k] * w;
          peso[di] += w;
        }
      }
    };
    const T = lim1 - lim0;
    cola(bx0, ini, 0, false, true);
    for (let j = 0; j < n; j++) cola(lim0, lim1, capL + j * T, true, true);
    cola(fim, bx1 + 1, capL + n * T, true, false);
    const rgba = Buffer.alloc(ancho * altura * 4);
    for (let i = 0; i < ancho * altura; i++) for (let k = 0; k < 4; k++) rgba[i * 4 + k] = peso[i] ? Math.round(soma[i * 4 + k] / peso[i]) : 0;
    // reflexo na mesa abaixo da borda: de baixo para cima, apaga o que for escuro até achar a peça (prata clara)
    for (let x = 0; x < ancho; x++) for (let y = altura - 1; y > altura * 0.6; y--) {
      const i = (y * ancho + x) * 4; if (!rgba[i + 3]) continue;
      if (0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2] < 95) rgba[i + 3] = 0; else break;
    }
    // restos de sombra no canto de baixo: só vale o que está dentro da altura da peça nas pontas
    for (let x = 0; x < ancho; x++) { let a = 0; for (let y = 0; y < altura; y++) if (rgba[(y * ancho + x) * 4 + 3] > 128) a++; if (a < altura * 0.5) for (let y = 0; y < altura; y++) rgba[(y * ancho + x) * 4 + 3] = 0; }
    const lisa = Buffer.from(rgba);    // a mesma base sem logo: o site escreve por cima o nome ou o logo da cliente
    // logo no centro da base nova, só os traços (por máscara)
    const dx0 = Math.round(ancho / 2 - (logoCx - lx0));
    for (let y = ly0 - 6; y <= ly1 + 6; y++) for (let x = lx0 - 6; x <= lx1 + 6; x++) {
      const a = mkb[y * W + x] / 255; if (!a) continue;
      const di = ((y - by0) * ancho + (dx0 + x - lx0)) * 4, si = (y * W + x) * 4;
      for (let k = 0; k < 3; k++) rgba[di + k] = Math.round(rgba[di + k] * (1 - a) + px[si + k] * a);
    }
    out[n] = { ancho, rgba, lisa, furos_x: Array.from({ length: n }, (_, j) => capL + (j + 0.5) * (lim1 - lim0)) };
  }
  return out;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(DATA, { recursive: true });
  const B = CFG.base;
  const base = await cutout(decode(B.foto), 45);
  console.log('caixa da base', base.box);
  const bases = await construirBases(base, B);
  const k = BASE_W / bases[6].ancho;                   // escala do site: a base de 6 com BASE_W px
  const r = v => Math.round(v * k * 10) / 10;
  const geo = {
    escala_px_mm: +(PX_MM * k).toFixed(3),
    base: { alto: r(bases.alto), furo_y: r(bases.furo_y), variantes: {},
      // onde fica o gravado (logo da Nailmetry, nome ou logo da cliente), em px do site, medido na foto
      grabado: { cy: r(bases.grabado.cy), alto: r(bases.grabado.alto), ancho: r(bases.grabado.ancho), cara_y0: r(bases.grabado.cara_y0), cara_y1: r(bases.grabado.cara_y1), cara_cy: r(bases.grabado.cara_cy), cara_alto: r(bases.grabado.cara_alto), tono: +bases.grabado.tono.toFixed(3) } },
    fresas: {},
  };
  for (const n of [6, 7, 8, 9]) {
    const v = bases[n];
    if (!LISAS) await sharp(v.rgba, { raw: { width: v.ancho, height: bases.alto, channels: 4 } })
      .resize({ width: Math.round(v.ancho * k) }).webp({ quality: 84, alphaQuality: 90, smartSubsample: true })
      .toFile(path.join(OUT, `base-${n}.webp`));
    if (!LISAS) await sharp(v.lisa, { raw: { width: v.ancho, height: bases.alto, channels: 4 } })
      .resize({ width: Math.round(v.ancho * k) }).webp({ quality: 84, alphaQuality: 90, smartSubsample: true })
      .toFile(path.join(OUT, `base-${n}-lisa.webp`));
    geo.base.variantes[n] = { ancho: r(v.ancho), furos_x: v.furos_x.map(r) };
  }
  // fresas: o contorno vem do STL (raio em cada altura), alinhado à foto pela haste e pela ponta de baixo
  for (const f of CFG.fresas) {
    let prof = profile(path.join(CFG.modelos, f.stl));
    if (f.stl_luva) {          // banda de lija encaixada no topo do mandril: o contorno é o maior dos dois
      const m = prof, l = profile(path.join(CFG.modelos, f.stl_luva)), off = m.alto - l.alto;
      prof = { alto: m.alto, rmax: Math.max(m.rmax, l.rmax), r: z => Math.max(m.r(z), l.r(z - off)) };
    }
    if (LISAS && !f.foto_lisa) continue;
    const file = decode(LISAS ? f.foto_lisa : f.foto);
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
  if (!LISAS) fs.writeFileSync(path.join(DATA, 'configurador.json'), JSON.stringify(geo, null, 2) + '\n');
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('base:', geo.base);
}
main();
