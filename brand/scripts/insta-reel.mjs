// Vídeos brutos do celular → Reel pronto (MP4 1080 × 1920, 30 fps) com os textos da marca e a capa.
// Uso: node brand/scripts/insta-reel.mjs <reel.json>
//
// reel.json (os caminhos dos clipes são relativos ao próprio reel.json):
// {
//   "saida": "2026-12-03-del-diseno-a-la-pieza",
//   "clipes": [
//     { "arquivo": "IMG_0001.MOV", "inicio": 1.2, "fim": 5.2, "texto": "Así nace una fresa Nailmetry" },
//     { "arquivo": "IMG_0002.MOV", "inicio": 0.5, "fim": 4.5, "texto": "Capa a capa", "velocidade": 4 },
//     { "arquivo": "IMG_0003.MOV", "inicio": 2, "fim": 5, "texto": "Monta tu kit\nEnlace en la bio" }
//   ],
//   "capa": 11.5            (segundo do Reel pronto usado como capa; padrão: meio do último clipe)
// }
// "velocidade" acelera o trecho (2 = duas vezes mais rápido): bom para a impressora.
// Sem áudio: a música é escolhida no próprio Instagram.
// Sai em «Arquivos e fotos/Instagram/prontos/»: <saida>.mp4 e <saida>-capa.jpg.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openChrome } from './lib/chrome.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = path.join(ROOT, 'Arquivos e fotos', 'Instagram', 'prontos');
const ff = args => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const probe = file => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());

const specFile = path.resolve(process.argv[2] || '');
if (!process.argv[2] || !fs.existsSync(specFile)) { console.error('Uso: node brand/scripts/insta-reel.mjs <reel.json>'); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const dir = path.dirname(specFile);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nailmetry-reel-'));
fs.mkdirSync(OUT, { recursive: true });

const chrome = await openChrome();
try {
  const parts = [];
  for (const [i, c] of spec.clipes.entries()) {
    const src = path.resolve(dir, c.arquivo);
    if (!fs.existsSync(src)) throw new Error(`Clipe não encontrado: ${src}`);
    const v = c.velocidade || 1;
    const dur = (c.fim - c.inicio) / v;
    // vídeo do celular: gira conforme os metadados, preenche 1080 × 1920 e corta o que sobra
    let vf = `setpts=PTS/${v},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1`;
    const inputs = ['-ss', String(c.inicio), '-to', String(c.fim), '-i', src];
    let filter = `[0:v]${vf},format=yuv420p[v]`;
    if (c.texto) {
      const png = path.join(tmp, `texto-${i}.png`);
      await chrome.shot(`social/templates/social.html?id=_avulso&layout=texto-video&titulo=${encodeURIComponent(c.texto)}`, 1080, 1920, png, { transparent: true });
      inputs.push('-loop', '1', '-t', String(dur), '-i', png);
      // o texto entra com 0,3 s de fade, um pouco depois do corte
      filter = `[0:v]${vf}[b];[1:v]format=rgba,fade=in:st=0.2:d=0.3:alpha=1[t];[b][t]overlay=0:0:shortest=1,format=yuv420p[v]`;
    }
    const part = path.join(tmp, `parte-${i}.mp4`);
    ff([...inputs, '-filter_complex', filter, '-map', '[v]', '-an', '-t', String(dur), '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-r', '30', part]);
    parts.push(part);
    console.log(`clipe ${i + 1}: ${dur.toFixed(1)} s${c.texto ? ` «${c.texto.replace(/\n/g, ' / ')}»` : ''}`);
  }
  const list = path.join(tmp, 'lista.txt');
  fs.writeFileSync(list, parts.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
  const mp4 = path.join(OUT, `${spec.saida}.mp4`);
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', mp4]);

  const total = probe(mp4);
  const lastStart = parts.slice(0, -1).reduce((s, p) => s + probe(p), 0);
  const capaT = spec.capa ?? (lastStart + total) / 2;
  const capa = path.join(OUT, `${spec.saida}-capa.jpg`);
  ff(['-ss', String(Math.min(capaT, total - 0.1)), '-i', mp4, '-frames:v', '1', '-q:v', '2', capa]);
  console.log(`Reel: ${path.relative(ROOT, mp4)} (${total.toFixed(1)} s)`);
  console.log(`Capa: ${path.relative(ROOT, capa)}`);
} finally {
  chrome.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
