# Elleva Imóveis · Gerador de Cards

Site estático (abrir `index.html` no Chrome ou publicar na Vercel) que gera:

- **Cards 4x5 (1080×1350)** no modelo **Modelo 01** (foto inteira, barra azul arredondada) ou **Modelo 02** (onda branca, preço em caixa azul);
- **Stories 9x16 (1080×1920)** com 3 fotos cada;
- **Vídeo MP4** dos stories (Chrome/Edge).

Fluxo: dados do imóvel → foto de capa → validar capa → demais fotos → validar → baixar (ZIP).

`templates/` e `scripts/render.py` guardam a versão HTML dos dois modelos usada para criar o design (`python scripts/render.py`).
