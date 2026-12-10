// Seletor de cores dos acessórios (Estudio Nailmetry): cor principal (corpo) e cor dos detalhes, entre as
// cores de PLA Matte em estoque (/assets/data/colores-accesorios.json), com 3 combinações de um toque.
// As fotos marcadas com data-pintar são pintadas na hora num <canvas> por cima delas, mantendo luz e sombra:
// a máscara <id>-mascara.webp diz o que é corpo (vermelho) e o que é detalhe (verde), e
// /assets/data/accesorios-mascaras.json traz a luminância mediana de cada parte em cada foto.
// Com as cores da marca (as da foto), o canvas some e fica a foto original. A escolha vai para
// window.nmColoresAcc e o evento «nm:colores» (lido pelo accesorios.js, que a põe no pedido).
(async () => {
  const sec = document.querySelector('#accesorios');
  const box = sec && sec.querySelector('[data-acc-color]');
  if (!box) return;
  const [cfg, refs] = await Promise.all([
    fetch('/assets/data/colores-accesorios.json').then(r => r.json()),
    fetch('/assets/data/accesorios-mascaras.json').then(r => r.json()),
  ]).catch(() => [null, null]);
  if (!cfg || !refs) return;                       // sem dados, a seção fica como antes (fotos originais)

  const COR = Object.fromEntries(cfg.colores.map(c => [c.id, c]));
  const DEF = cfg.defecto;
  const sel = { cuerpo: DEF.cuerpo, detalle: DEF.detalle };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

  // ---------- bolinhas e combinações ----------
  for (const parte of ['cuerpo', 'detalle']) {
    const grupo = box.querySelector(`[data-acc-nuancier="${parte}"]`);
    grupo.replaceChildren(...cfg.colores.map(c => {
      const label = document.createElement('label'), input = document.createElement('input');
      const dot = document.createElement('span'), sr = document.createElement('span');
      label.title = c.nombre;
      input.type = 'radio'; input.name = `acc-${parte}`; input.value = c.id; input.checked = c.id === sel[parte];
      sr.className = 'sr-only'; sr.textContent = c.nombre;
      label.style.setProperty('--c', c.hex);       // CSSOM: a CSP do site não aceita style="" no HTML
      label.append(input, dot, sr);
      input.addEventListener('change', () => { sel[parte] = c.id; actualizar(); });
      return label;
    }));
  }
  const combos = box.querySelector('[data-acc-combos]');
  combos.replaceChildren(...cfg.combinaciones.map(k => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'acc-combo'; b.dataset.cuerpo = k.cuerpo; b.dataset.detalle = k.detalle;
    const d1 = document.createElement('span'), d2 = document.createElement('span'), t = document.createElement('span'), sr = document.createElement('span');
    d1.className = 'acc-combo-c'; d1.style.setProperty('--c', COR[k.cuerpo].hex);
    d2.className = 'acc-combo-d'; d2.style.setProperty('--c', COR[k.detalle].hex);
    t.textContent = k.nombre;
    sr.className = 'sr-only'; sr.textContent = `: ${COR[k.cuerpo].nombre} con detalles ${COR[k.detalle].nombre}`;
    b.append(d1, d2, t, sr);
    b.addEventListener('click', () => { sel.cuerpo = k.cuerpo; sel.detalle = k.detalle; actualizar(); });
    return b;
  }));
  box.hidden = false;

  // ---------- pintura ----------
  const fotos = [...sec.querySelectorAll('img[data-pintar]')].map(img => {
    // a foto vai para dentro de um <span> com o canvas por cima; a classe de layout passa para o span
    const wrap = document.createElement('span');
    wrap.className = 'acc-pinta ' + (img.classList.contains('mini') ? 'mini' : '');
    img.classList.remove('mini');
    img.replaceWith(wrap); wrap.append(img);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true'); canvas.hidden = true;
    wrap.append(canvas);
    return { img, canvas, id: img.dataset.pintar, base: null, mask: null, src: '' };
  });
  const cargar = src => new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = src; });
  const listo = img => img.complete && img.naturalWidth ? Promise.resolve() : new Promise(ok => img.addEventListener('load', ok, { once: true }));

  // lê a foto e a máscara; devolve false se, enquanto carregava, a foto mudou (outra peça ou outro tamanho):
  // nesse caso quem pinta é a chamada da foto nova (evento load), e esta não mexe em nada
  const atual = f => f.img.currentSrc || f.img.src;
  // nome ou logo da cliente (accesorios.js → window.nmGrabadoAcc): só nas fotos grandes do set e das golas
  const grabadoDe = f => window.nmGrabadoAcc?.[f.id] || null;
  let geoG = null;
  async function preparar(f) {
    await listo(f.img);
    const g = grabadoDe(f), id = f.id;
    if (g?.logo && !g.logo.img) g.logo.img = await cargar(g.logo.url);
    // com gravado: a foto e a máscara «lisas» (sem o logo da Nailmetry), sempre na de 1200
    const src = g ? `/assets/img/accesorios/${id}-liso-1200.webp` : atual(f), mk = g ? `${id}-liso-mascara` : `${id}-mascara`;
    if (f.base && f.src === src && f.baseId === id) return true;
    if (g) { geoG ||= await fetch('/assets/data/accesorios-grabado.json').then(r => r.json()); await document.fonts?.load('700 20px "Lora Grabado"').catch(() => {}); }
    // tamanho real do arquivo (com srcset, naturalWidth vem dividido pela densidade da tela)
    const [foto, m] = await Promise.all([cargar(src), cargar(`/assets/img/accesorios/${mk}.webp`)]);
    if ((g ? `/assets/img/accesorios/${id}-liso-1200.webp` : atual(f)) !== src || f.id !== id) return false;
    const w = foto.naturalWidth, h = foto.naturalHeight;
    const ctx = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true });
    ctx.drawImage(foto, 0, 0, w, h);
    const base = ctx.getImageData(0, 0, w, h);
    ctx.clearRect(0, 0, w, h); ctx.drawImage(m, 0, 0, w, h);
    f.base = base; f.mask = ctx.getImageData(0, 0, w, h).data; f.src = src; f.baseId = id;
    return true;
  }
  // sombra: abaixo da mediana escurece; acima, clareia pouco, proporcional à cor (num corpo escuro, branco demais vira contorno)
  function tinta(t, s, x) {
    return s <= 1 ? t[x] * s : t[x] + (255 - t[x]) * Math.min(1, (s - 1) * 0.9) * (0.25 + 0.75 * lum(...t) / 255);
  }
  // tinta plana do nome ou logo (alpha 0..255), no tamanho da foto, na caixa do logo da Nailmetry (accesorios-grabado.json)
  function tintaGrabado(g, G, W, H) {
    const k = W / 1200, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), p = cv.getContext('2d', { willReadFrequently: true });
    const cx = G.tipo === 'relieve' ? G.eje * k : G.cx * k, cy = G.cy * k, bw = G.ancho * k, bh = G.alto * k;
    if (g.texto) {
      let fs = bh * (G.tipo === 'relieve' ? 0.42 : 0.55) / 0.7;    // maiúscula da Lora = 0,7 em; na gola, menor (a gola é baixa)
      p.font = `700 ${fs}px "Lora Grabado", Georgia, serif`; p.textAlign = 'center'; p.fillStyle = '#000';
      const larg = p.measureText(g.texto).width, max = bw * 1.05;
      if (larg > max) { fs *= max / larg; p.font = `700 ${fs}px "Lora Grabado", Georgia, serif`; }
      p.fillText(g.texto, cx, cy + fs * 0.35);
    } else {
      const i = g.logo.img, s = Math.min(bw / i.width, bh / i.height), w = i.width * s, h = i.height * s;
      p.drawImage(i, cx - w / 2, cy - h / 2, w, h);
    }
    return p.getImageData(0, 0, W, H).data;
  }
  // relevo saliente: v = tinta adiante (baixo-direita) − tinta atrás (cima-esquerda); borda de cima clareia, de baixo escurece
  function relevo(o, m, W, enr, x0, y0, bw, bh, d, soDetalhe) {
    const at = (x, y) => (x < 0 || y < 0 || x >= bw || y >= bh) ? 0 : enr[y * bw + x];
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const v = at(x + d, y + d) - at(x - d, y - d); if (!v) continue;
      const j = ((y + y0) * W + (x + x0)) * 4; if (soDetalhe && m[j + 1] < 128) continue;
      const f = v > 0 ? 1 + 0.32 * v : 1 + 0.42 * v;
      for (let c = 0; c < 3; c++) o[j + c] = Math.min(255, o[j + c] * f);
    }
  }
  function pintar(f) {
    const ref = refs[f.baseId]; if (!ref) return;
    const c = sel.cuerpo === DEF.cuerpo ? null : rgb(COR[sel.cuerpo].tono);   // null = deixa a parte como na foto
    const d = sel.detalle === DEF.detalle ? null : rgb(COR[sel.detalle].tono);
    const src = f.base.data, m = f.mask, W = f.base.width, H = f.base.height, out = new ImageData(W, H), o = out.data;
    const g = grabadoDe(f), G = g && geoG?.[f.baseId];
    const ink = G && (g.texto || g.logo) ? tintaGrabado(g, G, W, H) : null;   // { liso: true } = só a foto sem logo
    const dTinta = d || rgb(COR[DEF.detalle].tono);              // cor do nome impresso (set): a dos detalhes
    for (let i = 0; i < src.length; i += 4) {
      let mc = m[i] / 255, md = m[i + 1] / 255; const l = lum(src[i], src[i + 1], src[i + 2]);
      // set: o nome ou logo é impresso na cor dos detalhes por cima da bandeja (corpo)
      const a = ink && G.tipo === 'color' ? (ink[i + 3] / 255) * mc : 0;
      mc -= a;
      for (let x = 0; x < 3; x++) {
        const orig = src[i + x];
        const vc = c ? tinta(c, l / ref.cuerpo, x) : orig, vd = d ? tinta(d, l / ref.detalle, x) : orig;
        const vi = a ? tinta(dTinta, l / ref.cuerpo, x) : 0;          // a sombra da bandeja por baixo
        o[i + x] = mc * vc + md * vd + a * vi + (1 - mc - md - a) * orig;
      }
      o[i + 3] = 255;
    }
    // golas: relevo saliente na cor da gola, enrolado no cilindro: o desenho fica da cor da gola, com luz na borda
    // de cima à esquerda e sombra na de baixo à direita (perto da borda do cilindro comprime e some)
    if (ink && G.tipo === 'relieve') {
      const k = W / 1200, eje = G.eje * k, R = G.raio * k;
      const y0 = Math.max(0, Math.round((G.cy - G.alto) * k)), y1 = Math.min(H, Math.round((G.cy + G.alto) * k));
      const x0 = Math.max(0, Math.ceil(eje - R + 1)), x1 = Math.min(W, Math.floor(eje + R));
      const bw = x1 - x0, bh = y1 - y0, enr = new Float32Array(bw * bh);
      for (let x = x0; x < x1; x++) {
        const th = Math.asin((x - eje) / R), sx = Math.round(eje + th * R); if (sx < 0 || sx >= W) continue;
        const luz = Math.sqrt(Math.cos(th));
        for (let y = y0; y < y1; y++) enr[(y - y0) * bw + (x - x0)] = ink[(y * W + sx) * 4 + 3] / 255 * luz;
      }
      relevo(o, m, W, enr, x0, y0, bw, bh, Math.max(2, Math.round(3 * k)), 1);
    }
    // o tamanho do canvas só muda aqui, junto com a pintura (mudar o tamanho apaga o canvas)
    if (f.canvas.width !== out.width) f.canvas.width = out.width;
    if (f.canvas.height !== out.height) f.canvas.height = out.height;
    f.canvas.getContext('2d').putImageData(out, 0, 0);
  }

  // cada foto é pintada sozinha: uma miniatura que ainda não carregou (loading=lazy) não segura as outras;
  // quando ela carregar, o evento load pinta com a escolha do momento
  const original = () => sel.cuerpo === DEF.cuerpo && sel.detalle === DEF.detalle;
  let vez = 0;
  async function repintarUna(f, minha) {
    const nada = () => original() && !grabadoDe(f);
    if (nada()) { f.canvas.hidden = true; return; }
    let ok; try { ok = await preparar(f); } catch { return; }   // sem máscara: fica a foto original
    if (!ok || minha !== vez || nada()) return;               // a foto ou a escolha mudou no meio
    pintar(f); f.canvas.hidden = false;
  }
  function repintar() { const minha = ++vez; fotos.forEach(f => repintarUna(f, minha)); }

  function actualizar() {
    for (const parte of ['cuerpo', 'detalle']) {
      box.querySelector(`[data-acc-color-nombre="${parte}"]`).textContent = COR[sel[parte]].nombre;
      box.querySelectorAll(`input[name="acc-${parte}"]`).forEach(i => { i.checked = i.value === sel[parte]; });
    }
    combos.querySelectorAll('.acc-combo').forEach(b => b.setAttribute('aria-pressed', b.dataset.cuerpo === sel.cuerpo && b.dataset.detalle === sel.detalle));
    window.nmColoresAcc = {
      cuerpo: COR[sel.cuerpo].nombre, detalle: COR[sel.detalle].nombre,
      original: sel.cuerpo === DEF.cuerpo && sel.detalle === DEF.detalle,
    };
    document.dispatchEvent(new CustomEvent('nm:colores', { detail: window.nmColoresAcc }));
    requestAnimationFrame(repintar);
  }
  // foto que carrega depois (lazy), troca de 600 para 1200 px quando a tela muda ou troca de peça: pinta de novo
  fotos.forEach(f => f.img.addEventListener('load', () => repintarUna(f, vez)));
  // nome ou logo mudou nos acessórios: repinta as fotos grandes
  document.addEventListener('nm:grabado-acc', () => repintar());

  // ---------- foto grande: mostra a peça em que a cliente tocou ----------
  const grande = fotos.find(f => f.img.closest('.acc-foto'));
  const filas = [...sec.querySelectorAll('.acc-item[data-foto]')];
  function mostrar(fila, rolar) {
    const id = fila.dataset.foto;
    filas.forEach(li => li.classList.toggle('en-foto', li === fila));
    if (!grande || grande.id === id) return;
    grande.canvas.hidden = true;                              // a pintura antiga não fica por cima da foto nova
    grande.id = id; grande.base = null; grande.src = '';
    const dir = '/assets/img/accesorios/';
    grande.img.srcset = `${dir}${id}-600.webp 600w, ${dir}${id}-1200.webp 1200w`;
    grande.img.src = `${dir}${id}-1200.webp`;
    grande.img.alt = fila.dataset.alt || '';
    // no celular a foto fica no alto da seção: se ela saiu da tela, volta até ela (só ao tocar na foto ou no nome,
    // não ao tocar em «Añadir», para não tirar a cliente do lugar enquanto monta o pedido)
    if (rolar && matchMedia('(max-width: 899px)').matches) {
      const r = grande.img.getBoundingClientRect();
      if (r.bottom < 80 || r.top > innerHeight) {
        grande.img.closest('.acc-foto').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    }
  }
  filas.forEach(li => li.addEventListener('click', e => mostrar(li, !!e.target.closest('.acc-pinta, h3'))));
  if (filas[0]) filas[0].classList.add('en-foto');
  actualizar();
})();
