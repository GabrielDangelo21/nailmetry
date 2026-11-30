---
name: montar-post
description: Monta posts do Instagram da Nailmetry a partir das fotos e vídeos brutos que a Kleitiane gravou (pasta «Arquivos e fotos/Instagram/entrada») ou que o Gabriel anexou, com a identidade da marca, prontos para baixar e postar: fotos tratadas em 4:5, posts e carrosséis em PNG, Reel em MP4 com textos e capa. Use quando disserem que mandaram, gravaram ou colocaram fotos ou vídeos, ou pedirem para montar o post, o Reel ou o carrossel.
---

# Montar post com material bruto

O material bruto fica fora do Git, em `Arquivos e fotos/Instagram/entrada/AAAA-MM-DD-slug/` (uma pasta por post). O que fica pronto para postar sai em `Arquivos e fotos/Instagram/prontos/` (vídeo) e `brand/social/export/` (imagens). Nada é postado: a Kleitiane baixa e posta.

## 1. Entender o pedido

- Ache o roteiro (`content/instagram/roteiros/`) ou o post do plano da semana (`content/instagram/semanas/`) a que o material pertence: ali estão as tomadas, o texto na tela, a legenda e o texto alternativo. Sem roteiro nem plano, pergunte ao Gabriel o que o post deve dizer antes de montar.
- Liste a pasta. Para cada foto, abra a imagem. Para cada vídeo, gere a folha de contato e abra:
  `node brand/scripts/insta-folha.mjs "<video>" 0.5` (quadro da linha L, coluna C = (L × 6 + C) × 0,5 s).
- Descarte o que estiver tremido, fora de foco, com reflexo forte, dedo na frente da lente ou fundo bagunçado. Diga o que descartou e por quê. Se faltar uma tomada boa, diga qual regravar em vez de montar com material ruim.

## 2. Fotos

1. Trate cada foto escolhida:
   `node brand/scripts/insta-foto.mjs "<foto>" <nome> [--azul] [--folga 0.18] [--y 0.5] [--inteira]`
   - `--azul` só para peça sobre fundo escuro e liso (puxa o fundo para o azul da marca, como no site).
   - `--inteira` para foto de ambiente ou com mãos, em que não há uma peça só para enquadrar.
   - Sai em `brand/social/fotos/<nome>.jpg`. Abra e confira o enquadramento; ajuste `--folga` e `--y` se a peça ficou apertada ou fora do centro.
2. Acrescente o post em `brand/social/posts.json` (id `ig-AAAAMMDD-slug`, ou `-01`, `-02`… para carrossel). Layouts: `foto` (foto inteira com texto embaixo; opções `pos`, `arriba`, `desde`, `champagne`), `educativo` (marfim com a foto num quadro), `lista`, `portada`. Para escrever no JSON textos com acento, use um script `.cjs` em arquivo, não heredoc.
3. Gere: `node brand/scripts/render.mjs social ig-AAAAMMDD` e abra cada PNG. O texto não pode cobrir a peça; o recorte 3:4 da grade não pode cortar o título.

## 3. Vídeo (Reel)

1. Escolha, pela folha de contato, o início e o fim de cada tomada do roteiro (3 a 6 s cada; o total de 15 a 30 s). A tomada da impressora pode ser acelerada com `"velocidade": 2` a `6`.
2. Escreva `reel.json` na pasta de entrada (formato no topo de `brand/scripts/insta-reel.mjs`), com o texto na tela de cada tomada do roteiro (quebra de linha com `\n`) e o segundo da capa.
3. Rode `node brand/scripts/insta-reel.mjs "<pasta>/reel.json"`. Sai `<saida>.mp4` (1080 × 1920, 30 fps, sem áudio) e `<saida>-capa.jpg`.
4. Confira: extraia 3 ou 4 quadros do MP4 com ffmpeg e abra; o texto não cobre a peça e nada importante fica nos 250 px de cima nem nos 420 px de baixo (botões e legenda do Instagram).

## 4. Entrega

- Mostre ao Gabriel as imagens prontas (e quadros do Reel) e diga os caminhos.
- Junte numa resposta curta: arquivos na ordem de postagem, legenda e texto alternativo (do roteiro ou do plano; se não houver, escreva seguindo `content/instagram/ficha.md`), música sugerida (só o clima) e o dia e a hora do plano.
- Lembre como chega à Kleitiane: pelo Google Drive ou como «documento» no WhatsApp (pelo WhatsApp normal a qualidade cai).
- Nada de commit sem o Gabriel aprovar. As imagens em `brand/social/` vão para o Git; vídeos e material bruto ficam só em `Arquivos e fotos/`.
