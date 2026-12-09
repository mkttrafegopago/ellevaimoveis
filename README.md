# Elleva · Gerador de Cards

- `index.html`: página de entrada, com a escolha entre **Elleva Imóveis** e **Elleva Inspira**.
- `imoveis.html`: gerador da Elleva Imóveis (descrito abaixo).
- `arquivos.html`: arquivos salvos na nuvem para baixar em outro computador. Na Vercel usa a Vercel Blob (`api/upload.js`, `api/arquivos.js`, `vendor/blob-client.js`); no link do Claude usa a nuvem do próprio Claude.
- `inspira.html`: gerador da Elleva Inspira (feed: Capa 1, Capa 2 e um miolo por par de fotos original + IA; story: capa e miolos; vídeo). É montado por `python scripts/build_inspira.py` a partir do `imoveis.html` e do `inspira-cards.js`.

## Elleva Imóveis

Site estático (abrir `imoveis.html` no Chrome ou publicar na Vercel) que gera:

- **Cards 4x5 (1080×1350)** no modelo **Modelo 01** (foto inteira, barra azul arredondada) ou **Modelo 02** (onda branca, preço em caixa azul);
- **Stories 9x16 (1080×1920)** com 3 fotos cada;
- **Vídeo MP4** dos stories (Chrome/Edge).

Fluxo: dados do imóvel → foto de capa → validar capa → demais fotos → validar → baixar (ZIP).

`templates/` e `scripts/render.py` guardam a versão HTML dos dois modelos usada para criar o design (`python scripts/render.py`).
