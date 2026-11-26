# Decisões do projeto Nailmetry

Fonte de verdade: `NAILMETRY_BRAND_MASTER.md` (v1.0, 26/11/2026).

## 2026-11-26 — Etapa 1 (identidade), aguardando aprovação

- Três propostas de logotipo em `brand/logo/concepts/{a,b,c}/`, geradas por `brand/logo/build-concepts.mjs` (texto em curvas, Montserrat/Manrope via @fontsource, OFL).
  - A, unha geométrica: borde libre em meio círculo, laterais paralelas, arco da cutícula, lúnula; eixo e linha de centro em champagne. **Recomendada.**
  - B, monograma NM: traço contínuo com arco do borde libre em champagne.
  - C, wordmark técnico: o I de NAILMETRY vira uma cota de medida; isotipo N + régua.
- Cada conceito tem: isotipo, isotipo de fabricação, horizontal, vertical, wordmark, assinatura en e es, em cor, inverso, preto e branco, mais favicon.
- Apresentação: `brand/etapa-1/index.html` (servir com `node .claude/serve.mjs brand 4173` e abrir `/etapa-1/`).
- Fontes servidas localmente (`brand/etapa-1/fonts/`), sem Google Fonts.
- Lúnula adicionada ao símbolo A depois da primeira revisão: sem ela o contorno lia como porta em arco.

## 2026-11-26 — Proposta A aprovada

- O dono aprovou a proposta A (unha geométrica) como logotipo da Nailmetry. B e C ficam arquivadas em `brand/logo/concepts/`.
- Próximo passo: Etapa 2 (sistema final da marca).

## Pendentes (não decididos)

- Verificação jurídica do nome, logotipo e slogans (EUIPO/TMview, BOIP, OEPM) e domínios.
- Teste físico da versão de fabricação em relevo e baixo-relevo.
- Entrevista do site (objetivo, público, plataforma, hospedagem, conteúdo real) antes da Etapa 3.

## 2026-11-26 — Etapa 2 (sistema da marca), aprovada pelo dono

Histórias aprovadas pelo dono: arquivos do logotipo, versão de fabricação com espessuras, guia em uma página, modelos de redes, peças de impressão e tokens. Tudo é mantido por código (Claude Code); o dono fabrica os produtos.

- Logotipo aprovado exportado por `npm run brand:logo` (`brand/scripts/build-logo.mjs`): 7 versões × 4 cores em SVG, PNG 512/1024/2048 e PDF; favicon SVG/ICO, apple-touch-icon, icon-192/512; avatares 1080.
- Fabricação (`brand/logo/manufacturing`): isotipo reduzido com traços convertidos em áreas (offset exato com clipper-lib), em mm. A 20 mm: contorno 1,48 mm, eixo e lúnula 0,98 mm. Mínimo proposto: 18 mm com bico 0,4 mm; relevo 0,4–0,6 mm. **Pendente teste físico.**
- Tokens: `brand/tokens/tokens.css`, `colors.json`, `typography.json`. Acrescentados `--focus-ring-on-dark` (champagne, 7,6:1) e `--border-control` (#52606B) para cumprir AA.
- Guia: `brand/guia/index.html` + `brand/BRAND_GUIDELINES.md`.
- Redes: `brand/social/posts.json` → `npm run brand:social` → `brand/social/export/*.png`. Layouts portada, educativo, carrusel, cuadrado, story, reel. Textos de exemplo do Brand Master.
- Impressão: `brand/print/*.html` + `datos.json` → `npm run brand:print` → `brand/print/pdf`. Sangria 3 mm, margem de segurança 4 mm. Cartão 85×55, etiqueta 90×50 (provisória), agradecimento A6. RGB; CMYK pendente da gráfica.
- No cartão de visita, o slogan saiu do logotipo (firma) e virou texto de 6,5 pt na frente: a assinatura em 36 mm ficaria com o slogan ilegível.

## Pendentes (Etapa 2)
- Dados reais do cartão (nome, cargo, contato, web) e medida real da caixa.
- Perfil de cor e prova da gráfica.
- Impressão de teste da versão de fabricação.

## 2026-11-26 — Etapa 3, entrevista do site (fechada)

- Formato: página única de pré-lançamento em es-ES + Aviso legal + Privacidad. Sem loja, carrinho, FAQ ou páginas vazias.
- Ação principal: WhatsApp +32 493 73 39 12 com mensagem pronta («Hola, me interesa el kit didáctico de Nailmetry. ¿Me das más información?»). E-mail visível: contato.nailmetry@gmail.com. Medição: conversas no WhatsApp; sem analytics, sem cookies.
- Visitante: principalmente Instagram → mobile-first.
- Produto no lançamento: kit didático = soporte de exposición, dedo, 4 uñas (almendra, cuadrada afilada*, natural, squoval), 6 fresas, 2 limas. Todos modelos de demonstração, não funcionais, para explicar e expor. Impressos em 3D em PLA pelo dono. *«Cuadrada afilada» (fr. carré effilé) a validar com formadora espanhola.
- Personalização: nome e logotipo da cliente são possíveis; no site, só a informação de que existe, combinada pelo WhatsApp. Sem preço, configurador ou prazo.
- Responsável: Gabriel D'Angelo, Bélgica, sem empresa e sem IVA ainda. Páginas legais marcadas como provisórias.
- Tecnologia: HTML/CSS/JS sem framework em `website/`, tokens e logotipo da Etapa 2. Plataforma de vendas decidida quando a loja abrir.
- Publicação: GitHub GabrielDangelo21/nailmetry (vazio) → Netlify ligado pelo dono, site «nailmetry» (nailmetry.netlify.app). Push só após aprovação da prévia. Publicar o quanto antes, mas a versão pública espera as fotos reais do kit.
- Instagram: @nailmetry pertence a outra pessoa; rodapé sem rede até o dono criar o perfil.
- Direção visual: minimalista e premium, sem referências externas (o dono deixou a escolha).

## 2026-11-26 — Etapa 3, primeira versão do site (prévia local, não publicada)

- `website/`: index (pré-lançamento), aviso-legal, privacidad, 404, robots, sitemap; `netlify.toml` na raiz (publish = website, cabeçalhos de segurança e CSP sem nada externo).
- `npm run site` regera a imagem de compartilhamento e copia tokens, fontes e logotipos de `brand/` para `website/assets` (`npm run site:sync`). Prévia: `npm run preview:site` (porta 4174).
- Único movimento: o desenho de construção do topo se desenha uma vez (desligado com prefers-reduced-motion).
- Textos da Brand Master mantidos no topo; três títulos de «Pensado para el aula» reescritos para nomear o que descrevem.
- Fato adicionado ao topo: «Un kit de 14 piezas de demostración, impresas en 3D» (1+1+4+6+2).
- Taste Skill (auditoria): FAIL 111 → 73. Contraste do texto 14 → 0, margens/colunas 25 → 6, divisão em colunas 3 → 0. Ignoradas de propósito: hero sem produto e seções sem imagem (fotos pendentes), altura/uma tela por seção, h1 sem categoria (headline do Brand Master), link de pular para o conteúdo (acessibilidade), foco no botão final (falso positivo conferido à mão).
- **Não publicar** enquanto a seção do kit mostrar o marco tracejado da foto.

## 2026-11-26 — Site predominantemente escuro (pedido e aprovado pelo dono)

- Mesma paleta; proporção invertida em relação ao Brand Master §4.2 (que é orientativa): azul em topo, uso em aula, sobre, contato e rodapé; marfim só na seção do kit (fotos com cor real) e nas páginas legais (leitura longa).
- Temas em `site.css` (`.theme-dark` padrão, `.theme-light`). No escuro, botão principal marfim com texto azul (o Brand Master prevê botão azul, que some sobre fundo azul); foco em champagne (7,6:1).
- Contrastes no escuro: marfim 14,8:1, Slate Mist 6,7:1 (só legendas), champagne 7,6:1. Auditoria: 0 falhas de contraste; total de falhas igual ao da versão clara (73), todas das regras de landing page já justificadas.

## 2026-11-26 — Primeiro envio ao GitHub

- Commit 86285dd na branch main de github.com/GabrielDangelo21/nailmetry, a pedido do dono, antes das fotos. O Netlify ainda não está ligado, então nada foi publicado.
- Atenção: ao ligar o Netlify agora, o site vai ao ar com o marco tracejado no lugar da foto do kit.

## 2026-11-26 — No ar em https://nailmetry.netlify.app/

- Conferido no endereço real: index, aviso-legal, privacidad, CSS, fontes, logotipos, og.png, favicon, robots e sitemap respondem 200; página inexistente dá 404 com a página própria. Arquivos idênticos ao commit, salvo o que o Netlify injeta (ver abaixo). Cabeçalhos de segurança e CSP ativos. Sem cookies nem localStorage.
- O Netlify injeta no HTML um comentário e o script `/.netlify/scripts/hud` (barra de ferramentas da conta). A CSP do site bloqueia as partes inline dele, o que gera 2 erros no console, sem efeito para o visitante. Recomendado desligar essa barra nas configurações do projeto no Netlify.
- Publicado com o marco tracejado no lugar da foto do kit (o dono ligou o Netlify antes das fotos).
