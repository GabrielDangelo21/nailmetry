# Ficha do Instagram @nail.metry

Base para o plano semanal (toda segunda), roteiros, legendas e respostas. Atualizada em 30/11/2026.
Brand Master: `NAILMETRY_BRAND_MASTER.md` (§3.2 tom de voz, §9 redes). Decisões: `docs/DECISIONS.md`.

## Quem faz o quê

- **Gabriel (dono):** revisa todo texto antes de sair. Escreve em português com o Claude; o público lê em espanhol.
- **Kleitiane:** grava os vídeos no celular e posta. Não edita vídeo: os roteiros devem dar tomadas prontas, sem cortes difíceis.
- **Claude:** só rascunhos. Nunca posta, comenta, segue nem manda mensagem pela conta (viola os termos do Instagram).

## Público e idioma

- Formadoras de uñas, academias e profissionais que dão cursos e workshops, na Espanha.
- Castelhano da Espanha, tratamento por «tú». Termos do setor: fresas, torno de uñas, limas, formas (almendra, squoval…). Evitar anglicismos e misturas como «educación nail».
- Frases curtas, sem superlativos, sem promessas que não dá para provar.

## Ritmo (iniciantes: pouco e constante)

- **Feed:** 3 posts por semana: **terça, quinta e sábado**. Um Reel, um carrossel e um post de foto, alternando.
- **Stories:** 3 a 5 dias por semana, de 3 a 5 quadros. Um dia com enquete ou caixa de pergunta.
- **Horário:** 13:30 ou 20:30, hora de Madri (a mesma da Bélgica).
- Na semana em que algo não sair, não compensar com post às pressas: seguir o plano na semana seguinte.

## Pilares (do Brand Master) e peso no mês

| Pilar | Peso | Exemplos |
|---|---|---|
| Educação | 35% | diferença entre formas; para que serve cada fresa; como explicar o ápice com o dedo |
| Produto | 25% | uma peça de perto; o que vem no kit; cores das unhas |
| Bastidores | 20% | impressora imprimindo; pintura de uma unha; montagem e embalagem de um pedido |
| Personalização | 15% | gravação do nome; kit de uma academia (só com autorização) |
| Comunidade | 5% | perguntas das seguidoras; casos reais autorizados |

## Chamadas (uma por post)

- «Monta tu kit en el enlace de la bio.»
- «Escríbenos por WhatsApp» (botão do perfil).
- Pergunta para comentar («¿Qué forma piden más tus alumnas?»).
- Link nunca no texto da legenda: «enlace en la bio».

## Hashtags (3 a 5, na última linha)

Sempre `#nailmetry`. Escolher 2 a 4 entre: `#formaciondeuñas` `#cursodeuñas` `#formadoradeuñas` `#academiadeuñas` `#manicuraprofesional` `#fresasdeuñas` `#tornodeuñas` `#formasdeuñas` `#kitdeuñas` `#uñasalmendra`.

## Regras do que pode ser dito

- Preços do `website/assets/data/precios.json` (kit 50 €, fresa ou uña extra 5 €, cores 10 €, personalização 15 €).
- As peças são **modelos de demonstração, não ferramentas funcionais**. Dizer isso sempre que o post puder dar a entender o contrário.
- Feitas pieza a pieza em impressão 3D, em PLA.
- São de tamanho grande, para exposição e para ensinar (confirmado pelo dono em 30/11/2026). Fresas: entre 12 e 17 cm de altura, cerca de 5 vezes o tamanho real, haste de 1,2 cm (aprovado em 02/12/2026; detalhe em respuestas.md). Medidas do dedo, das unhas e do suporte ainda não publicadas.
- Sem depoimentos, números de clientes ou casos inventados. Depoimento só real e autorizado.
- Sem prazo de envio nem preço de envio enquanto não estiverem definidos (pendente do projeto).
- Nomes das fresas: os do site, confirmados pela manicure em 30/11/2026.
- Nada de emoji no título, degradê neon, frases genéricas de IA ou setas decorativas.

## Material disponível

- Fotos tratadas: `brand/social/fotos/` (kit montado, kit com 8 fresas, soporte vazio, dedo gravado, limas, 9 fresas em detalhe, 6 unhas).
- Originais: `Arquivos e fotos/Photos/` (fora do Git).
- Modelos de post: `brand/social/posts.json` → `node brand/scripts/render.mjs social <prefixo>`. Layouts: `foto`, `lista`, `educativo`, `carrusel`, `portada`, `story`, `reel`, `destaque`.
- Falta (pedir à Kleitiane quando o plano precisar): kit numa mesa de aula; mãos usando as peças; impressora imprimindo; unha sendo pintada; pedido sendo embalado.

## Como a Kleitiane grava

Guia completo (preparar, gravar, montar o Reel no próprio Instagram, mandar o material): `como-gravar.md`. Roteiros em `roteiros/`, feitos com a skill `.claude/skills/roteiro-video`, cada um com um cartão em imagem para o celular.


- Celular na vertical, 4K ou 1080p, 30 fps. Luz de janela de lado, sem flash.
- Fundo: o mesmo pano ou cartolina azul-marinho escuro das fotos.
- Tomadas de 3 a 6 s, câmera parada (apoiada ou num tripé). Gravar cada tomada 2 vezes.
- Sem fala obrigatória: o texto vai na tela ou na legenda. Música escolhida no próprio Instagram.

## Banco de ideias (o plano de segunda tira daqui e risca o que usou)

1. Reel: «Del diseño a la pieza», a impressora imprimindo uma fresa, em 4 tomadas. (usada em 03/12)
2. Carrossel: «Almendra o squoval: cómo explicarlo», as duas unhas lado a lado.
3. Reel: montar o kit no soporte, fresa por fresa (ASMR, sem fala). (usada em 10/12)
4. Foto: a cor de uma unha pintada, com as 15 cores disponíveis nos stories (11 pintadas + 4 com brilho de seda, ver respuestas.md).
5. Carrossel: «Qué incluye el kit», uma peça por lâmina.
6. Reel: gravação do nome de uma academia (com nome fictício claro, «Tu academia»).
7. Carrossel: «3 formas de usar el dedo en clase» (validar com a manicure).
8. Stories: enquete «¿Qué fresa te cuesta más explicar?» (usada em 05/12)
9. Reel: pintar uma unha da cor pedida, do branco ao final.
10. Foto: uma fresa de perto, com a pergunta «¿Sabes cuál es?» (resposta nos stories). (usada em 08/12)
11. Carrossel: «Cómo pedir tu kit», os 4 passos do configurador com capturas do site.
12. Reel: embalar um pedido (quando houver o primeiro).
13. Carrossel: «Llama, llama fina, llama puntiaguda: las diferencias». (usada em 12/12)
14. Stories: caixa de pergunta «Pregúntanos lo que quieras sobre el kit». (usada em 12/12)
