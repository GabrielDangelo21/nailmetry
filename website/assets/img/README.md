# Fotos do site

Tudo nesta pasta é gerado por scripts a partir das fotos originais (pasta `Arquivos e fotos/Photos/` do projeto, fora do Git),
listadas em `brand/photos/fotos.json`. Não edite à mão: troque a foto no JSON e rode, na ordem:

```
node brand/scripts/build-photos.mjs        # galeria, detalhes, kit montado, miniaturas
node brand/scripts/build-configurador.mjs  # recortes em escala real para o suporte (+ assets/data/configurador.json)
node brand/scripts/sync-fresas.mjs         # botões das fresas em index.html
node brand/scripts/build-consulta-fresas.mjs  # imagem para validar os nomes (brand/consulta)
```

| Arquivo | Onde aparece |
|---|---|
| `kit-montado-600/1200.webp` | Seção «El kit», à direita da lista |
| `kit/mini-*.webp` | Miniaturas na lista do kit |
| `fresas/<id>-detalle-600.webp` | Botões das fresas no configurador |
| `kit/base-*.webp`, `kit/<id>.webp` | Suporte do configurador (recortes sem fundo, em escala real) |
| `unas/<forma>.webp` | Unhas do configurador: imagens brancas (do DM Atelier, do dono) tingidas pelo CSS |
| `fresas/<id>-600/1200.webp`, `soporte-*.webp` | Ainda não usados |

Fotos HEIC do iPhone saem em 3024 × 4032; as baixadas do iCloud vêm em 1536 × 2048 e também servem,
porque os scripts usam a largura real de cada foto e a escala das fresas vem do comprimento do STL.

## Accesorios (linha Estudio Nailmetry)

`node brand/scripts/build-accesorios.mjs` gera `accesorios/set-*.webp` (foto da seção) e `accesorios/mini-*.webp` (miniaturas das fotos de cada peça, recorte automático). Recortes em
`brand/photos/fotos.json` → `accesorios`. O fundo quase preto vai para o azul da marca com um tratamento próprio
(o `grade()` das fresas deixava manchas nestas fotos). Miniaturas atuais: `mini-soporte-fresas`, `mini-portapinceles`, `mini-portaalgodon`.
Máscaras do seletor de cores: `accesorios/<id>-mascara.webp` (vermelho = corpo, verde = detalhes), geradas pelo mesmo script.
Dedo liso (prévia do gravado no dedo): `node brand/scripts/build-dedo.mjs` gera `dedo-liso-600/1000.webp` a partir de `Photos/Dedo/Dedo.JPEG`, no enquadramento de `dedo-grabado-*.webp`, e `assets/data/dedo.json`.
Acessórios sem o logo da Nailmetry (prévia do nome ou logo da cliente): `node brand/scripts/build-accesorios-liso.mjs` gera `accesorios/<id>-liso-600/1200.webp`, `<id>-liso-mascara.webp` e `assets/data/accesorios-grabado.json` (rodar depois do `build-accesorios.mjs`).

Paleta para tips: as fotos são da impressão com D e E; desde 13/12 a paleta sai com D e I. Depois dos dois scripts acima, `node brand/scripts/retoca-paleta-di.mjs` troca o E por um I feito com a haste do D da própria foto (fotos, lisas, miniatura e máscaras). Tirar este passo quando houver foto da paleta nova.
Fresas com a haste lisa (prévia do nome nas hastes): `LISAS=1 node brand/scripts/build-configurador.mjs` e depois `node brand/scripts/build-fresas-lisas.mjs` geram `kit/<id>-lisa.webp` a partir das fotos das fresas do kit sem logo (DM Atelier).
