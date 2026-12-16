# Estado do projeto Nailmetry

Atualizado em 16/12/2026. Resumo curto; o histórico completo está em `docs/DECISIONS.md`.

## Feito
- Identidade da marca aprovada (logotipo A; navy, champagne, marfim; Montserrat + Manrope).
- Site no ar em https://nailmetry.netlify.app (último commit publicado: 798ccca, 13/12):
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
  - Aviso legal e Privacidad com titular Kleitiane, país España.
- PayPal Business funcionando de ponta a ponta: fatura, pagamento e retirada para o ING
  (taxa real: 0,35 € + 2,9%).
- Primeira venda em 03/12: kit Sismy Essence, 75 € + 5 € de envio, registrada no FilamentFlow.
- Instagram @nail.metry: 9 posts de lançamento e 5 destaques postados (30/11); skills de plano
  semanal, roteiro, montar post, respostas e revisão do mês.
- Posts dos acessórios aprovados e commitados: um por peça (08 a 13/12) e o carrossel (15/12), já
  com «Elige tus colores en la web».
- Unha natural do kit alargada (versão D, 03/12) no arquivo de venda.

## Em andamento
- Reel «Elige tus colores» aprovado para qui 17/12 (pasta `prontos/acessorios/06`).
- Reels «Tu academia» (pronto) e «Del diseño a la pieza» ainda não postados.
- Impressão de uma unha natural inteira para confirmar que não solta mais do dedo.
- Teste dos furos do porta-fresas com fresas reais.
- Sem commit na pasta: `.claude/launch.json`, `docs/DECISIONS.md` (hashes das últimas publicações),
  `brand/photos/_fresas-lisas/` (intermediários das fresas lisas, gerados por script),
  `content/instagram/novedades-site/`, `docs/cores-acessorios/` e
  `docs/estudio-nailmetry-para-o-site.md` (tem custos internos: não versionar como está).

## Pendente
- Envio: entrega em ponto de recolha ou em casa, preço fixo ou calculado, ilhas, outros países,
  prazo de produção. Depois disso, pôr o envio no site e nas condições de venda (o pacote sai da
  Bélgica). Referência: Mondial Relay, ponto de recolha, 7,90 € (cerca de 1,25 kg).
- Política de devolução e troca.
- Respostas PENDENTE em `content/instagram/respuestas.md`: medidas do dedo, das unhas e do
  suporte, envio e prazo, devolução, fatura.
- Confirmar o limite de 16 caracteres do nome gravado e o nome «cuadrada afilada».
- Planilha de custos: pintura, personalização (com o dedo gravado) e embalagem.
- Registro da atividade (BCE) antes de pensar em Stripe ou IVA.
- Acessórios sem foto ainda: bandeja de ferramentas.
- Paleta de tips: calhas D e I (13/12) nos arquivos de impressão e no site (fotos retocadas; as originais ainda têm o E).
- Trocar o desenho da primeira tela do site por foto; dar nome às fotos IMG_6136 a 6139 do dedo.
- Carrosséis 04 e 06 do lançamento sem texto alternativo (corrigir pelo celular).

## Decisões
- Site escuro; textos para a cliente em es-ES; fotos reais; sem Google Fonts nem scripts externos.
- Conta PayPal da Espanha mantida por enquanto (há NIE); o site diz España.
- Venda direta, sem IVA. Vendas e custos de cada pedido no FilamentFlow, com a marca «Nailmetry»,
  ligadas às impressões; o preço do produto fica separado do envio cobrado e do pago.
- Acessórios: mesmo preço em qualquer cor; abre em Hueso + Azul Oscuro; logo da cliente só depois
  de confirmar que dá para imprimir.
- Instagram: só rascunhos; o preço aparece no post (com «Desde» quando há personalização); sem Natal.
- Toda novidade do site gera uma nota em `content/instagram/novedades-site/`.
- Arquivos do kit sem logo numa cópia única em `G:\3D\Arquivos de impressão\Kit manicure (venda)`.
