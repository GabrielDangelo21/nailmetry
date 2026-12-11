// Fresas com a haste lisa, para a prévia do nome da cliente nas hastes (passo 1 do «Monta tu kit»).
// Uso: LISAS=1 node brand/scripts/build-configurador.mjs   (recorta as fotos de haste lisa, foto_lisa em fotos.json:
//      as mesmas fresas do kit sem logo, fotografadas para o DM Atelier, em brand/photos/_fresas-lisas/)
//      node brand/scripts/build-fresas-lisas.mjs
// As fotos do configurador (website/assets/img/kit/<id>.webp) têm «NAILMETRY» gravado na haste. Aqui cada fresa
// lisa é ajustada ao tamanho exato da fresa do site (mesma escala do STL; diferença de até ~1%) e gravada como
// kit/<id>-lisa.webp. O site usa a lisa só quando a cliente digita o nome dela.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const KIT = path.join(ROOT, 'website/assets/img/kit'), LISAS = path.join(ROOT, 'brand/photos/_fresas-lisas');
const geo = JSON.parse(fs.readFileSync(path.join(ROOT, 'website/assets/data/configurador.json'), 'utf8'));
for (const id of Object.keys(geo.fresas)) {
  const src = path.join(LISAS, `${id}.webp`);
  if (!fs.existsSync(src)) { console.log(id, 'sem foto lisa: rode antes LISAS=1 node brand/scripts/build-configurador.mjs'); continue; }
  const { width, height } = await sharp(path.join(KIT, `${id}.webp`)).metadata();
  await sharp(src).resize(width, height, { fit: 'fill' }).webp({ quality: 84, alphaQuality: 90, smartSubsample: true }).toFile(path.join(KIT, `${id}-lisa.webp`));
  console.log(id, `${width}×${height}`);
}
