---
name: roteiro-video
description: Escreve o roteiro de um vídeo (Reel ou story) da Nailmetry para a Kleitiane gravar no celular e montar no próprio Instagram, com tomadas descritas, texto na tela em espanhol, legenda e um cartão em imagem para abrir no celular. Use quando pedirem roteiro, vídeo, Reel, o que gravar ou lista de tomadas para a Nailmetry, e no plano semanal sempre que houver vídeo.
---

# Roteiro de vídeo da Nailmetry

Quem grava é a Kleitiane, no celular, sem programa de edição: ela corta, põe texto e música no próprio Instagram. O Gabriel revisa. Instruções para ela em português do Brasil; tudo o que aparece ao público em castelhano da Espanha, com «tú».

## Antes de escrever

- Leia `content/instagram/ficha.md` (regras, pilares, hashtags, material disponível) e `content/instagram/como-gravar.md` (o que ela já sabe fazer: o roteiro não repete o guia, só remete a ele).
- Confira se o vídeo precisa de algo que ainda não existe (uma peça impressa, um pedido real, uma cor). Se precisar, diga quem prepara e quando, em uma linha no topo.

## Regras do roteiro

- **3 a 6 tomadas**, de 3 a 6 s cada; vídeo total de 15 a 30 s.
- Cada tomada: **o que aparece**, **duração**, **de onde a câmera olha** (de cima, de frente, de lado, bem perto) e **o que a mão faz**. Escreva de forma que dê para gravar sem perguntar nada.
- Câmera sempre parada (apoiada). Movimento só da mão ou da peça. Nada de zoom, giro de câmera ou transições.
- Tomada 1 é o gancho: algo acontecendo já no primeiro segundo (a peça se mexendo, a mão entrando). Nunca o logo parado.
- A última tomada mostra o kit ou a peça inteira, parada, e serve de capa.
- **Texto na tela:** uma frase por tomada, de no máximo 6 palavras, em espanhol. A última leva a chamada («Monta tu kit», e embaixo «Enlace en la bio»).
- **Sem fala**, a não ser que o pedido diga o contrário.
- Peças são modelos de demonstração: nada que sugira que lixam ou cortam de verdade.
- Sem depoimento, número ou caso inventado. Nomes de fresas só os do site.

## Entrega

1. Arquivo `content/instagram/roteiros/AAAA-MM-DD-slug.md` (data da gravação), com:
   - título, dia da gravação e dia da publicação (do plano semanal);
   - o que preparar antes (peças, impressão, cores);
   - tabela de tomadas: #, tomada, duração, câmera, texto na tela;
   - capa (qual tomada) e música (só o clima, ex.: «instrumental calma»);
   - legenda em espanhol (primeira linha até 125 caracteres, 2 a 4 parágrafos curtos, uma chamada, 3 a 5 hashtags da ficha no fim, no máximo 1 emoji e nunca no começo) e texto alternativo.
2. **Cartão em imagem** para a Kleitiane abrir no celular ou receber pelo WhatsApp: acrescente em `brand/social/posts.json` um item `{"id": "roteiro-AAAAMMDD-slug", "layout": "roteiro", "titulo": "...", "texto": "Gravar quarta 2/12, publicar quinta 3/12 às 20:30", "tomadas": [["1", "tomada", "4 s", "câmera", "texto na tela"], ...]}` e rode `node brand/scripts/render.mjs social roteiro-AAAAMMDD` na raiz do projeto. O PNG sai em `brand/social/export/`. Tomadas no cartão em português, texto na tela em espanhol entre aspas.
3. Confira o PNG (abra a imagem): nada cortado, tudo legível, a última tomada acima da faixa azul do rodapé. Com 6 tomadas, encurte as descrições para uma linha.
4. Resposta curta: o caminho do roteiro e do cartão, o que preparar antes e quem faz. Nada de commit sem o Gabriel aprovar.
