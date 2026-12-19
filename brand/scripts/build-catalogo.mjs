// Nailmetry: catálogo em PDF do kit didático, para mandar pelo WhatsApp.
// Lê os preços (website/assets/data/precios.json), as fresas (brand/photos/fotos.json) e as
// medidas (brand/catalogo/datos.json), prepara as fotos em JPEG leve, escreve
// brand/catalogo/catalogo.html e imprime brand/catalogo/Nailmetry-catalogo.pdf no Chrome sem janela.
// Uso: node brand/scripts/build-catalogo.mjs  [--png]  (--png também salva cada página em brand/catalogo/paginas/)
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { BRAND, openChrome } from './lib/chrome.mjs';
import { grade } from './build-photos.mjs';

const ROOT = path.join(BRAND, '..');
const OUT = path.join(BRAND, 'catalogo');
const IMG = path.join(OUT, 'img');
fs.mkdirSync(IMG, { recursive: true });

const precios = JSON.parse(fs.readFileSync(path.join(ROOT, 'website/assets/data/precios.json'), 'utf8'));
const fotos = JSON.parse(fs.readFileSync(path.join(BRAND, 'photos/fotos.json'), 'utf8'));
const datos = JSON.parse(fs.readFileSync(path.join(OUT, 'datos.json'), 'utf8'));

// página: 600 × 900 px (2:3), pensada para ler no celular
const W = 600, H = 900;

// ---------- fotos ----------
async function jpg(src, name, { width, extract, quality = 80 } = {}) {
  const file = path.join(IMG, name + '.jpg');
  let img = sharp(src).rotate();
  if (extract) {
    const m = await sharp(src).rotate().metadata();
    const [x, y, w, h] = extract;
    img = img.extract({ left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.round(w * m.width), height: Math.round(h * m.height) });
  }
  await img.resize({ width, withoutEnlargement: true }).jpeg({ quality, mozjpeg: true }).toFile(file);
  return `img/${name}.jpg`;
}

async function jpgGraded(src, name, [x, y, w, h]) {
  const m = await sharp(src).metadata();
  const crop = await sharp(src).rotate().extract({ left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.round(w * m.width), height: Math.round(h * m.height) })
    .resize({ width: 440 }).toBuffer();
  await (await grade(crop)).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(IMG, name + '.jpg'));
  return `img/${name}.jpg`;
}

const site = p => path.join(ROOT, 'website/assets/img', p);
const fotosDir = path.join(ROOT, 'Arquivos e fotos/Photos');

const fresas = [];
for (const [i, f] of fotos.fresas.entries()) {
  const d = datos.fresas[f.id];
  if (!d) throw new Error(`Faltam medidas da fresa ${f.id} em datos.json`);
  fresas.push({ num: i + 1, nombre: f.nombre, largo: f.largo_mm, ...d,
    // d.original: foto original (Photos/Fresas y base) quando a do site corta a cabeça; mesmo ajuste de cor do site
    img: d.original
      ? await jpgGraded(path.join(fotosDir, 'Fresas y base', d.original.foto), `fresa-${f.id}`, d.original.corte)
      : await jpg(site(`fresas/${f.id}-1200.webp`), `fresa-${f.id}`, { width: 440, extract: [0.15, 0, 0.7, 0.8] }) });
}

// fresas novas (10 a 12): ainda sem foto real, imagem do modelo 3D (G:/MakerWorld/modelos/todas_brocas/previas_novas)
const nuevas = [];
for (const f of datos.fresas_nuevas) {
  nuevas.push({ ...f, img: await jpg(f.imagen, `fresa-${f.num}`, { width: 440, extract: f.corte }) });
}

const unas = [];
for (const u of datos.unas) {
  unas.push({ ...u, img: await jpg(path.join(fotosDir, 'Uñas', u.foto), `una-${u.id}`, { width: 440, extract: u.corte }) });
}

const portada = await jpg(path.join(fotosDir, 'Kit completo (montagem)/kit-completo-montagem-2160x2700.jpg'), 'portada', { width: 1200, extract: [0, 0.2, 1, 0.71], quality: 78 });
const kitMontado = await jpg(site('kit-montado.jpg'), 'kit-montado', { width: 900, quality: 78 });
const dedo = await jpg(site('dedo-grabado-1000.webp'), 'dedo', { width: 560 });
const limas = await jpg(site('kit/mini-limas.webp'), 'limas', { width: 480 });

// ---------- textos ----------
const eur = n => `${n}\u00a0€`;
const mm = n => `${String(n).replace('.', ',')}\u00a0mm`;
const nb = t => esc(t).replace(/Ø /g, 'Ø\u00a0').replace(/ mm/g, '\u00a0mm');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const hoy = new Date();
const fecha = `${MESES[hoy.getMonth()]} de ${hoy.getFullYear()}`;
const WEB = 'https://nailmetry.netlify.app';
const WA_NUM = '32493733912';
const WA = `https://wa.me/${WA_NUM}?text=${encodeURIComponent('Hola, he visto el catálogo de Nailmetry y me interesa el kit didáctico.')}`;
const ISO = fs.readFileSync(path.join(BRAND, 'logo/approved/svg/nailmetry-isotipo-inverse.svg'), 'utf8').replace(/<\?xml[^>]*>/, '');
const total = 7;
const pie = n => `<footer class="pie"><span>Nailmetry · Catálogo del kit didáctico</span><span>${n} / ${total}</span></footer>`;

const fresaCard = f => `
  <figure class="fresa">
    <img src="${f.img}" alt="">
    <figcaption>
      <b><span class="num">${f.num}.</span> ${esc(f.nombre)}</b>
      <span>${mm(f.largo)} de largo</span>
      <span class="sec">${nb(f.detalle)}</span>
    </figcaption>
  </figure>`;

const unaCard = u => `
  <figure class="una">
    <img src="${u.img}" alt="">
    <figcaption><b>${esc(u.nombre)}</b><span>${mm(u.largo)} × ${mm(u.ancho)}</span></figcaption>
  </figure>`;

const s = datos.soporte;
const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Nailmetry · Catálogo del kit didáctico</title>
<link rel="stylesheet" href="../tokens/tokens.css">
<link rel="stylesheet" href="catalogo.css">
<script>
  // ?pagina=N mostra só essa página (captura PNG de cada uma)
  const n = new URLSearchParams(location.search).get('pagina');
  if (n) document.documentElement.dataset.pagina = n;
</script>
<style>${Array.from({ length: total }, (_, i) => `html[data-pagina="${i + 1}"] .page:not(:nth-of-type(${i + 1}))`).join(',')} { display: none; }</style>
</head>
<body>

<!-- 1. Portada -->
<section class="page portada">
  <div class="logo">${ISO}<span class="wordmark">NAILMETRY</span></div>
  <div class="titulo">
    <p class="eyebrow">Catálogo · ${fecha}</p>
    <h1>Kit didáctico para formadoras de uñas</h1>
    <p class="lead">Fresas, uñas, dedo, soporte y limas de demostración, impresos en 3D para explicar la técnica en clase.</p>
  </div>
  <img class="portada-foto" src="${portada}" alt="">
  <p class="portada-pie">Todas las piezas son modelos de demostración: no son herramientas funcionales.</p>
</section>

<!-- 2. Kit básico -->
<section class="page">
  <p class="eyebrow">El kit básico</p>
  <h2>${eur(precios.kit)} <span class="h2-sub">con 14 piezas</span></h2>
  <div class="kit">
    <dl class="partes">
      <div><dt><span class="qty">1</span>Soporte de exposición</dt><dd>${mm(s.ancho[6])} de largo con 6 fresas, ${mm(s.ancho[9])} con 9; ${mm(s.fondo)} de fondo</dd></div>
      <div><dt><span class="qty">6</span>Fresas</dt><dd>A elegir entre las ${fotos.fresas.length + datos.fresas_nuevas.length} del catálogo</dd></div>
      <div><dt><span class="qty">1</span>Dedo</dt><dd>${mm(datos.dedo.ancho)} × ${mm(datos.dedo.fondo)}, ${mm(datos.dedo.alto)} de alto</dd></div>
      <div><dt><span class="qty">4</span>Uñas en blanco</dt><dd>Cuatro de las seis formas, a elegir</dd></div>
      <div><dt><span class="qty">2</span>Limas</dt><dd>${mm(datos.limas.largo)} × ${mm(datos.limas.ancho)} cada una</dd></div>
    </dl>
    <figure class="kit-foto"><img src="${kitMontado}" alt=""><figcaption class="sec">En la foto, el soporte con las nueve fresas.</figcaption></figure>
  </div>
  <div class="extras">
    <p class="extras-t">Para completarlo</p>
    <ul>
      <li><span>Cada fresa de más, hasta 9 (con el soporte más largo)</span><b>+${eur(precios.fresa_extra)}</b></li>
      <li><span>Cada uña de más, hasta 6</span><b>+${eur(precios.una_extra)}</b></li>
      <li><span>Uñas de color, sean una o todas</span><b>+${eur(precios.colores_unas)}</b></li>
      <li><span>Personalización con el nombre de tu academia</span><b>+${eur(precios.personalizacion)}</b></li>
    </ul>
  </div>
  <p class="nota">Impreso pieza a pieza en PLA. Las medidas son las del modelo 3D: la pieza impresa puede variar unas décimas de milímetro.</p>
  ${pie(2)}
</section>

<!-- 3. Fresas 1–6 -->
<section class="page">
  <p class="eyebrow">Las fresas · 1 a 6</p>
  <h2>Fresas de demostración</h2>
  <p class="intro">El kit lleva seis, las que tú elijas, y el soporte admite hasta nueve. Cada una de más suma ${eur(precios.fresa_extra)}.</p>
  <div class="grid3">${fresas.slice(0, 6).map(fresaCard).join('')}</div>
  ${pie(3)}
</section>

<!-- 4. Fresas 7–9 y novedades 10–12 -->
<section class="page">
  <p class="eyebrow">Las fresas · 7 a 9</p>
  <div class="grid3 grid3-solo">${fresas.slice(6).map(fresaCard).join('')}</div>
  <div class="nuevas">
    <p class="eyebrow">Novedad · 10 a 12</p>
    <p class="intro">Aún no están en la web: pídelas por WhatsApp. Imagen del modelo 3D.</p>
    <div class="grid3">${nuevas.map(fresaCard).join('')}</div>
  </div>
  ${pie(4)}
</section>

<!-- 5. Uñas -->
<section class="page">
  <p class="eyebrow">Las uñas</p>
  <h2>Seis formas</h2>
  <p class="intro">El kit trae cuatro, las que tú elijas; hasta seis con ${eur(precios.una_extra)} por cada una de más. Medidas: largo × ancho.</p>
  <div class="grid3">${unas.map(unaCard).join('')}</div>
  ${pie(5)}
</section>

<!-- 6. Colores, dedo y limas -->
<section class="page">
  <p class="eyebrow">El color de las uñas</p>
  <h2>En blanco o en color</h2>
  <p class="intro">Las uñas vienen en blanco. Si las quieres de color, eliges uno para cada uña y suma ${eur(precios.colores_unas)} al kit, sean una o todas. El color en pantalla es aproximado.</p>
  <ul class="colores">${datos.colores.map(c => `<li><span class="muestra" style="background:${c.hex}"></span>${esc(c.nombre)}</li>`).join('')}</ul>
  <p class="eyebrow eyebrow-2">El dedo y las limas</p>
  <div class="dos">
    <figure><img src="${dedo}" alt=""><figcaption><b>Dedo</b><span>La base para mostrar cada uña en su posición.</span><span class="sec">${mm(datos.dedo.ancho)} × ${mm(datos.dedo.fondo)}, ${mm(datos.dedo.alto)} de alto</span></figcaption></figure>
    <figure><img src="${limas}" alt=""><figcaption><b>Dos limas</b><span>Modelos para explicar el limado.</span><span class="sec">${mm(datos.limas.largo)} × ${mm(datos.limas.ancho)} cada una</span></figcaption></figure>
  </div>
  ${pie(6)}
</section>

<!-- 7. Personalización y cómo pedir -->
<section class="page cierre">
  <div class="perso">
    <h3>Con el nombre de tu academia <b>+${eur(precios.personalizacion)}</b></h3>
    <p>Grabamos el nombre en las fresas, y el nombre o el logotipo en el soporte y en el dedo, siempre que el logotipo se pueda grabar con nitidez. Es opcional.</p>
  </div>
  <p class="eyebrow">Cómo pedir</p>
  <h2>Monta tu kit en la web y envíanoslo por WhatsApp</h2>
  <ol class="pasos">
    <li><b>Elige</b> en «Monta tu kit» las fresas, las uñas y su color, y si lo quieres con el nombre de tu academia.</li>
    <li><b>Envíanos</b> tu elección por WhatsApp desde la propia web.</li>
    <li><b>Te confirmamos</b> el envío y el plazo. El pago se hace con PayPal, con tarjeta o con tu cuenta.</li>
  </ol>
  <a class="btn btn-claro" href="${WEB}/#fresas">nailmetry.netlify.app</a>
  <a class="btn btn-wa" href="${WA}">Escríbenos por WhatsApp</a>
  <p class="tel">WhatsApp: +32 493 73 39 12</p>
  <p class="nota">En la web también encontrarás los accesorios Estudio Nailmetry para la mesa de trabajo. Precios de ${fecha}.</p>
  <div class="logo logo-pie">${ISO}<span class="wordmark">NAILMETRY</span></div>
</section>

</body>
</html>
`;
fs.writeFileSync(path.join(OUT, 'catalogo.html'), html);

// ---------- PDF ----------
const chrome = await openChrome();
try {
  const pdf = path.join(OUT, 'Nailmetry-catalogo.pdf');
  await chrome.pdf('catalogo/catalogo.html', pdf);
  console.log('PDF', path.relative(ROOT, pdf), (fs.statSync(pdf).size / 1024 / 1024).toFixed(2), 'MB');
  if (process.argv.includes('--png')) {
    const dir = path.join(OUT, 'paginas'); fs.mkdirSync(dir, { recursive: true });
    for (let i = 1; i <= total; i++) {
      const f = path.join(dir, `pagina-${i}.png`);
      await chrome.shot(`catalogo/catalogo.html?pagina=${i}`, W, H, f);
      console.log('PNG', path.relative(ROOT, f));
    }
  }
} finally {
  chrome.close();
}
