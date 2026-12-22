# Estado do projeto Nailmetry

Atualizado em 22/12/2026. Resumo curto; o histórico completo está em `docs/DECISIONS.md`.

## Feito
- Identidade da marca aprovada (logotipo A; navy, champagne, marfim; Montserrat + Manrope).
- Site no ar em https://nailmetry.netlify.app (último commit publicado: ec706a2, 18/12):
  - configurador «Monta tu kit»: 6 a 9 fresas, 4 a 6 unhas com cor, nome gravado, resumo e WhatsApp;
  - preços: kit 50 €, fresa ou unha extra 5 €, cores 10 €, personalização 15 €;
  - Accesorios (08/12): set 35/40 €, soporte para fresas 12 €, portapinceles 15/18 €,
    portaalgodón 12/15 €;
  - seletor de cores dos acessórios (09/12): 15 cores PLA Matte, corpo e detalhes, foto grande da
    peça tocada;
  - prévia do gravado (10 e 11/12): nome em Cinzel ou logo da cliente em uma cor, no suporte e no dedo (cortado), escolhendo nome ou logo para cada peça; nome também nas hastes das fresas, que trocam para a foto de haste lisa (fotos do kit sem logo do DM Atelier) quando há nome;
  - soporte para torno 20/23 € e paleta para tips 12/15 € (13/12), com cores e prévia do nome;
  - prévia do nome ou logo nos acessórios (10/12): Lora Bold; set na cor dos detalhes (ou ponta lisa com «Sin logotipo»), golas em alto relevo;
  - medidas de cada peça do kit, de cada fresa e dos acessórios (16/12, tabela em `docs/medidas-produtos.md`);
  - fresas numeradas de 1 a 9 no configurador e na mensagem do WhatsApp, com visto (✓) na escolhida (18/12, commit ec706a2);
  - Aviso legal e Privacidad com titular Kleitiane, país España.
- Catálogo do kit em PDF para o WhatsApp (19/12, commit ac4f788): `brand/catalogo/Nailmetry-catalogo.pdf`, gerado por
  `brand/scripts/build-catalogo.mjs`.
- PayPal Business funcionando de ponta a ponta: fatura, pagamento e retirada para o ING
  (taxa real: 0,35 € + 2,9%).
- Primeira venda em 03/12. Pedidos no CRM local (`G:\Programacao\CRM`, localhost:4180) desde 06/12.
- **Situação de cada cliente: `Arquivos e fotos/Pedidos/ESTADO-PEDIDOS.md`** (fora do Git). Este repositório é público:
  não escreva aqui nomes de clientes, preços combinados nem pagamentos.
- Regra de resfriamento das fresas (20/12): camada mínima 15 s e até 2 mm/s, conferida por `resfriamento.py`; já no
  `montar.py`, no `montar_juntas.py` e no arquivo do Kit comum. Script base das limas com nome: `montar_limas.py`.
- Instagram @nail.metry: 9 posts de lançamento e 5 destaques postados (30/11); skills de plano
  semanal, roteiro, montar post, respostas e revisão do mês.
- Posts dos acessórios aprovados e commitados: um por peça (08 a 13/12) e o carrossel (15/12), já
  com «Elige tus colores en la web».
- Reels do kit didáctico (18/12) e «Tu nombre en el soporte» (19/12) publicados com os stories e conferidos na web.
- Catálogo em PDF para mandar pelo WhatsApp (aprovado em 19/12, commit ac4f788): `brand/catalogo/Nailmetry-catalogo.pdf`,
  7 páginas para celular, com as fresas 1 a 12 e as unhas. Refazer com `node brand/scripts/build-catalogo.mjs --png` (ver o README da pasta).
- Unha natural do kit alargada (versão D, 03/12) no arquivo de venda.

## Em andamento
- Fresa 3 (llama puntiaguda): os últimos ~7 mm da ponta ainda esfriam pouco; imprimir com outra peça na placa.
- Fotos do kit completo: roteiro para a Kleitiane (`content/instagram/roteiros/2026-12-16-foto-kit-completo.md`,
  cartão em `brand/social/export/`). Até lá, montagem em escala real com as fotos de cada peça em
  `Arquivos e fotos/Photos/Kit completo (montagem)/` (não é foto única).
- Teste dos fios do Silk+ (A 230 °C, B 220 °C) em `Brocas e base/_teste_fios`: falta imprimir.
- Teste das brocas 02 e 06 com haste maciça e anel solto: imprimir e testar.
- Reel «Elige tus colores» aprovado para qui 17/12 (pasta `prontos/acessorios/06`).
- Instagram durante a viagem do Gabriel (22/12), pastas em `Arquivos e fotos/Instagram/prontos/`:
  - Reel «Tu logotipo en tus accesorios» de 22/12 (`acessorios/09`): pronto; na conferência de 22/12 ainda não estava no perfil;
  - carrossel das três llamas (qua 23/12) e foto «¿Sabes cuál es?» (sáb 26/12), 13h30: prontos para agendar no app;
  - stories feitos na hora, pelo `stories.txt` de cada pasta; a resposta do quiz sai no dom 27/12 (só se o quiz tiver saído).
- Reel «Montar el kit» e fotos do kit completo: gravação prevista para 22/12, posts na semana de 28/12; se não gravaram, remarcar.
- Reels «Tu academia» (pronto) e «Del diseño a la pieza» ainda não postados.
- Impressão de uma unha natural inteira para confirmar que não solta mais do dedo.
- Teste dos furos do porta-fresas com fresas reais.
- Sem commit na pasta: `.claude/launch.json`, `brand/photos/_fresas-lisas/` (intermediários),
  `ficha.md`, o roteiro de 09/12, as semanas de 14 e 21/12 e o carrossel «llamas» de 23/12 (sessões do Instagram),
  notas antigas de `content/instagram/novedades-site/`, o roteiro e o cartão da foto do kit (`posts.json`), `docs/cores-acessorios/` e
  `docs/estudio-nailmetry-para-o-site.md` (tem custos internos: não versionar como está).

## Pendente
- Envio: entrega em ponto de recolha ou em casa, preço fixo ou calculado, ilhas, outros países,
  prazo de produção. Depois disso, pôr o envio no site e nas condições de venda (o pacote sai da
  Bélgica). Referência: Mondial Relay, ponto de recolha, 7,90 € (cerca de 1,25 kg).
- Política de devolução e troca.
- Respostas PENDENTE em `content/instagram/respuestas.md`: envio e prazo, devolução, fatura. As medidas já
  estão em `docs/medidas-produtos.md` e no site; falta só a espessura das limas (medir com paquímetro).
- Confirmar o limite de 16 caracteres do nome gravado e o nome «cuadrada afilada».
- Planilha de custos: pintura, personalização (com o dedo gravado) e embalagem.
- Registro da atividade (BCE) antes de pensar em Stripe ou IVA.
- Acessórios sem foto ainda: bandeja de ferramentas.
- Paleta de tips: calhas D e I (13/12) nos arquivos de impressão e no site (fotos retocadas; as originais ainda têm o E).
- Catálogo: trocar as imagens 3D das fresas 10 a 12 por fotos reais e confirmar os nomes delas com uma manicure.
- Fresas 10 a 12 fora do site (só no catálogo). A foto da fresa 5 no site corta a ponta (`fresas/09-llama-carburo-…`).
- Trocar o desenho da primeira tela do site por foto; dar nome às fotos IMG_6136 a 6139 do dedo.
- Carrosséis 04 e 06 do lançamento sem texto alternativo (corrigir pelo celular).

## Decisões
- Site escuro; textos para a cliente em es-ES; fotos reais; sem Google Fonts nem scripts externos.
- Conta PayPal da Espanha mantida por enquanto (há NIE); o site diz España.
- Venda direta, sem IVA. Pedidos e vendas no CRM local; impressões e custo real no FilamentFlow, ligados
  ao pedido. Produto separado do envio cobrado e do pago. Venda sem PayPal (transferência) não paga taxa.
- Acessórios: mesmo preço em qualquer cor; abre em Hueso + Azul Oscuro; logo da cliente só depois
  de confirmar que dá para imprimir.
- Instagram: só rascunhos; o preço aparece no post (com «Desde» quando há personalização); sem Natal.
- Toda novidade do site gera uma nota em `content/instagram/novedades-site/`.
- Arquivos do kit sem logo numa cópia única em `G:\3D\Arquivos de impressão\Kit manicure (venda)`.
