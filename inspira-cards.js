/* Elleva Inspira · desenho dos cards (canvas).
   Usado pelo gerador (inspira.html) e pelos testes.
   d = {cod, frase, preco, bairro, cidade, m2, dorm, vagas}
   f = {fachada, pares:[{orig, ia}]}  (imagens já carregadas)
   selo = imagem do selo Elleva Inspira (PNG transparente) */
(function (G) {
  const NAVY = '#1a2e5e';
  const TAGLINE = 'Ambientes pensados para você visualizar cada possibilidade do seu novo lar.';

  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  /* G.PHOTO_MOTION (só no vídeo): mexe nas fotos sem tocar em textos e selo */
  function cover(x, img, dx, dy, dw, dh, ay) {
    const M = G.PHOTO_MOTION, s = Math.max(dw / img.width, dh / img.height) * (M ? M.sc : 1), w = img.width * s, h = img.height * s;
    const ox = M ? M.fx * (w - dw) / 2 : 0, oy = M ? M.fy * (h - dh) / 2 : 0;
    x.save(); x.beginPath(); x.rect(dx, dy, dw, dh); x.clip();
    x.drawImage(img, dx + (dw - w) / 2 + ox, dy + (dh - h) * (ay == null ? .5 : ay) + oy, w, h); x.restore();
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
    const w = x.measureText(d.preco).width + 52, h = Math.round(s * 1.22);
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


  /* ícones (viewBox 24) desenhados direto no canvas */
  const IC = {
    area: ['M21 3V21H3z M17.2 11.6v5.6h-5.6z'],
    cama: ['M5 5.5A1.5 1.5 0 0 1 6.5 4h11A1.5 1.5 0 0 1 19 5.5V10h-1.2V8.6a1.1 1.1 0 0 0-1.1-1.1h-3a1.1 1.1 0 0 0-1.1 1.1V10h-1.2V8.6a1.1 1.1 0 0 0-1.1-1.1h-3a1.1 1.1 0 0 0-1.1 1.1V10H5z M3 12.5A1.5 1.5 0 0 1 4.5 11h15a1.5 1.5 0 0 1 1.5 1.5V19H3z'],
    carro: ['M6.6 5.2A2 2 0 0 1 8.5 4h7a2 2 0 0 1 1.9 1.2L19 9h.8a1 1 0 0 1 0 2h-.3c.9.6 1.5 1.6 1.5 2.8V18a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1v-1H6.5v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4.2c0-1.2.6-2.2 1.5-2.8h-.3a1 1 0 0 1 0-2H5zM8.4 6l-1.3 3.5h9.8L15.6 6zM6.5 12.4a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm11 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM10 13h4v1.5h-4z']
  };
  function icone(x, nome, X, Y, S, cor) {
    x.save(); x.translate(X, Y); x.scale(S / 24, S / 24); x.fillStyle = cor || NAVY;
    x.fill(new Path2D(IC[nome][0]), 'evenodd');
    if (nome === 'area') { x.strokeStyle = '#fff'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 4; i++) { const t = 8 + i * 3; x.moveTo(t, 21 - (t - 3) + 1.2); x.lineTo(t + 1.6, 21 - (t - 3) + 2.8); } x.stroke(); }
    x.restore();
  }
  /* linha com m², dorms e vagas, centrada em cx */
  function dados(x, d, cy, cx, gap, size, icon) {
    const its = [['area', d.m2 + ' m²'], ['cama', d.dorm + (d.dorm === '1' ? ' dorm' : ' dorms')], ['carro', d.vagas + (d.vagas === '1' ? ' vaga' : ' vagas')]];
    x.font = '400 ' + size + 'px Montserrat'; sp(x, '0px');
    const ws = its.map(([, t]) => icon + 12 + x.measureText(t).width), tot = ws.reduce((a, b) => a + b, 0) + gap * 2;
    let sx = cx - tot / 2;
    its.forEach(([ic, t], i) => {
      icone(x, ic, sx, cy - icon / 2, icon);
      x.fillStyle = '#161a26'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(t, sx + icon + 12, cy + 1);
      sx += ws[i] + gap;
    });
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


  /* ---------- FEED · CAPA 2 (1080×1350): só a fachada ---------- */
  function capa2Feed(d, f, seloImg) {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    cover(x, f.fachada, 0, 0, W, 1110, .3);
    const g = x.createLinearGradient(0, 960, 0, 1112); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.55, 'rgba(255,255,255,.8)'); g.addColorStop(1, '#fff');
    x.fillStyle = g; x.fillRect(0, 960, W, 153);
    /* código: branco com sombra leve, como no modelo */
    x.save(); x.font = '500 34px Montserrat'; sp(x, '-0.5px'); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = 'rgba(0,20,60,.55)'; x.shadowBlur = 6; x.shadowOffsetY = 1; x.fillStyle = '#fff'; x.fillText('CÓDIGO: ' + d.cod, 540, 47); x.restore(); sp(x, '0px');
    /* frase: azul com contorno branco, alinhada à direita */
    x.font = '700 38px "League Spartan"'; sp(x, '-0.3px');
    const ls = wrap(x, d.frase, 570).slice(0, 3);
    x.textAlign = 'right'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const fy = 1056 - (ls.length - 1) * 34;
    ls.forEach((l, i) => { const y = fy + i * 34; x.strokeStyle = '#fff'; x.lineWidth = 7; x.strokeText(l, 998, y); x.fillStyle = NAVY; x.fillText(l, 998, y); });
    sp(x, '0px');
    /* local, dados e preço */
    const loc = (d.bairro ? d.bairro + ' - ' : '') + d.cidade;
    const ls2 = fit(x, loc.toUpperCase(), '700 {s}px "League Spartan"', 820, 48, 30);
    x.font = '700 ' + ls2 + 'px "League Spartan"'; x.fillStyle = NAVY; x.textAlign = 'center'; x.fillText(loc.toUpperCase(), 556, 1126);
    dados(x, d, 1178, 540, 86, 34, 50);
    preco(x, d, 540, 1243, 64, 520);
    selo(x, seloImg, -24, 728, 430, -8);
    return c;
  }


  /* aviso sobre a foto feita com IA */
  const AVISO = '** IMAGEM ILUSTRATIVA | Inspiração para decorar o ambiente';
  function aviso(x, cx, cy, size) {
    x.font = '500 ' + size + 'px Montserrat'; sp(x, '-0.3px'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.strokeStyle = NAVY; x.lineWidth = 3.5; x.strokeText(AVISO, cx, cy); x.fillStyle = '#fff'; x.fillText(AVISO, cx, cy); sp(x, '0px');
  }

  /* ---------- FEED · MIOLO (1080×1350): original em cima, IA embaixo ---------- */
  function mioloFeed(d, f, seloImg, i) {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const p = f.pares[i || 0];
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    cover(x, p.orig, 0, 0, W, 600, .45);
    let g = x.createLinearGradient(0, 440, 0, 600); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.88)'); g.addColorStop(1, '#fff');
    x.fillStyle = g; x.fillRect(0, 440, W, 162);
    cover(x, p.ia, 0, 690, W, 1276 - 690, .55);
    g = x.createLinearGradient(0, 689, 0, 790); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 688, W, 102);
    codigo(x, d, 47);
    selo(x, seloImg, 800, 46, 220, -8);
    const loc = ((d.bairro ? d.bairro + ' - ' : '') + d.cidade).toUpperCase();
    const ls2 = fit(x, loc, '700 {s}px "League Spartan"', 900, 48, 30);
    x.font = '700 ' + ls2 + 'px "League Spartan"'; x.fillStyle = NAVY; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(loc, 540, 576);
    dados(x, d, 628, 540, 86, 34, 50);
    preco(x, d, 540, 692, 64, 520);
    aviso(x, 540, 1228, 24);
    faixa(x, 1276, 74, 24, 1020, W);
    return c;
  }


  /* ---------- STORY · CAPA (1080×1920) ---------- */
  function capaStory(d, f, seloImg) {
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    cover(x, f.fachada, 0, 0, W, 860, .35);
    let g = x.createLinearGradient(0, 680, 0, 862); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.86)'); g.addColorStop(1, '#fff');
    x.fillStyle = g; x.fillRect(0, 680, W, 184);
    const p = f.pares[0], PY = 1066, PH = 1808 - PY;
    cover(x, p.orig, 0, PY, 523, PH); cover(x, p.ia, 527, PY, 553, PH);
    x.fillStyle = '#fff'; x.fillRect(523, PY, 4, PH);
    g = x.createLinearGradient(0, PY, 0, PY + 110); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, PY - 1, W, 111);
    codigo(x, d, 165);
    x.font = '700 38px "League Spartan"'; sp(x, '-0.3px');
    const ls = wrap(x, d.frase.toUpperCase(), 640).slice(0, 3);
    x.fillStyle = NAVY; x.textAlign = 'right'; x.textBaseline = 'middle';
    const fy = 948 - (ls.length - 1) * 43;
    ls.forEach((l, i) => x.fillText(l, 1025, fy + i * 43)); sp(x, '0px');
    preco(x, d, 707, 1024, 76, 520);
    selo(x, seloImg, 30, 822, 410, -8);
    faixa(x, 1808, 112, 32, 860, W);
    return c;
  }


  /* ---------- STORY · MIOLO (1080×1920) ---------- */
  function mioloStory(d, f, seloImg, i) {
    const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const p = f.pares[i || 0];
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    cover(x, p.orig, 0, 0, W, 860, .45);
    let g = x.createLinearGradient(0, 660, 0, 860); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.88)'); g.addColorStop(1, '#fff');
    x.fillStyle = g; x.fillRect(0, 660, W, 202);
    cover(x, p.ia, 0, 975, W, 1808 - 975, .55);
    g = x.createLinearGradient(0, 974, 0, 1090); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 973, W, 118);
    codigo(x, d, 165);
    const loc = ((d.bairro ? d.bairro + ' - ' : '') + d.cidade).toUpperCase();
    const ls2 = fit(x, loc, '700 {s}px "League Spartan"', 900, 48, 30);
    x.font = '700 ' + ls2 + 'px "League Spartan"'; x.fillStyle = NAVY; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(loc, 540, 862);
    dados(x, d, 914, 540, 86, 34, 50);
    preco(x, d, 540, 978, 64, 520);
    selo(x, seloImg, 700, 935, 262, -9);
    aviso(x, 540, 1772, 24);
    faixa(x, 1808, 112, 32, 860, W);
    return c;
  }

  G.INSPIRA = { capa1Feed, capa2Feed, mioloFeed, capaStory, mioloStory, NAVY, TAGLINE, AVISO };
})(window);
