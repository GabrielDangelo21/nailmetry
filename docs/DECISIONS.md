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

## Galeria de fresas e foto do suporte (27/11/2026, prévia local, sem publicar)

- O kit passa a ter 6 fresas escolhidas pela cliente entre os modelos fotografados. Fotografados: 8 modelos (faltam 2 dos 10 previstos).
- Fotos do dono num estúdio-caixa com LED, iPhone 15 Pro Max, fundo preto. Tratamento reproduzível em `brand/scripts/build-photos.mjs` com a lista em `brand/photos/fotos.json`.
- Nomes em espanhol (validar com uma formadora): Llama, Llama fina, Bola, Mazorca, Pino, Llama puntiaguda, Llama diamantada, Llama de carburo, corte cruzado.
- A galeria usa o detalhe da cabeça: a fresa inteira fica fina demais num cartão de celular. As fotos inteiras, na mesma escala, ficam prontas para uso futuro.
- Na seção do kit, a foto do suporte vazio ocupa o lugar do marco tracejado até existir a foto do kit completo. A lista fica à esquerda e a foto à direita, como no resto do site.
- Ordem: primeiro as cinco llamas, depois Mazorca, Pino e Bola (pedido do dono). Galeria em 3 colunas no desktop: com a 9ª fresa (mandril com lija, ainda por imprimir) fecha 3 fileiras de 3. Lista reescrita por `brand/scripts/sync-fresas.mjs`.
- Imagem para consultar os nomes com uma manicure espanhola: `brand/consulta/nombres-fresas.png` (`brand/scripts/build-consulta-fresas.mjs`).
- Auditoria Taste Skill: layout 73 → 68 FAIL (no-visual 16 → 11, one-heading 3 → 2; row-lines 0 → 1 só enquanto a última fileira tiver 2 fresas); texto 0 FAIL nas três páginas.
- Regras ignoradas e por quê: «caption» (WARN) pede tirar o nome sob a foto, mas o nome é o que a cliente usa para pedir a fresa; «nav-current» (WARN) pede marcar a seção atual no menu, o que exigiria JavaScript de rolagem para 3 links.

## Configurador «Monta tu kit» (27/11/2026, prévia local, sem publicar)

Histórias do dono: ao tocar numa fresa, ela aparece no suporte; com seis no suporte, tocar noutra oferece substituir uma das colocadas ou aumentar o suporte (aumentando o preço), até 9 fresas. Cores das unhas iguais às do DM Atelier (estoque do dono). Sem preço até haver valores; resposta de preço pelo WhatsApp. Sem guardar nada no navegador. Nome/logo da academia fica para uma segunda etapa.

- Substitui a galeria «Elige tus seis fresas». Passos: 1. Las fresas (grade + suporte ao vivo), 2. El color de cada uña, 3. Envía tu elección (resumo + WhatsApp com a mensagem pronta, uma fresa por linha).
- Tocar de novo numa fresa a tira. O suporte tem max(6, fresas) furos; o máximo é o menor entre `max_fresas` (9) e as fresas fotografadas (hoje 8).
- O suporte é montado com recortes das fotos em escala real. Base: início (furos 1–6 e logo), trecho de um furo (entre o 5º e o 6º, sem logo) repetido, fim. Fresas: contorno tirado do STL de cada uma (raio por altura), alinhado à foto pela haste; 15 mm da haste ficam dentro do furo. Script: `brand/scripts/build-configurador.mjs`, geometria em `website/assets/data/configurador.json`.
- Escalas: fotos das fresas 19,1 px/mm (zoom 121 mm eq.), foto da base 13,64 px/mm (73 mm eq.); haste 12 mm no STL.
- Vista orientativa: nas bases de 7 a 9 furos aparecem leves emendas de luz entre os trechos.
- Preços em `website/assets/data/precios.json` (`kit`, `fresa_extra`, `colores_unas`); com `null` nada de preço aparece. Total = kit + fresas além de 6 × fresa_extra + colores_unas se alguma unha tiver cor. Testado com valores fictícios e revertido.
- Unhas: imagens brancas das 4 formas copiadas do DM Atelier com autorização do dono (são dele), em `website/assets/img/unas/`. A cor entra por máscara e o sombreado volta com `mix-blend-mode: multiply`. No celular, grade 2×2.
- A CSP do site bloqueia `style=""` no HTML: cores das bolinhas aplicadas pelo JavaScript.
- Unhas como as fresas (pedido do dono): o kit traz 4 (Almendra, Cuadrada afilada, Natural, Squoval), e a cliente pode trocar ou acrescentar até 6 com suplemento. Formas novas copiadas do DM Atelier: Cuadrada corta (carré court) e Stiletto; a Natural foi atualizada. Tocar numa unha do kit escolhe a cor; tocar numa que não está a acrescenta (com 4, a mesma janela de ampliar ou trocar); «Quitar» tira. Preço por unha extra em `una_extra` (precios.json). Testado com valores fictícios (100 + 2 × 3 + 5 = 111 €) e revertido.
- A imagem `cuadrada-corta.webp` tem uma faixa transparente atravessando a unha perto da ponta; no site aparece como uma linha escura. Corrigir no original se não for de propósito.

## Fotos novas: broca da lixa, kit montado, dedo, limas e unhas (27/11/2026, prévia local)

- Pasta `Photo/` (dentro do projeto, ignorada pelo Git): HEIC originais das fresas e JPEG baixados do iCloud em 1536 × 2048 (reduzidos). Os scripts procuram as fotos em `origens` (fotos.json) e usam a largura real de cada uma.
- 9ª fresa: «Mandril con banda de lija» (nome a validar), fotos IMG_6113 (inteira) e IMG_6112 (detalhe). Contorno = mandril (05_mandril_reto, 127 mm) + banda (05_lixa_luva_43mm_original) no topo. Com ela o suporte chega a 9 e a grade do configurador fecha 3 × 3.
- A escala de cada fresa no suporte passou a ser comprimento na foto ÷ altura do STL: a foto da lixa foi tirada mais perto (≈ 10,4 px/mm na resolução reduzida, contra ≈ 9,7 esperados).
- Medição da peça: maior trecho contínuo de linhas claras, tolerando lacunas de até 60 linhas (anel vermelho, base escura do Pino), para ignorar poeira no fundo.
- Seção «El kit»: foto do kit montado (IMG_6106) no lugar da base vazia; miniatura de cada peça na lista (suporte com fresas, dedo, unha almendra rosa, detalhe do Pino, limas).
- As fotos das unhas coloridas (IMG_6115 a 6121) ficam guardadas; o configurador continua com as imagens brancas tingidas. A emenda da Cuadrada corta existe na peça real (IMG_6120/6121).

- Fotos e arquivos de impressão movidos pelo dono para `Arquivos e fotos/` (Photos/ e Arquivos para imprimir/), ignorada pelo Git. `fotos.json` aponta para lá (origens e modelos STL).

## Preços e personalização (27/11/2026, prévia local)

Preços definidos pelo dono, em `website/assets/data/precios.json`:
- Kit básico 50 € (soporte de 6, 6 fresas, dedo, 4 uñas en blanco, 2 limas).
- Fresa extra 5 € (inclui o suporte maior), uña extra 5 €, uñas de color 10 € por kit, personalización 15 € por kit.
- Combinações confirmadas no configurador: 50 / 60 (cores) / 65 (personalizado) / 75 (cores + personalizado); cada extra +5 €. O máximo (9 fresas, 6 uñas, cor e personalização) dá 100 €.
- Personalização = nome nas hastes das fresas e nome ou logotipo no suporte, «siempre que el logotipo se pueda grabar con nitidez». Novo passo 3 no configurador: caixa «Quiero el kit personalizado» e campo do nome (até 16 caracteres, a confirmar com o dono); o logotipo segue pelo WhatsApp.
- O resumo mostra o total e o detalhe (kit + cada suplemento); a mensagem do WhatsApp leva o total e o detalhe e pede o envio e o plazo. O preço não diz nada sobre o envio (ainda não definido).
- Margens (planilha interna): kit 72,9% sobre o custo médio (13,53 €, sem embalagem); fresa extra 89,8%; uña extra 72,1%. Custos de pintura, personalização e embalagem ainda em branco.

## Pagamento com PayPal (28/11/2026, prévia local)

- O dono escolheu começar com PayPal (sem empresa registrada ainda; Stripe fica para depois do número BCE).
- Fluxo: a cliente monta o kit e envia pelo WhatsApp; o dono responde com envio e prazo e manda uma fatura/enlace de pago do PayPal (compra de bens, com Protección del Comprador); o kit é preparado depois do pagamento.
- Textos: bloco «Cómo se paga» no passo 4, linha no contato, «Pagaré con PayPal» na mensagem, Aviso legal (pedidos por WhatsApp/correo, pagos com PayPal, o site não cobra) e Privacidad (seção «Pagos»; o configurador não envia dados).
- Publicar só depois de a conta PayPal Business estar verificada.

## Publicado em 28/11/2026 (commit a77c36f)

- Push em main a pedido do dono («Publicar já»), antes da conta PayPal estar verificada e antes da validação dos nomes das fresas.
- Conferido em https://nailmetry.netlify.app/: páginas, kit.js, CSS, precios.json, configurador.json e imagens respondem 200; kit.js, CSS e preços idênticos ao commit; o HTML só ganha o comentário que o Netlify injeta. A barra (HUD) do Netlify não é mais injetada.
- Configurador testado no ar, com a CSP de produção: 6 fresas + a da lija (janela de ampliar), uñas de color, Stiletto extra e personalização = 85 € (50 + 10 + 15 + 5 + 5), mensagem do WhatsApp com o total e «Pagaré con PayPal»; nenhum erro no console.
- Pendentes: conta PayPal Business verificada; nomes em espanhol das fresas (consulta à manicure) e «cuadrada afilada»; custos de pintura, personalização e embalagem; envio para a Espanha; registro da atividade (BCE) antes do Stripe.

## Foto do kit com as 9 fresas e bases do configurador refeitas (28/11/2026, prévia local)

- Foto do kit e miniatura do suporte: IMG_6111 (a 6106 era de antes da fresa com lixa).
- O dono apontou: base torta, mancha embaixo e, nas bases de 7 a 9, logo à esquerda e marca a cada trecho repetido.
- Agora `build-configurador.mjs` endireita a foto (1,16°), corta o reflexo na mesa, iguala a luz ao longo do comprimento e monta uma imagem inteira por tamanho (`kit/base-6..9.webp`): ponta + N trechos sem logo (junções mescladas em 40 px) + ponta, com o logo da foto colado no centro, como na peça real. Removidos `base-inicio/tramo/fin.webp`. `configurador.json` passa a ter `base.variantes[n]` (largura e furos).
- Unha almendra (`unas/almendra.webp`): removido um tronquinho de 9 px embaixo da borda (linhas 553 a 559 da imagem), resto do modelo 3D. Prévia local, sem publicar.

## Publicado em 28/11/2026 (commit 9261f9d)

- Foto do kit 6111, bases 6–9 retas com logo centrado, unha almendra limpa. Conferido no ar: arquivos idênticos ao commit, peças antigas da base com 404, configurador de 6 a 9 furos com a imagem certa, 9 fresas = 65 €, sem erros no console.

## Titular e PayPal (28/11/2026, prévia local)

- A conta PayPal Business (verificada, banco vinculado) está no nome de Kleitiane Mancini Lima, que recebe as vendas. A pedido do dono, o titular no Aviso legal e o responsável na Privacidad passam a ser Kleitiane Mancini Lima (Bélgica).
- Arquivos para o PayPal em `brand/paypal/`: logo da fatura (250 × 90) e ícones redondos (azul, marfim, champagne; símbolo reduzido a 68%). Recomendado: ícone azul e cor de marca #151F2B.
- Fotos de «Fresas y base» convertidas para JPEG em resolução cheia e renomeadas pela ordem 01 a 09 (inteira, detalhe e extras), 10_base_vazia e 11_kit_montado_*; originais (HEIC e JPEG do iPhone) em `_originais/`, com `mapa.json`. `fotos.json` atualizado para os nomes novos (28/11/2026).
- Fotos das unhas renomeadas pela ordem do configurador (01_almond_rosa … 06_stiletto_vermelha, 05 com a ponta separada); originais em `_originais/`. Natural = laranja (IMG_6115) e squoval = azul (IMG_6116), confirmado pelo dono.

## Foto do dedo gravado (28/11/2026, prévia local)
- O dedo do kit vai liso; o gravado é personalização: a cliente pode pôr o nome ou o logotipo dela no dedo, além do soporte (e o nome nas fresas).
- Foto IMG_6135 (dedo com o logo Nailmetry gravado, fundo azul-marinho) em website/assets/img/dedo-grabado-600/1000.webp, como exemplo no passo 3 do configurador: «Así queda el grabado: el dedo con nuestro logotipo. En tu kit, el nombre o el logotipo de tu academia.»
- Textos do passo 3 passam a citar o dedo. A miniatura «Dedo» da lista do kit continua a foto do dedo liso.

## Instagram @nail.metry: lançamento (30/11/2026, aprovado pelo dono)
- Perfil criado em 29/11. O dono revisa os textos e a Kleitiane grava e posta. O Claude só faz rascunhos, nunca posta nem comenta pela conta.
- Grade de 9 posts a partir da ideia do ChatGPT (mesmos temas e xadrez azul/marfim), agora com fotos reais; carrosséis 04 (9 fresas) e 06 (6 formas); 5 capas de destaque (El kit, Fresas, Uñas, Personaliza, Pedidos).
- Gerador: layouts novos `foto`, `lista` e `destaque` em brand/social/templates/social.html; `node brand/scripts/render.mjs social ig-` gera só os posts do Instagram; fotos em brand/social/fotos/; prévia do perfil em brand/social/templates/perfil.html.
- Bio, ordem de publicação (01 a 09 no mesmo dia), legendas e textos alternativos em content/instagram/lanzamiento.md.
- Antes de postar: nomes das fresas (aguardando a manicure) e a frase «tamaño grande» do post 01.

## Instagram: plano semanal (30/11/2026, aprovado pelo dono)
- Ficha do Instagram em content/instagram/ficha.md: ritmo de 3 posts de feed por semana (terça, quinta, sábado; Reel, carrossel e foto alternados), stories de 3 a 5 dias, 13:30 ou 20:30 hora de Madri, pilares com peso, regras do que pode ser dito, hashtags, como a Kleitiane grava e banco de ideias.
- Planos em content/instagram/semanas/AAAA-MM-DD.md. Primeiro plano: semana do lançamento (30/11), com o Reel «Del diseño a la pieza».
- Tarefa agendada «Nailmetry: plano semanal do Instagram» (app do Claude, toda segunda às 8:00 se o app estiver aberto) gera o plano seguinte; não commita nem posta.

## Instagram: roteiros de vídeo (30/11/2026, aprovado pelo dono)
- Guia da Kleitiane em content/instagram/como-gravar.md: preparar luz, fundo e celular; gravar cada tomada 2 vezes; montar o Reel no próprio app do Instagram; mandar o material sem compressão.
- Skill do projeto .claude/skills/roteiro-video: roteiro em content/instagram/roteiros/AAAA-MM-DD-slug.md e cartão em imagem (layout `roteiro`, 1080 × 1920) para abrir no celular durante a gravação.
- Primeiro roteiro: Reel «Del diseño a la pieza» (gravar 2/12, publicar 3/12). A tarefa de segunda passou a usar a skill para os vídeos de cada semana.

## Instagram: montar posts com material bruto (30/11/2026, aprovado pelo dono)
- Material bruto fora do Git, em «Arquivos e fotos/Instagram/entrada/<data-slug>/»; Reels prontos em «Arquivos e fotos/Instagram/prontos/». Imagens prontas em brand/social/export/.
- Scripts: brand/scripts/insta-foto.mjs (foto bruta → 4:5 enquadrada na peça, --azul leva o fundo ao azul da marca), insta-folha.mjs (folha de contato de um vídeo), insta-reel.mjs (reel.json → MP4 1080 × 1920, 30 fps, sem áudio, textos da marca e capa). Skill do projeto .claude/skills/montar-post.
- render.mjs passou a usar brand/scripts/lib/chrome.mjs (o mesmo Chrome sem janela serve o insta-reel); PNGs conferidos idênticos. build-photos.mjs exporta grade() e box().
- A Kleitiane só sobe o MP4, põe a música e publica; montar no Instagram continua como alternativa no guia. Testado com clipes sintéticos; o primeiro Reel real é o de 2/12.

## Instagram: respostas a comentários e mensagens (30/11/2026, aprovado pelo dono)
- Base de respostas aprovadas em content/instagram/respuestas.md (preço, conteúdo do kit, peças não funcionais, PLA, escolhas, cores, personalização, pedido e PayPal). Itens PENDENTE: medidas das peças, preço e prazo de envio, ilhas e outros países, devolução e fatura; até serem definidos, resposta provisória ou o Gabriel decide.
- Skill do projeto .claude/skills/responder: classifica (pedido, pergunta, conteúdo, apoio, ruído), escreve em espanhol com tradução para revisão, nunca envia e nunca inventa um item pendente.

## Instagram: revisão do mês (30/11/2026, aprovado pelo dono)
- Números do mês em content/instagram/metricas/AAAA-MM.csv (modelo.csv; onde achar cada número no Insights em LEIA-ME.md), ou prints em «Arquivos e fotos/Instagram/metricas/AAAA-MM/». Inclui conversas de WhatsApp vindas do Instagram e pedidos pagos.
- Skill do projeto .claude/skills/revisao-mes: contas por post (múltiplo, salvos e compartilhamentos ÷ alcance, seguidores ÷ alcance), funil alcance → visitas → link → WhatsApp → pedidos, revisão em content/instagram/revisoes/AAAA-MM.md; muda a ficha só com o «sim» do dono.
- Tarefa agendada «Nailmetry: números do mês do Instagram» (dia 1, 9:00) prepara o CSV do mês que fechou com os posts do plano. Primeira revisão de verdade: dezembro de 2026, no começo de janeiro.

## Tamanho das peças (30/11/2026)
- Confirmado pelo dono: as peças são de tamanho grande, para exposição e para ensinar. A frase «tamaño grande» do post 01 do lançamento está liberada; medidas exatas ainda não publicadas.

## Nomes das fresas confirmados (30/11/2026)
- A manicure confirmou os nomes em espanhol do site: Llama, Llama fina, Llama puntiaguda, Llama diamantada, Llama de carburo, corte cruzado, Mazorca, Pino, Bola e Mandril con banda de lija. O carrossel 04 do lançamento está liberado.

## Post 02 do lançamento corrigido (30/11/2026, pedido pelo dono)
- «14 piezas» virou «De 14 a 19 piezas»: o kit básico tem 6 fresas e 4 uñas, mas o configurador permite até 9 fresas e até 6 uñas. Lista com «6 a 9» e «4 a 6», legenda e texto alternativo novos.
- Layout `lista`: título com quebra de linha, lista logo abaixo do texto e coluna de números mais larga quando há intervalos.

## Capas dos destaques refeitas (30/11/2026, pedido pelo dono)
- A versão anterior cortava a foto para encher o 9:16 (na «El kit» sumiam fresas dos lados). Agora o layout `destaque` mostra a foto inteira no meio do story, com as bordas fundidas no azul (máscara vertical e horizontal); opção `zoom` para aproximar (usada na «Pedidos», 1,25). O círculo da capa se ajusta no próprio Instagram.

## País do titular: Espanha (30/11/2026, prévia local)

- A conta PayPal Business da Nailmetry foi criada como conta da Espanha (endereço em Manacor, Illes Balears) e o PayPal não deixa trocar o país. O dono informou que tem NIE espanhol e decidiu, por enquanto, manter a conta e ajustar o site.
- Aviso legal: «País de residencia: Bélgica» → «País: España». Privacidad: «Kleitiane Mancini Lima, España». O endereço completo não vai para o site.
- Teste da fatura n.º 0001 de 1 € pago em 30/11: taxa PayPal 0,38 € (líquido 0,62 €). A transferência dos 0,62 € para o ING deu erro genérico; repetir depois ou na primeira venda.
- A rever: o envio sai da Bélgica (Denderleeuw); dizer isso nas condições de envio quando forem escritas.

## Cores novas das unhas: Bambu PLA Silk+ (06/12/2026, aprovado pelo dono)

- Quatro cores entram junto com as 11 antigas (nenhuma sai): Oro rosa (13206, #BA9594), Azul bebé (13603, #A8C6EE), Champán (13404, #F3CFB2) e Rosa (13207, #F7ADA6). Hex tirados das amostras da loja.
- No configurador ficam depois de Marrón. A resposta de cores do Instagram (`content/instagram/respuestas.md`) cita as quatro «con brillo de seda». A bolinha não mostra o brilho.
- No DM Atelier: Or rose, Bleu bébé, Champagne, Rose, também na lista `COULEURS` do checkout (senão o pagamento recusa a cor).
- Os 3MF de venda das unhas não mudaram (escolha do dono).
- Unha almendra (06/12/2026): tirado o resto de 2 px do tronquinho na linha 552 da imagem; a mesma imagem vai para a Amande do DM Atelier, que ainda tinha o tronquinho. Publicado no commit 2362c3a.

## Linha Estudio Nailmetry no site: seção «Accesorios» (publicada em 08/12/2026, aprovada pelo dono)

- Pedido do dono: publicar a linha de acessórios para a mesa, conforme `docs/estudio-nailmetry-para-o-site.md` (versão final de 07/12). Escolhas do dono nesta sessão: seção na própria página com link «Accesorios» no menu (entre «Monta tu kit» e «Sobre Nailmetry») e os nomes sugeridos.
- O que se vende (preços finais, sem IVA; atualizado em 08/12 pelo briefing de 07/12): Set de escritorio Nailmetry (bandeja com porta-fresas, copo e pote impressos numa peça só, tampa solta) sem logotipo 35 € ou com o logotipo da academia 40 € (ou o nome). Avulsos: Soporte para fresas 12 €, Portapinceles y limas 15 € e Portaalgodón y bastoncillos 12 € (nomes aprovados pelo dono em 08/12). Portapinceles e portaalgodón com o nome ou logotipo da academia na gola: +3 € cada (casinha em cada peça, aparece ao adicionar). Copo, pote e bandeja só dentro do set. Bandeja de ferramentas, suporte do torno e paleta de tips ficam fora até haver foto.
- Seção clara (como «El kit»), depois do configurador: primeiro o set com as duas opções, depois «Las piezas por separado». A foto mostra o logo da Nailmetry e a legenda diz que é só exemplo.
- Com logotipo: aviso para mandar o logo por WhatsApp (SVG ou PNG em alta resolução) e que a equipe confirma antes se dá para imprimir (uma cor, sem traços muito finos). O que acontece se não der continua pendente no briefing.
- Pedido: botão próprio «Pedir solo los accesorios por WhatsApp»; se a cliente também monta um kit, os acessórios entram no resumo do passo 4, no total e na mesma mensagem (`accesorios.js` → `window.nmAccesorios` e evento `nm:accesorios`, lidos pelo `kit.js`).
- Preços em `website/assets/data/precios.json` → `accesorios`. Fotos: `node brand/scripts/build-accesorios.mjs` (lista em `brand/photos/fotos.json` → `accesorios`; miniaturas das fotos de cada peça sozinha: porta-fresas IMG_6307, portapinceles IMG_6321 e portaalgodón IMG_6322, estas duas nas pastas Photo de cada peça em Arquivos para imprimir/Estudio Nailmetry; recorte automático centrado na peça; o tratamento do fundo protege o azul das golas).
- Fotos do set e das miniaturas com as linhas de camada da impressão suavizadas (pedido do dono; leve, só nas superfícies lisas; canelado, frisos e logo intactos).
- Arrumação (pedido do dono, 08/12): uma lista só, sem «Las piezas por separado» nem cartão próprio para o set, porque o portapinceles e o portaalgodón não são peças do set. Ordem: set (com miniatura e as duas opções), portapinceles, portaalgodón, soporte para fresas («el mismo soporte que lleva el set, para usarlo solo»).
- Set com nome ou logotipo da academia: «siempre que se pueda imprimir», com confirmação antes de preparar (pedido do dono, 08/12).
- Cores (decisão do dono, 07/12): outras cores sob consulta pelo WhatsApp, ao mesmo preço, com prévia (imagem) enviada antes de imprimir; em quadro de destaque logo antes do pedido (08/12). Combinações fixas no site ficam para quando os pedidos mostrarem as preferidas.
- Não dito no site: fresas firmes nos furos, prazo, peso, limpeza.

## Acessórios: seletor de cores (publicado em 09/12/2026, commit 07aff9b; pedido do dono)

- Cada acessório tem duas cores: a principal (corpo; hoje Blanco Hueso) e a dos detalhes (linhas, gola, logo, puxador; hoje Azul Oscuro). A cliente escolhe as duas entre as 15 cores de Bambu PLA Matte em estoque e vê as fotos da seção (a grande e as miniaturas) mudarem na hora. As cores valem para todas as peças do pedido; para cores diferentes por peça ou fora da lista, o quadro «¿Otro color?» manda escrever com o pedido.
- Abre nas cores da marca (Blanco Hueso + Azul Oscuro, as das fotos). Atalhos de um toque escolhidos pelo dono: Arena (Bronceado Desierto + Marrón Oscuro), Hielo (Azul Hielo + Azul Marino), Manzana (Verde Manzana + Verde Oscuro). Mesmo preço para qualquer combinação. Aviso «el color en pantalla es aproximado».
- Cores em `website/assets/data/colores-accesorios.json` (hex oficial da Bambu para a bolinha; «tono» medido nas fotos da Bambu para pintar; Bronceado clareado à mão, a foto da Bambu o escurecia). Para tirar uma cor sem estoque, apagar a linha.
- Como pinta: `build-accesorios.mjs` gera, para cada foto, `<id>-mascara.webp` (vermelho = corpo, verde = detalhe) e `website/assets/data/accesorios-mascaras.json` (luminância mediana de cada parte). `accesorios-colores.js` pinta num canvas por cima da foto, mantendo luz e sombra; nas cores da marca o canvas some e fica a foto original. Pranchas de decisão em `docs/cores-acessorios/` (fora do Git).
- As cores entram no resumo do pedido, na mensagem do WhatsApp dos acessórios e no resumo do kit.
- Ajustes de 09/12 (pedido do dono; publicados nos commits 718f7b2 e f87279b, este corrige a pintura da foto grande ao trocar de peça): ao tocar numa peça (miniatura, nome, «Añadir» ou opção do set), a foto grande passa a mostrar essa peça, pintada nas cores escolhidas (fotos `grande-<peça>-600/1200.webp` com máscara, geradas pelo mesmo script). Foto e cores visíveis juntas: no computador a coluna da direita fica presa e a foto encolhe para caber com as 15 bolinhas numa linha; no celular a foto fica presa no alto, menor, enquanto a cliente está nas bolinhas. No celular, tocar na miniatura ou no nome sobe até a foto; tocar em «Añadir» não mexe na tela.

## Prévia do nome ou logo gravado no suporte (publicado em 10/12/2026, commit 253fd67; pedido do dono)

- No «Monta tu kit», com «Quiero el kit personalizado», o suporte mostra o que a cliente digita no lugar do logo da Nailmetry, em Cinzel 700 maiúscula (a fonte do gravado real, `gravar_nome/gravar.py` do DM Atelier), 5 mm de altura e centrado, como na base do pedido Sismy Essence (63 × 5 mm). Nome comprido encolhe até caber em 130 mm.
- Logo opcional: a cliente escolhe a imagem no celular; o site a transforma numa silhueta de uma cor (transparência ou claro/escuro) e a mostra na caixa do logo da Nailmetry. Logo de várias cores (ex.: «p» escuro dentro de quadrado laranja, popzu): onde duas cores se encostam fica uma linha sem gravar, para a letra aparecer como contorno. A imagem não sai do aparelho; o envio continua pelo WhatsApp, com a confirmação de que dá para gravar.
- A prévia aparece no suporte do passo 1 e numa vista do suporte no passo 3, ao lado do campo. Tom do gravado medido no logo da foto (0,5). O gravado da cliente fica centrado na face da frente vista (do degrau dos furos à borda de baixo; `grabado.cara_cy`), não na altura do logo da Nailmetry, que fica um pouco abaixo do meio (pedido do dono). Logo limitado a 60% da altura da face.
- Técnica: `build-configurador.mjs` agora grava também `kit/base-N-lisa.webp` (a base sem logo) e `base.grabado` no `configurador.json` (centro, caixa e tom do logo). As fotos das fresas e das bases com logo não mudaram (o script as regera com outros bytes; foram mantidas as publicadas). Caminho dos STL das fresas atualizado em `brand/photos/fotos.json`. Fonte em `website/assets/fonts/cinzel-grabado.woff` (OFL).
- Não feito (decisão: começar pela base): dedo e acessórios.
- Dedo (10/12, pedido do dono; publicado no commit bc311b1): o mesmo nome ou logo aparece também na foto do dedo do passo 3, abaixo da unha, no lugar do logo da Nailmetry. Base: foto do dedo sem gravado (`Photos/Dedo/Dedo.JPEG`) no enquadramento da foto de exemplo, gerada por `node brand/scripts/build-dedo.mjs` (`dedo-liso-600/1000.webp` e `website/assets/data/dedo.json`: centro e caixa do logo da foto de exemplo, eixo e raio do dedo, tom 0,71). O nome (Cinzel, maiúscula do tamanho do NAILMETRY da foto) ou o logo é desenhado plano e enrolado no cilindro do dedo (comprime e clareia perto das bordas). Sem nome nem logo, volta a foto de exemplo.
- Suporte e dedo são personalizações separadas (10/12, pedido do dono; publicado no commit bc311b1): um só campo de logo e, para cada peça, «Nombre» ou «Logotipo» («Logotipo» desativado até escolher a imagem; ao escolher, as duas peças passam ao logo e a cliente pode voltar uma delas ao nome). As fresas levam sempre o nome. Resumo e WhatsApp dizem o que vai no suporte e no dedo. Preço da personalização não mudou (15 €).

## Prévia do nome ou logo nos acessórios (publicado em 10/12/2026, commit f77436b; pedido do dono)

- Escolhas do dono: fonte **Lora Bold** (a padrão dos modelos do Estudio Nailmetry, `estudio_nailmetry.scad`) e **bloco próprio** na seção Accesorios («Tu nombre o tu logotipo»), que aparece quando há peça personalizada (set con logotipo; portapinceles ou portaalgodón com a casinha marcada) e já vem com o nome e o logo do kit, se a cliente os pôs lá. Para cada peça personalizada: «Nombre» ou «Logotipo».
- Set: o nome ou logo vai na ponta da bandeja, impresso na cor dos detalhes (acompanha a cor escolhida). Golas: em relevo na mesma cor da gola, enrolado no cilindro. A prévia aparece na foto grande da peça (tocar na peça).
- Fotos sem o logo da Nailmetry: `node brand/scripts/build-accesorios-liso.mjs` (depois do build-accesorios) gera `set-liso-*`, `grande-portapinceles-liso-*`, `grande-portaalgodon-liso-*` (+ `-liso-mascara.webp`) e `assets/data/accesorios-grabado.json`. As fotos publicadas não mudam. Fonte em `assets/fonts/lora-bold-grabado.woff` (OFL).
- Pedido: «Set de escritorio Nailmetry con el nombre de mi academia / con mi logotipo», «… con mi logotipo», «Nombre para grabar: …» e aviso de envio do logo. Preços iguais (set 40 €, +3 € por peça).
- Ajustes de 10/12 (pedido do dono, prévia local): (1) o **alto relevo** (na cor da peça, com luz na borda de cima e sombra na de baixo) é só nas **golas dos acessórios** (portapinceles e portaalgodón). O dedo e o suporte do kit continuam **cortados** (baixo relevo, traços mais escuros), como antes; o suporte agora é gerado num canvas (base lisa + traços escurecidos) e entra como imagem. (2) A prévia nos acessórios aparece também nas peças personalizáveis que ainda não estão no pedido; nas que estão no pedido sem personalização, fica a foto normal. Nome na gola um pouco menor (a gola é baixa).
- Set «Sin logotipo» (10/12, pedido do dono, prévia local): a foto grande do set mostra a ponta da bandeja lisa (foto sem logo). Com «Con el nombre o el logotipo» e nada digitado, continua o logo da Nailmetry; com nome ou logo da cliente, a prévia dela.
- Nome nas hastes das fresas (11/12, pedido do dono; publicado no commit 64c076c): as fresas levam sempre o nome quando o kit é personalizado (regra mantida); a prévia do suporte no passo 1 agora mostra o nome em cada haste, gravado cortado, Cinzel maiúscula de 3,5 mm, lido de baixo para cima, a partir de 5 mm acima do suporte, até 44 mm (como no pedido Sismy Essence).
- Correção (11/12, publicada no commit f7ede03): as fotos das fresas do configurador têm «NAILMETRY» gravado na haste, e o nome da cliente aparecia por cima dele (no ar desde 64c076c). Agora, com o nome digitado, cada fresa troca para uma versão com a haste lisa (`kit/<id>-lisa.webp`), feita a partir das fotos das mesmas fresas do kit sem logo (as do DM Atelier, `foto_lisa` em `fotos.json`): `LISAS=1 node brand/scripts/build-configurador.mjs` (recorte com a mesma escala do STL, em `brand/photos/_fresas-lisas/`, fora do site) e `node brand/scripts/build-fresas-lisas.mjs` (ajusta ao tamanho exato). Sem nome, as fresas continuam com NAILMETRY. Caminho das fotos do DM Atelier acrescentado em `origens`.

## Soporte para torno e paleta para tips no site (publicado em 13/12/2026, commit 51f9304)

- Preços aprovados pelo dono em 13/12 (os de 07/12, com o +3 € das peças): **Soporte para torno 20 €, 23 € com o nome ou logo da academia** (delante); **Paleta para tips y gel 12 €, 15 € com o nome ou logo** (junto al bote).
- Custo de base (fatiamento do `Suporte_torno_e_paleta_Nailmetry.3mf` de 12/12 pela CLI do Bambu Studio, fórmula do FilamentFlow, PLA Matte 10,94 €/kg): suporte com logo 5 h 28 e 208 g, ~5,00 €; paleta com apoio do pincel 2 h 45 e 82 g, ~3,10 €. O liso do kit (`suporte_torno_liso.3mf`, 4 h 48 e 175 g) dá ~4,50 €.
- O dono confirmou que o suporte foi testado no torno O·NAIL Pro Max: o site diz «Hecho para el torno O·NAIL Pro Max» e pede para escrever antes quem tem outro torno.
- Fotos: HEIC em `Estudio Nailmetry/Suporte do torno/Photo` (IMG_6461) e `Paleta de tips/Photo` (IMG_6468); `build-accesorios.mjs` agora lê HEIC pelo ffmpeg. Prévia do gravado como no set (tipo color, cor dos detalhes); na frente do suporte, o logo é apagado linha a linha (`modo 'linha'` em `build-accesorios-liso.mjs`), por causa da sombra do degrau.
- Seletor de cores: corpo + detalhes (logo e as letras D/E da paleta).
- Calhas da paleta: **D e I** (derecha, izquierda), decisão do dono em 13/12. Antes eram D e E (português). Mudança em `_projeto/paleta_tips_Nailmetry.scad` (`left_label = "I"`); STLs e `Paleta de tips/Paleta_tips_Nailmetry.3mf` regerados por `torno_paleta_NM.py` (só a parte da paleta). No `Suporte_torno_e_paleta_Nailmetry.3mf` (salvo pelo dono no Bambu Studio em 12/12), só as malhas da paleta foram trocadas, para manter os ajustes dele; fatiado: placa 1 5 h 28 / 208 g (igual), placa 2 2 h 44 / 82 g. Versões anteriores em `_backups` (sufixo `_antes_I_13dez`). No site (pedido do dono, publicado no commit 798ccca): as fotos da paleta foram retocadas por `brand/scripts/retoca-paleta-di.mjs` (o E sai e entra um I feito com a haste do D da própria foto, também nas fotos lisas, na miniatura e nas máscaras), e o texto diz «marcados con D (derecha) e I (izquierda)». As fotos originais continuam com o E.

## Medidas das peças no site (16/12/2026)

- Pedido do dono: mostrar o tamanho de tudo o que se vende. Medidas tiradas dos 3MF/STL na escala de impressão; tabela completa em `docs/medidas-produtos.md`.
- «El kit»: medida embaixo da descrição de cada peça (soporte 166 a 244 × 44 × 24; dedo 122 × 144 × 199; uñas ~95 de largura, 131 a 253 de comprimento; fresas 118 a 172; limas 198 × 31) e a nota de que a medida é a do modelo 3D.
- Configurador: comprimento de cada fresa embaixo do nome (`largo_mm` em `brand/photos/fotos.json`, escrito por `sync-fresas.mjs`).
- Accesorios corrigidos pelos arquivos atuais: set 109 de alto (era 106), soporte para fresas 57 × 87 × 23 (era 56 × 87 × 22), paleta 193 × 100 (era 192 × 99).
- As limas: o modelo tem 280 × 44 mm, mas o `Lixas.3mf` reduz a 70,7%: a lima impressa tem 198 × 31. Espessura não publicada (conferir na peça pronta).

## Fresas numeradas no configurador (publicado em 18/12/2026, commit ec706a2; pedido do dono)

- Pedido do dono: numerar as fresas de «Monta tu kit» para facilitar a escolha pelas clientes (ex.: «la 1, la 4 y la 6»).
- Número fixo na ordem da grade, antes do nome: 1. Llama, 2. Llama fina, 3. Llama puntiaguda, 4. Llama diamantada, 5. Llama de carburo, corte cruzado, 6. Mazorca, 7. Pino, 8. Bola, 9. Mandril con banda de lija. Gerado por `brand/scripts/sync-fresas.mjs` (atributo `data-num`).
- A mensagem do WhatsApp lista as fresas com esse número (antes numerava pela ordem no suporte).
- O selo no canto da fresa escolhida passou a ser um visto (✓) em vez da ordem no suporte, para não haver dois números diferentes na mesma fresa.
- Nota para o Instagram: `content/instagram/novedades-site/2026-12-18-fresas-numeradas.md`.
