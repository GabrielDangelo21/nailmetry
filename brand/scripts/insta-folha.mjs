// Folha de contato de um vídeo bruto: um quadro a cada N segundos, em grade, para escolher
// onde cada tomada começa e termina antes de montar o Reel.
// Uso: node brand/scripts/insta-folha.mjs <video> [passo=0.5] [saida.jpg]
// O quadro da linha L, coluna C (contando de 0) está em (L × 6 + C) × passo segundos.
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const [video, passoArg, saidaArg] = process.argv.slice(2);
if (!video) { console.error('Uso: node brand/scripts/insta-folha.mjs <video> [passo=0.5] [saida.jpg]'); process.exit(1); }
const passo = Number(passoArg || 0.5);
const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).toString().trim());
const n = Math.max(1, Math.ceil(dur / passo)), rows = Math.ceil(n / 6);
const out = saidaArg || video.replace(/\.[^.]+$/, '') + '-folha.jpg';
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', video,
  '-vf', `fps=1/${passo},scale=240:-2,tile=6x${rows}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', out]);
console.log(`${path.basename(video)}: ${dur.toFixed(1)} s, ${n} quadros, um a cada ${passo} s, 6 por linha`);
console.log(`folha: ${out}`);
