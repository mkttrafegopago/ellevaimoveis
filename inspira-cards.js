/* Elleva Inspira · desenho dos cards (canvas).
   Usado pelo gerador (inspira.html) e pelos testes.
   d = {cod, frase, preco, bairro, cidade, m2, dorm, vagas}
   f = {fachada, pares:[{orig, ia}]}  (imagens já carregadas)
   selo = imagem do selo Elleva Inspira (PNG transparente) */
(function (G) {
  const NAVY = '#1a2e5e';
  const TAGLINE = 'Ambientes pensados para você visualizar cada possibilidade do seu novo lar.';

  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  function cover(x, img, dx, dy, dw, dh, ay) {
    const s = Math.max(dw / img.width, dh / img.height), w = img.width * s, h = img.height * s;
    x.save(); x.beginPath(); x.rect(dx, dy, dw, dh); x.clip();
    x.drawImage(img, dx + (dw - w) / 2, dy + (dh - h) * (ay == null ? .5 : ay), w, h); x.restore();
  }
  function wrap(x, txt, maxW) { const ws = txt.split(/\s+/); const ls = []; let l = ''; for (const w of ws) { const t = l ? l + ' ' + w : w; if (x.measureText(t).width <= maxW || !l) l = t; else { ls.push(l); l = w; } } if (l) ls.push(l); return ls; }
  function fit(x, txt, font, maxW, start, min) { let s = start; for (; s > (min || 10); s--) { x.font = font.replace('{s}', s); if (x.measureText(txt).width <= maxW) break; } return s; }
  function sp(x, v) { if ('letterSpacing' in x) x.letterSpacing = v; }

  /* código no topo: branco com contorno azul */
  function codigo(x, d, y) {
    const t = 'CÓDIGO: ' + d.cod;
    x.font = '500 34px Montserrat'; sp(x, '-0.5px'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.strokeStyle = NAVY; x.lineWidth = 4; x.strokeText(t, 540, y); x.fillStyle = '#fff'; x.fillText(t, 540, y); sp(x, '0px');
  }
  /* faixa azul do rodapé */
  function faixa(x, Y, H, size, maxW, W) {
    x.fillStyle = NAVY; x.fillRect(0, Y, W, H);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 ' + size + 'px Montserrat';
    const ls = wrap(x, TAGLINE, maxW), lh = size * 1.3;
    ls.forEach((l, i) => x.fillText(l, W / 2, Y + H / 2 + (i - (ls.length - 1) / 2) * lh + 1));
  }
  /* preço numa pílula azul, centrada em cx */
  function preco(x, d, cx, cy, size, maxW) {
    const s = fit(x, d.preco, '700 {s}px "League Spartan"', maxW, size, 40);
    x.font = '700 ' + s + 'px "League Spartan"'; sp(x, '-1.5px');
    const w = x.measureText(d.preco).width + 64, h = Math.round(s * 1.22);
    x.save(); x.shadowColor = 'rgba(10,25,60,.28)'; x.shadowBlur = 16; x.shadowOffsetY = 5;
    rr(x, cx - w / 2, cy - h / 2, w, h, 22); x.fillStyle = NAVY; x.fill(); x.restore();
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(d.preco, cx, cy + s * .06); sp(x, '0px');
  }
  /* selo inclinado, como nos modelos (ang em graus) */
  function selo(x, img, X, Y, W, ang) {
    if (!img) return; const H = W * img.height / img.width;
    x.save(); x.translate(X + W / 2, Y + H / 2); x.rotate((ang || 0) * Math.PI / 180);
    x.shadowColor = 'rgba(10,25,60,.25)'; x.shadowBlur = 18; x.shadowOffsetY = 6; x.drawImage(img, -W / 2, -H / 2, W, H); x.restore();
  }

  /* ---------- FEED · CAPA 1 (1080×1350) ---------- */
  function capa1Feed(d, f, seloImg) {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    /* fachada em cima, desmanchando no branco */
    cover(x, f.fachada, 0, 0, W, 600, .35);
    let g = x.createLinearGradient(0, 430, 0, 610); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.85)'); g.addColorStop(1, '#fff');
    x.fillStyle = g; x.fillRect(0, 430, W, 182);
    /* antes e depois lado a lado */
    const p = f.pares[0], PY = 772, PH = 1277 - PY;
    cover(x, p.orig, 0, PY, 536, PH); cover(x, p.ia, 540, PY, 540, PH);
    x.fillStyle = '#fff'; x.fillRect(536, PY, 4, PH);
    g = x.createLinearGradient(0, PY, 0, PY + 90); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, PY - 1, W, 91);
    codigo(x, d, 47);
    /* frase de destaque, alinhada à direita */
    x.font = '700 36px "League Spartan"'; sp(x, '-0.3px');
    const ls = wrap(x, d.frase.toUpperCase(), 650).slice(0, 3);
    x.fillStyle = NAVY; x.textAlign = 'right'; x.textBaseline = 'middle';
    const fy = 684 - (ls.length - 1) * 41;
    ls.forEach((l, i) => x.fillText(l, 1016, fy + i * 41)); sp(x, '0px');
    preco(x, d, 698, 757, 74, 520);
    selo(x, seloImg, -24, 488, 444, -8);
    faixa(x, 1277, 73, 24, 1020, W);
    return c;
  }

  G.INSPIRA = { capa1Feed, NAVY, TAGLINE };
})(window);
