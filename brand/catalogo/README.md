# Catálogo do kit didático (PDF para o WhatsApp)

Arquivo pronto: `Nailmetry-catalogo.pdf` (7 páginas de 600 × 900 px, proporção 2:3, cerca de 0,4 MB).
Formato de celular, e não A4: a cliente abre no WhatsApp e lê página a página sem precisar dar zoom.

Para refazer depois de mudar preços, fotos ou medidas:

```
node brand/scripts/build-catalogo.mjs --png
```

- Preços: `website/assets/data/precios.json` (o mesmo do site).
- Fresas (ordem, nome e comprimento): `brand/photos/fotos.json`; fotos `website/assets/img/fresas/<id>-1200.webp`.
- Diâmetros das fresas, medidas das unhas, do soporte, do dedo e das limas, cores das unhas: `datos.json`
  (copiados de `docs/medidas-produtos.md` e do configurador do site).
- Fotos das unhas: `Arquivos e fotos/Photos/Uñas/` (fora do Git); capa: montagem do kit completo.
- `catalogo.html`, `img/` e `paginas/` são gerados pelo script. `paginas/` tem uma PNG de cada página para revisar.
- A espessura das limas não aparece: ainda não foi medida.
- Fresas 10 a 12 (novidade, 19/12): só no catálogo, ainda fora do configurador do site. Usam a imagem do modelo 3D
  (`G:\MakerWorld\modelos\todas_brocas\previas_novas\broca_N.png`). Quando houver foto real, troque `imagen` e `corte`
  em `datos.json` → `fresas_nuevas`. Nomes: Cilindro diamantado, Cono de carburo corte cruzado, Bala estriada
  (aprovados pelo Gabriel, não confirmados por manicure).
