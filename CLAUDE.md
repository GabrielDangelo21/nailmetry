# Nailmetry

No início, leia o `ESTADO.md`. Quando eu disser "fechar", atualize o `ESTADO.md` de forma resumida
e me avise que posso arquivar.
O repositório é público: a situação dos pedidos (nomes, preços, pagamentos) fica só em
`Arquivos e fotos/Pedidos/ESTADO-PEDIDOS.md`, fora do Git. Leia e atualize esse arquivo junto com o `ESTADO.md`.

## O projeto
- Marca de kits didáticos impressos em 3D (fresas de demonstração, soporte, dedo, unhas, limas) para
  formadoras e academias de unhas na Espanha, mais a linha de acessórios «Estudio Nailmetry».
- Site em castelhano da Espanha: https://nailmetry.netlify.app (configurador «Monta tu kit»,
  Accesorios com seletor de cores, pedido pelo WhatsApp, pagamento por fatura PayPal).
- Instagram @nail.metry: textos em es-ES; o Gabriel revisa, a Kleitiane grava e posta.
- Titular e conta PayPal: Kleitiane Mancini Lima (país España no site). Venda direta, sem IVA.
- Fala comigo em português do Brasil; o que a cliente lê, em espanhol da Espanha.

## Onde fica cada coisa
- `website/`: o site publicado (HTML, CSS, JS, `assets/data/precios.json` e as cores).
- `brand/`: identidade, scripts (`brand/scripts/`), posts (`brand/social/posts.json`).
- `content/instagram/`: ficha, planos da semana, roteiros, respostas, novidades do site.
- `docs/DECISIONS.md`: histórico das decisões. `NAILMETRY_BRAND_MASTER.md`: brief da marca.
- Fora do Git: `Arquivos e fotos/` (fotos e arquivos de impressão) e `privado/` (custos).
- Arquivos de impressão do kit sem logo: `G:\3D\Arquivos de impressão\Kit manicure (venda)`.
- Vendas e custos de impressão: FilamentFlow (`G:\Programacao\AppFilamentos`), marca «Nailmetry».

## Como publicar
- O Netlify publica a pasta `website/` a cada push na `main` (sem build). Push = publicar.
- Prévia local: `npm run preview:site` (porta 4174) ou `npm run preview` para `brand/` (4173).
- Posts: `npm run brand:social`; fotos e configurador pelos scripts de `brand/scripts/`
  (ordem em `website/assets/img/README.md`).
- Antes de propor publicar: prévia em 375 px e no desktop, com capturas.
- Commit e push juntos, só depois de o Gabriel aprovar a prévia.
- Depois do push, confira no endereço real (hash dos assets, elementos novos, console sem erros
  com a CSP do `netlify.toml`).
- Registre o que foi publicado em `docs/DECISIONS.md` e no `ESTADO.md`.

## Regras fixas
- Nunca publique sem aprovação do Gabriel. Nunca deixe commit sem push num trabalho aprovado.
- Nunca poste, comente, siga nem mande mensagem pela conta do Instagram: só rascunhos.
- Nunca publique `privado/` (custos) nem o endereço pessoal de ninguém.
- Nada de depoimentos, números ou medidas inventados. Itens marcados PENDENTE em
  `content/instagram/respuestas.md` não são respondidos sozinhos.
- Site escuro aprovado: não voltar ao claro sem pedido. Identidade fixa: navy #151F2B,
  champagne #C9AA83, marfim #F4F1EB, slate #9BA6B2; Montserrat + Manrope servidas pelo site.
- Sem Google Fonts nem scripts externos (a CSP bloqueia). Contraste AA, foco visível, toque 44 px.
- Fotos reais das peças; nada de cara de IA (degradê neon, emojis em títulos, cards iguais).
- Ao modelar peça ou montar 3MF: pergunte o filamento e a cor de cada parte antes.
- Placa com broca (uma ou várias): cada camada precisa de pelo menos 12 s para esfriar. Use camada mínima 15 s e
  velocidade mínima 2 mm/s (`gravar_nome\resfriamento.py`; o `montar.py` e o `montar_juntas.py` já aplicam) e,
  depois de fatiar, confira com `python resfriamento.py arquivo_fatiado.3mf`. Regra do Gabriel, 20/12/2026.

## Novidade no site → nota para os posts do Instagram
Sempre que algo novo entrar no site (seção, produto, preço, foto ou texto que a cliente vê), escreva
`content/instagram/novedades-site/AAAA-MM-DD-<assunto>.md` no mesmo trabalho, seguindo o
`README.md` dessa pasta. Os posts do Instagram são feitos numa sessão separada, que parte desse arquivo.
Regra do dono, 08/12/2026.
