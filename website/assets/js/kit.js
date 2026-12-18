// «Monta tu kit»: fresas no suporte, unhas (4 incluídas, até 6) com a cor de cada uma,
// e mensagem pronta para o WhatsApp. Nada é guardado no navegador: recarregar recomeça a escolha.
// Geometria (recortes em escala real): /assets/data/configurador.json, gerado por brand/scripts/build-configurador.mjs.
// Preços: /assets/data/precios.json (null = não mostrar).
(async () => {
  const sec = document.querySelector('#fresas.montaje');
  if (!sec) return;
  const $ = (s, r = sec) => r.querySelector(s);
  const $$ = (s, r = sec) => [...r.querySelectorAll(s)];
  const [geo, precios] = await Promise.all([
    fetch('/assets/data/configurador.json').then(r => r.json()),
    fetch('/assets/data/precios.json').then(r => r.json()).catch(() => ({})),
  ]);

  const NUM = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
  const eur = n => `${n.toLocaleString('es-ES')} €`;   // espaço fixo: o número não se separa do €
  const lista = (ids, nom) => ids.map(nom).join('; ');   // nomes podem ter vírgula

  // ---------- janela «completo»: ampliar ou trocar (fresas e unhas) ----------
  const dialog = $('#lleno');
  let accion = null;   // { onAmpliar, onSustituir, foco }
  function preguntar({ titulo, texto, ampliar, actuales, nombreDe, onAmpliar, onSustituir, foco }) {
    accion = { onAmpliar, onSustituir, foco };
    $('#lleno-t', dialog).textContent = titulo;
    $('#lleno-texto', dialog).textContent = texto;
    const b = $('[data-ampliar]', dialog);
    b.hidden = !ampliar; if (ampliar) b.textContent = ampliar;
    $('[data-sustituir]', dialog).replaceChildren(...actuales.map(v => {
      const li = document.createElement('li'), btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'btn btn-outline'; btn.dataset.vieja = v;
      btn.textContent = `Cambiar ${nombreDe(v)}`;
      li.append(btn); return li;
    }));
    dialog.showModal();
  }
  dialog.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) { if (e.target === dialog) dialog.close(); return; }
    const a = accion;
    if (b.hasAttribute('data-ampliar')) { dialog.close(); a.onAmpliar(); }
    else if (b.dataset.vieja) { dialog.close(); a.onSustituir(b.dataset.vieja); }
  });
  dialog.addEventListener('close', () => { accion?.foco?.focus(); accion = null; });

  // ---------- fresas ----------
  const BASE = 6;
  const botones = $$('.fresa');
  const nombre = id => botones.find(b => b.dataset.id === id)?.dataset.nombre || id;
  const MAX = Math.min(precios.max_fresas || 9, botones.length);
  const elegidas = [];                       // ids, na ordem em que entram no suporte
  const maxTxt = $('[data-max-fresas]'); if (maxTxt) maxTxt.textContent = NUM[MAX] || MAX;

  const svg = $('#vista'), gBase = $('[data-base]', svg), gFresas = $('[data-fresas]', svg);
  const NS = 'http://www.w3.org/2000/svg';
  const B = geo.base;
  const alturaFresas = Math.ceil(Math.max(...Object.values(geo.fresas).map(f => f.alto))) + 8;
  const yBase = alturaFresas - B.furo_y;
  const img = (href, x, y, w, h, cls) => {
    const i = document.createElementNS(NS, 'image');
    i.setAttribute('href', href); i.setAttribute('x', x); i.setAttribute('y', y); i.setAttribute('width', w); i.setAttribute('height', h);
    if (cls) i.setAttribute('class', cls);
    return i;
  };
  // uma imagem inteira por tamanho de suporte (6 a 9 furos), com o logo centrado, como a peça real
  const variante = n => B.variantes[Math.min(9, Math.max(BASE, n))];
  let ultima = null;

  // ---------- gravado no suporte: nome ou logo da cliente no lugar do logo da Nailmetry ----------
  // A base «lisa» é a mesma foto sem o logo (build-configurador.mjs). O nome vai em Cinzel maiúscula, 5 mm de
  // altura, centrado na face da frente, como no gravado real (pedido Sismy Essence: 63 × 5 mm); o logo, em uma
  // cor, na caixa do logo da Nailmetry. O tom do gravado (B.grabado.tono) foi medido no logo da foto.
  const G = B.grabado;
  const CY = G ? (G.cara_cy ?? G.cy) : 0;      // centro da face da frente vista (o gravado da cliente vai centrado nela)
  let logoPerso = null;                     // { url, w, h }: o logo da cliente já em uma cor (data: URL)
  // o que vai em cada peça: suporte e dedo são personalizações separadas (nome ou logo); as fresas levam sempre o nome
  const destino = { soporte: 'nombre', dedo: 'nombre' };
  function grabadoActual(pieza) {
    if (!G || !perso.checked) return null;
    if (logoPerso && destino[pieza] === 'logo') return { logo: logoPerso };
    const t = persoNombre.value.trim().toLocaleUpperCase('es-ES');
    return t ? { texto: t } : null;
  }
  // a base com o nome ou logo gravado é gerada num canvas (base lisa + traços escurecidos) e guardada como imagem;
  // enquanto não fica pronta, aparece a base lisa
  const cacheBase = new Map();
  function baseConGrabado(n, ancho, y0) {
    const g = grabadoActual('soporte'), m = Math.min(9, n);
    if (!g) return [img(`/assets/img/kit/base-${m}.webp`, 0, y0, ancho, B.alto)];
    const chave = `${m}|${g.texto || ''}|${g.logo ? g.logo.url.length + ':' + g.logo.w : ''}`;
    const pronta = cacheBase.get(chave);
    if (pronta && pronta !== 'gerando') return [img(pronta, 0, y0, ancho, B.alto)];
    if (!pronta) {
      cacheBase.set(chave, 'gerando');
      gerarBase(m, ancho, g).then(url => { cacheBase.set(chave, url); actualizar(); }).catch(() => cacheBase.delete(chave));
    }
    return [img(`/assets/img/kit/base-${m}-lisa.webp`, 0, y0, ancho, B.alto)];
  }
  async function gerarBase(m, ancho, g) {
    const carga = src => new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = src; });
    await document.fonts?.load('10px "Cinzel Grabado"').catch(() => {});
    const base = await carga(`/assets/img/kit/base-${m}-lisa.webp`), W = base.naturalWidth, H = base.naturalHeight, k = W / ancho;
    const tc = Object.assign(document.createElement('canvas'), { width: W, height: H }), t = tc.getContext('2d', { willReadFrequently: true });
    t.fillStyle = '#000'; t.textAlign = 'center';
    if (g.texto) {
      let fs = geo.escala_px_mm * 5 / 0.7 * k;                       // maiúscula da Cinzel (0,7 em) = 5 mm, como no gravado real
      t.font = `700 ${fs}px "Cinzel Grabado", Georgia, serif`;
      const max = Math.min(geo.escala_px_mm * 130, ancho * 0.8) * k, larg = t.measureText(g.texto).width;
      if (larg > max) { fs *= max / larg; t.font = `700 ${fs}px "Cinzel Grabado", Georgia, serif`; }
      t.fillText(g.texto, W / 2, CY * k + fs * 0.35);
    } else {
      // caixa do logo: a largura do logo da Nailmetry e até 60% da altura da face, com margem em cima e embaixo
      const li = await carga(g.logo.url), altoMax = Math.min(G.alto, (G.cara_alto || G.alto / 0.6) * 0.6);
      const s2 = Math.min(G.ancho / li.width, altoMax / li.height) * k, w = li.width * s2, h = li.height * s2;
      t.drawImage(li, W / 2 - w / 2, CY * k - h / 2, w, h);
    }
    const tinta = t.getImageData(0, 0, W, H).data, enr = new Float32Array(W * H);
    for (let q = 0; q < W * H; q++) enr[q] = tinta[q * 4 + 3] / 255;
    const oc = Object.assign(document.createElement('canvas'), { width: W, height: H }), o = oc.getContext('2d', { willReadFrequently: true });
    o.drawImage(base, 0, 0, W, H);
    const im = o.getImageData(0, 0, W, H);
    relevoKit(im.data, W, enr, 0, 0, W, H, G.tono);
    o.putImageData(im, 0, 0);
    return oc.toDataURL('image/png');
  }
  function ajustarGrabado() {}                                          // o tamanho do nome agora é ajustado no canvas
  function dibujar() {
    const n = Math.max(BASE, elegidas.length), v = variante(n);
    // largura fixa = suporte máximo, para a vista não mudar de tamanho a cada fresa
    const anchoMax = variante(MAX).ancho;
    const off = (Math.max(v.ancho, anchoMax) - v.ancho) / 2;
    svg.setAttribute('viewBox', `${-off} 0 ${Math.max(v.ancho, anchoMax)} ${yBase + B.alto}`);
    gBase.replaceChildren(...baseConGrabado(n, v.ancho, yBase));
    ajustarGrabado(gBase, v.ancho);
    const xs = v.furos_x;
    // furos livres: uma guia tracejada da altura de uma fresa média
    const guias = xs.slice(elegidas.length).map(x => {
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', x); l.setAttribute('x2', x); l.setAttribute('y1', alturaFresas - 6); l.setAttribute('y2', alturaFresas * 0.28);
      l.setAttribute('class', 'guia');
      return l;
    });
    gFresas.replaceChildren(...guias, ...elegidas.map((id, i) => {
      const f = geo.fresas[id];
      // com o nome da cliente, a foto da fresa com a haste lisa (sem o NAILMETRY gravado), para o nome dela ficar sozinho
      const lisa = perso.checked && persoNombre.value.trim() ? '-lisa' : '';
      const el = img(`/assets/img/kit/${id}${lisa}.webp`, xs[i] - f.ancho / 2, alturaFresas - f.alto, f.ancho, f.alto, id === ultima ? 'entra' : '');
      const t = document.createElementNS(NS, 'title'); t.textContent = nombre(id); el.append(t);
      return el;
    }));
    nombreEnFresas(xs);
    ultima = null;
  }
  // nome nas hastes das fresas (as fresas levam sempre o nome quando o kit é personalizado): gravado cortado, em
  // Cinzel maiúscula de 3,5 mm, lido de baixo para cima, começando 5 mm acima do suporte, até 44 mm de comprimento
  // (como no pedido Sismy Essence)
  function nombreEnFresas(xs) {
    if (!perso.checked) return;
    const texto = persoNombre.value.trim().toLocaleUpperCase('es-ES'); if (!texto) return;
    const mm = geo.escala_px_mm, max = 44 * mm;
    elegidas.forEach((id, i) => {
      const t = document.createElementNS(NS, 'text');
      let fs = 3.5 / 0.7 * mm;                                         // maiúscula da Cinzel = 0,7 em
      t.setAttribute('class', 'grabado-txt'); t.setAttribute('opacity', (1 - (G?.tono ?? 0.5)).toFixed(2));
      t.setAttribute('font-size', fs); t.setAttribute('text-anchor', 'start');
      t.textContent = texto;
      gFresas.append(t);
      const largo = t.getComputedTextLength();
      if (largo > max) { fs *= max / largo; t.setAttribute('font-size', fs); }
      // o texto começa em (haste, y0) e é girado −90° em volta desse ponto: lê de baixo para cima, e o
      // deslocamento de 0,35 em vira lateral, o que centra a maiúscula na haste
      const y0 = alturaFresas - 5 * mm;                                // começo do nome, 5 mm acima do suporte
      t.setAttribute('x', xs[i]); t.setAttribute('y', y0 + fs * 0.35);
      t.setAttribute('transform', `rotate(-90 ${xs[i]} ${y0})`);
    });
  }

  botones.forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    if (elegidas.includes(id)) { elegidas.splice(elegidas.indexOf(id), 1); return actualizar(); }
    if (elegidas.length < BASE) { elegidas.push(id); ultima = id; return actualizar(); }
    const n = elegidas.length, puede = n < MAX, extra = precios.fresa_extra;
    preguntar({
      titulo: n === BASE ? 'El soporte ya tiene seis fresas' : `El soporte tiene ${NUM[n]} fresas`,
      texto: puede
        ? `Para añadir ${nombre(id)}, el soporte puede crecer un hueco, hasta ${NUM[MAX]} como máximo. O cámbiala por una de las que ya has puesto.`
        : `Es el máximo: ${NUM[MAX]} fresas. Para añadir ${nombre(id)}, cámbiala por una de las que ya has puesto.`,
      ampliar: puede && `Añadir ${nombre(id)} con un hueco más (soporte de ${n + 1})` + (extra != null ? `, +${eur(extra)}` : ''),
      actuales: elegidas, nombreDe: nombre, foco: b,
      onAmpliar: () => { elegidas.push(id); ultima = id; actualizar(); },
      onSustituir: v => { elegidas[elegidas.indexOf(v)] = id; ultima = id; actualizar(); },
    });
  }));

  // ---------- unhas: 4 no kit, até 6 com suplemento; cada uma com a sua cor ----------
  const UNAS_KIT = 4;
  const fichas = $$('.una');
  const MAX_UNAS = fichas.length;
  const nomUna = id => fichas.find(f => f.dataset.id === id)?.dataset.nombre || id;
  const colores = {};                                 // id → nome da cor ('' = blanco)
  const unas = fichas.slice(0, UNAS_KIT).map(f => f.dataset.id);   // incluídas, na ordem
  let activa = unas[0];
  const radiosColor = $$('input[name="color-una"]');
  // cor de cada bolinha via CSSOM (a CSP do site não aceita style="" no HTML)
  radiosColor.forEach(r => r.closest('label').style.setProperty('--c', r.dataset.hex));
  const hexDe = nom => (radiosColor.find(r => r.value === nom) || radiosColor[0]).dataset.hex;
  const etapa = $('#unas-activa');

  function incluir(id) { unas.push(id); colores[id] = ''; activa = id; actualizar(); }
  fichas.forEach(f => {
    const id = f.dataset.id;
    f.querySelector('.una-sel').addEventListener('click', e => {
      if (unas.includes(id)) { activa = id; return actualizar(); }
      if (unas.length < UNAS_KIT) return incluir(id);
      const n = unas.length, puede = n < MAX_UNAS, extra = precios.una_extra;
      preguntar({
        titulo: n === UNAS_KIT ? 'El kit ya tiene cuatro uñas' : `El kit tiene ${NUM[n]} uñas`,
        texto: puede
          ? `Para añadir ${nomUna(id)}, el kit puede llevar una uña más, hasta ${NUM[MAX_UNAS]}, con suplemento. O cámbiala por una de las que ya has elegido.`
          : `Para añadir ${nomUna(id)}, cámbiala por una de las que ya has elegido.`,
        ampliar: puede && `Añadir ${nomUna(id)} (${n + 1} uñas)` + (extra != null ? `, +${eur(extra)}` : ''),
        actuales: unas, nombreDe: nomUna, foco: e.currentTarget,
        onAmpliar: () => incluir(id),
        onSustituir: v => { unas[unas.indexOf(v)] = id; delete colores[v]; colores[id] = ''; activa = id; actualizar(); },
      });
    });
    f.querySelector('.una-quitar').addEventListener('click', () => {
      unas.splice(unas.indexOf(id), 1); delete colores[id];
      if (activa === id) activa = unas[0] || null;
      actualizar();
      (activa ? fichas.find(x => x.dataset.id === activa) : f).querySelector('.una-sel').focus();
    });
  });
  radiosColor.forEach(r => r.addEventListener('change', () => { if (activa) { colores[activa] = r.value; actualizar(); } }));

  function pintarUnas() {
    fichas.forEach(f => {
      const id = f.dataset.id, dentro = unas.includes(id), sel = f.querySelector('.una-sel');
      f.classList.toggle('incluida', dentro);
      f.classList.toggle('activa', id === activa);
      sel.setAttribute('aria-pressed', id === activa);
      sel.setAttribute('aria-label', dentro ? `${nomUna(id)}, ${(colores[id] || 'blanco').toLowerCase()}: elegir su color` : `Añadir la uña ${nomUna(id)}`);
      f.style.setProperty('--c', dentro ? hexDe(colores[id]) : hexDe(''));
      f.querySelector('.una-color').textContent = dentro ? (colores[id] || 'Blanco') : 'Añadir';
      f.querySelector('.una-quitar').hidden = !dentro;
    });
    if (activa) {
      etapa.textContent = `Color de la uña ${nomUna(activa)}`;
      (radiosColor.find(x => x.value === colores[activa]) || radiosColor[0]).checked = true;
    } else etapa.textContent = 'Añade una uña para elegir su color';
    radiosColor.forEach(r => { r.disabled = !activa; });
  }

  // ---------- personalização (nome nas fresas; nome ou logo no suporte) ----------
  const perso = $('#perso'), persoNombre = $('#perso-nombre'), persoCampos = $('.perso-campos');
  perso.addEventListener('change', () => { persoCampos.hidden = !perso.checked; if (perso.checked) persoNombre.focus(); actualizar(); });
  persoNombre.addEventListener('input', () => actualizar());

  // prévia do suporte ao lado do campo (no passo 3 o suporte do passo 1 não está na tela)
  const vistaG = $('#vista-grabado');
  function dibujarGrabado() {
    if (!vistaG) return;
    const n = Math.max(BASE, elegidas.length), v = variante(n);
    vistaG.setAttribute('viewBox', `0 0 ${v.ancho} ${B.alto}`);
    vistaG.replaceChildren(...baseConGrabado(n, v.ancho, 0));
    ajustarGrabado(vistaG, v.ancho);
    pintarDedo();
  }

  // ---------- gravado no dedo: o mesmo nome ou logo, «enrolado» no cilindro do dedo ----------
  // Foto lisa dedo-liso-1000.webp no enquadramento da foto de exemplo; /assets/data/dedo.json diz onde fica o
  // gravado (centro e caixa do logo da Nailmetry na foto de exemplo), o eixo e o raio do dedo nessa altura e o
  // tom. O nome ou logo é desenhado plano e depois mapeado no cilindro: perto da borda as letras se comprimem e
  // clareiam, como na peça. Sem nome nem logo, volta a foto de exemplo (dedo com o logo da Nailmetry).
  const figDedo = document.querySelector('.paso.perso .grabado'), fotoDedo = figDedo?.querySelector('img');
  const capDedo = figDedo?.querySelector('figcaption'), capOrig = capDedo?.textContent, altOrig = fotoDedo?.alt;
  const srcOrig = fotoDedo?.getAttribute('src'), srcsetOrig = fotoDedo?.getAttribute('srcset');
  let dedoGeo = null, dedoBase = null, lienzo = null, vezDedo = 0;
  const cargarImg = src => new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = src; });
  if (figDedo) {
    // a foto vai para dentro de um <span> com o canvas por cima (como nos acessórios)
    const wrap = document.createElement('span'); wrap.className = 'grabado-dedo';
    fotoDedo.replaceWith(wrap); wrap.append(fotoDedo);
    lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-hidden', 'true'); lienzo.hidden = true; wrap.append(lienzo);
  }
  // gravado cortado (baixo relevo) na cor da peça: os traços ficam mais escuros, no tom medido na foto
  // (o alto relevo é só nas golas dos acessórios)
  function relevoKit(o, W, enr, x0, y0, bw, bh, tono) {
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const a = enr[y * bw + x]; if (!a) continue;
      const j = ((y + y0) * W + (x + x0)) * 4, f = 1 - a * (1 - tono);
      o[j] *= f; o[j + 1] *= f; o[j + 2] *= f;
    }
  }
  async function pintarDedo() {
    if (!figDedo) return;
    const g = grabadoActual('dedo'), minha = ++vezDedo;
    if (!g) {
      lienzo.hidden = true;
      if (fotoDedo.getAttribute('src') !== srcOrig) { fotoDedo.setAttribute('srcset', srcsetOrig); fotoDedo.setAttribute('src', srcOrig); }
      fotoDedo.alt = altOrig; capDedo.textContent = capOrig;
      return;
    }
    try {
      dedoGeo ||= await fetch('/assets/data/dedo.json').then(r => r.json());
      dedoBase ||= await cargarImg('/assets/img/dedo-liso-1000.webp');
      const logoImg = g.logo ? await cargarImg(g.logo.url) : null;
      if (minha !== vezDedo) return;                                   // outra mudança chegou no meio
      const D = dedoGeo, W = D.ancho, H = D.alto;
      // 1) plano: texto (Cinzel, a altura da maiúscula do NAILMETRY da foto) ou logo na caixa do logo da Nailmetry
      const plano = Object.assign(document.createElement('canvas'), { width: W, height: H }), p = plano.getContext('2d');
      p.fillStyle = '#000'; p.textAlign = 'center'; p.textBaseline = 'alphabetic';
      if (g.texto) {
        let fs = 54;                                                     // maiúscula = 0,7 em ≈ 38 px
        p.font = `700 ${fs}px "Cinzel Grabado", Georgia, serif`;
        const max = D.raio * 1.35, larg = p.measureText(g.texto).width;   // cabe na frente do dedo
        if (larg > max) { fs *= max / larg; p.font = `700 ${fs}px "Cinzel Grabado", Georgia, serif`; }
        p.fillText(g.texto, D.dedo_cx, D.cy + fs * 0.35);
      } else {
        const k = Math.min(D.caja.ancho / logoImg.width, D.caja.alto / logoImg.height), w = logoImg.width * k, h = logoImg.height * k;
        p.drawImage(logoImg, D.dedo_cx - w / 2, D.cy - h / 2, w, h);
      }
      const tinta = p.getImageData(0, 0, W, H).data;
      // 2) dedo liso + tinta enrolada no cilindro: coluna x da foto ← coluna do plano no arco correspondente
      const out = Object.assign(document.createElement('canvas'), { width: W, height: H }), o = out.getContext('2d');
      o.drawImage(dedoBase, 0, 0, W, H);
      const img = o.getImageData(0, 0, W, H), d = img.data, R = D.raio;
      // tinta enrolada no cilindro, só na faixa do gravado
      const x0 = Math.max(0, D.dedo_cx - R + 1), x1 = Math.min(W, D.dedo_cx + R), y0 = Math.max(0, Math.round(D.cy - D.caja.alto)), y1 = Math.min(H, Math.round(D.cy + D.caja.alto));
      const bw = x1 - x0, bh = y1 - y0, enr = new Float32Array(bw * bh);
      for (let x = x0; x < x1; x++) {
        const th = Math.asin((x - D.dedo_cx) / R), sx = Math.round(D.dedo_cx + th * R);
        if (sx < 0 || sx >= W) continue;
        const luz = Math.sqrt(Math.cos(th));                              // perto da borda o gravado some na curva
        for (let y = y0; y < y1; y++) enr[(y - y0) * bw + (x - x0)] = tinta[(y * W + sx) * 4 + 3] / 255 * luz;
      }
      relevoKit(d, W, enr, x0, y0, bw, bh, D.tono);
      if (minha !== vezDedo) return;
      lienzo.width = W; lienzo.height = H;
      lienzo.getContext('2d').putImageData(img, 0, 0);
      lienzo.hidden = false;
      fotoDedo.alt = g.texto ? `Dedo de demostración con «${g.texto}» grabado por debajo de la uña (vista aproximada)` : 'Dedo de demostración con tu logotipo grabado por debajo de la uña (vista aproximada)';
      capDedo.textContent = 'Así quedaría en el dedo. Vista aproximada: el grabado real es en bajo relieve, del mismo color que la pieza.';
    } catch { lienzo.hidden = true; }                                    // sem os dados do dedo: fica a foto de exemplo
  }
  // a Cinzel chega depois: com ela carregada, o nome é medido e desenhado de novo
  document.fonts?.load('10px "Cinzel Grabado"').then(() => actualizar()).catch(() => {});

  // logo da cliente: fica só no navegador dela; vira uma silhueta de uma cor, como sai gravado
  const persoLogo = $('#perso-logo'), logoQuitar = $('#perso-logo-quitar'), logoAviso = $('#perso-logo-aviso');
  function leerImagen(file) {
    return new Promise((ok, err) => {
      const r = new FileReader();
      r.onload = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = r.result; };
      r.onerror = err; r.readAsDataURL(file);
    });
  }
  function silueta(im) {
    const k = Math.min(1, 800 / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height));
    const w = Math.max(1, Math.round((im.naturalWidth || im.width) * k)), h = Math.max(1, Math.round((im.naturalHeight || im.height) * k));
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(im, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h), p = d.data, n = w * h;
    // com transparência, a tinta é o que não é transparente; sem, separa claro e escuro (Otsu) e a tinta é a parte menor
    let transp = 0; for (let i = 3; i < p.length; i += 4) if (p[i] < 200) transp++;
    const tinta = new Uint8Array(n);
    if (transp > n * 0.05) for (let j = 0; j < n; j++) tinta[j] = p[j * 4 + 3] > 128 ? 1 : 0;
    else {
      const L = j => 0.2126 * p[j * 4] + 0.7152 * p[j * 4 + 1] + 0.0722 * p[j * 4 + 2], hist = new Array(256).fill(0);
      for (let j = 0; j < n; j++) hist[Math.round(L(j))]++;
      let tot = 0; for (let v = 0; v < 256; v++) tot += v * hist[v];
      let wB = 0, sB = 0, melhor = 0, corte = 128;
      for (let v = 0; v < 256; v++) { wB += hist[v]; if (!wB) continue; const wF = n - wB; if (!wF) break; sB += v * hist[v]; const mB = sB / wB, mF = (tot - sB) / wF, s = wB * wF * (mB - mF) ** 2; if (s > melhor) { melhor = s; corte = v; } }
      let escuros = 0; for (let j = 0; j < n; j++) if (L(j) <= corte) { tinta[j] = 1; escuros++; }
      if (escuros > n / 2) for (let j = 0; j < n; j++) tinta[j] ^= 1;   // logo claro em fundo escuro
    }
    // logo de várias cores (ex.: letra escura dentro de um quadrado colorido): onde duas cores diferentes da tinta
    // se encostam, fica uma linha sem gravar; assim a letra aparece como contorno e não some no bloco cheio
    const R = Math.max(1, Math.round(Math.max(w, h) / 300));
    const cor = j => [p[j * 4], p[j * 4 + 1], p[j * 4 + 2]];
    const corte2 = new Uint8Array(n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const j = y * w + x; if (!tinta[j]) continue;
      const [r, g, b] = cor(j);
      for (let dy = -R; dy <= R && !corte2[j]; dy++) for (let dx = -R; dx <= R; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const k = yy * w + xx; if (!tinta[k]) continue;
        const [r2, g2, b2] = cor(k);
        // só a cor mais clara do par vira linha: a mais escura (a letra) continua inteira
        if ((r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2 > 70 ** 2 && r + g + b > r2 + g2 + b2) { corte2[j] = 1; break; }
      }
    }
    for (let j = 0; j < n; j++) if (corte2[j]) tinta[j] = 0;
    // recorta na tinta
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tinta[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, o = Object.assign(document.createElement('canvas'), { width: cw, height: ch });
    const od = o.getContext('2d').createImageData(cw, ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (tinta[(y + y0) * w + x + x0]) od.data[(y * cw + x) * 4 + 3] = 255;
    o.getContext('2d').putImageData(od, 0, 0);
    return { url: o.toDataURL('image/png'), w: cw, h: ch };
  }
  // os acessórios usam a mesma silhueta e trazem o logo do kit, se a cliente já escolheu um
  window.nmSilueta = { leerImagen, silueta };
  persoLogo?.addEventListener('change', async () => {
    const f = persoLogo.files[0];
    logoAviso.textContent = '';
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) { logoAviso.textContent = 'La imagen pesa demasiado (máximo 10 MB).'; persoLogo.value = ''; return; }
    try {
      const s = silueta(await leerImagen(f));
      if (!s) { logoAviso.textContent = 'No hemos encontrado el dibujo en la imagen. Prueba con otra, mejor con fondo blanco o transparente.'; persoLogo.value = ''; return; }
      // com o logo novo, as duas peças passam a mostrá-lo; a cliente pode voltar uma delas para o nome
      if (!logoPerso) { destino.soporte = destino.dedo = 'logo'; }
      logoPerso = s; window.nmLogoKit = s; logoQuitar.hidden = false;
    } catch { logoAviso.textContent = 'No hemos podido abrir esta imagen. Prueba con un PNG o un JPG.'; persoLogo.value = ''; return; }
    actualizar();
  });
  logoQuitar?.addEventListener('click', () => { logoPerso = null; window.nmLogoKit = null; destino.soporte = destino.dedo = 'nombre'; persoLogo.value = ''; logoQuitar.hidden = true; actualizar(); persoLogo.focus(); });
  // escolha por peça: «Nombre» ou «Logotipo» (sem logo carregado, «Logotipo» fica desativado)
  const radiosDestino = $$('input[name="donde-soporte"], input[name="donde-dedo"]');
  radiosDestino.forEach(r => r.addEventListener('change', () => { destino[r.name.slice(6)] = r.value; actualizar(); }));
  function pintarDestino() {
    radiosDestino.forEach(r => {
      if (r.value === 'logo') r.disabled = !logoPerso;
      r.checked = destino[r.name.slice(6)] === r.value;
    });
  }
  const txtDestino = pieza => (logoPerso && destino[pieza] === 'logo') ? 'logotipo' : 'nombre';

  // ---------- resumo, preço e WhatsApp ----------
  const enviar = $('#enviar'), WA = enviar.getAttribute('href').split('?')[0];
  function actualizar() {
    pintarDestino();
    dibujar();
    dibujarGrabado();
    pintarUnas();
    botones.forEach(b => {
      const i = elegidas.indexOf(b.dataset.id);
      b.setAttribute('aria-pressed', i >= 0);
      b.dataset.pos = i >= 0 ? i + 1 : '';
    });
    const n = elegidas.length, huecos = Math.max(BASE, n);
    const txtFresas = lista(elegidas, nombre);
    // no celular só a contagem (o suporte fica preso no topo e precisa ser baixo); no computador, a lista
    const corto = document.createElement('span'); corto.className = 'corto';
    corto.textContent = n ? `${n} de ${huecos} huecos ocupados.` : 'Toca una fresa para ponerla en el soporte.';
    const largo = document.createElement('span'); largo.className = 'largo';
    largo.textContent = n ? `Soporte de ${huecos} huecos: ${txtFresas}.${n < BASE ? ` Faltan ${NUM[BASE - n]}.` : ''}` : `Soporte de ${huecos} huecos, sin fresas todavía.`;
    $('#vista-estado').replaceChildren(corto, largo);

    const nu = unas.length;
    const coloreadas = unas.filter(id => colores[id]);
    const txtUnas = nu ? unas.map(id => `${nomUna(id)} en ${(colores[id] || 'blanco').toLowerCase()}`).join('; ') : 'Ninguna';
    $('[data-resumen="fresas"]').textContent = n ? `${txtFresas}${n < BASE ? ` (faltan ${NUM[BASE - n]})` : ''}` : 'Ninguna todavía';
    $('[data-resumen="soporte"]').textContent = `${huecos} huecos`;
    $('[data-resumen="unas"]').textContent = txtUnas + (nu < UNAS_KIT ? ` (faltan ${NUM[UNAS_KIT - nu]})` : '');

    // personalização
    const nombrePerso = persoNombre.value.trim();
    $('[data-resumen="perso"]').textContent = perso.checked
      ? (nombrePerso ? `Sí, con «${nombrePerso}»` : 'Sí (falta el nombre)') + `. Soporte: ${txtDestino('soporte')}; dedo: ${txtDestino('dedo')}`
      : 'No';

    // acessórios (seção «Accesorios», accesorios.js): entram no resumo, no total e na mensagem
    const acc = window.nmAccesorios || { lista: [], total: null, texto: '' };
    $('[data-resumen-acc]').hidden = !acc.lista.length;
    $('[data-resumen="accesorios"]').textContent = acc.texto;

    // preço: kit + extras; só quando todos os valores necessários existem
    const p = precios;
    const fx = Math.max(0, n - BASE), ux = Math.max(0, nu - UNAS_KIT);
    const partes = [];          // [texto, valor] para o detalhe do total
    let total = null;
    if (p.kit != null && (!fx || p.fresa_extra != null) && (!ux || p.una_extra != null)
      && (!coloreadas.length || p.colores_unas != null) && (!perso.checked || p.personalizacion != null)
      && (!acc.lista.length || acc.total != null)) {
      partes.push(['kit básico', p.kit]);
      if (coloreadas.length) partes.push(['uñas de color', p.colores_unas]);
      if (perso.checked) partes.push(['personalización', p.personalizacion]);
      if (fx) partes.push([`${fx} ${fx === 1 ? 'fresa' : 'fresas'} de más`, fx * p.fresa_extra]);
      if (ux) partes.push([`${ux} ${ux === 1 ? 'uña' : 'uñas'} de más`, ux * p.una_extra]);
      if (acc.lista.length) partes.push(['accesorios', acc.total]);
      total = partes.reduce((s, [, v]) => s + v, 0);
    }
    $('[data-precio]').hidden = total == null;
    if (total != null) {
      $('[data-resumen="total"]').textContent = eur(total);
      $('[data-resumen="desglose"]').textContent = partes.length > 1 ? partes.map(([t, v]) => `${t} ${eur(v)}`).join(' + ') : '';
    }

    const lineas = [
      'Hola, quiero el kit didáctico de Nailmetry con esta elección:',
      `Fresas (${n}):${n ? '' : ' aún no las he elegido'}`,
      ...elegidas.map(id => `${botones.find(b => b.dataset.id === id)?.dataset.num || '-'}. ${nombre(id)}`),
      ...(n && n < BASE ? [`Me faltan ${NUM[BASE - n]} por elegir.`] : []),
      `Soporte: ${huecos} huecos`,
      `Uñas (${nu}):${nu ? '' : ' aún no las he elegido'}`,
      ...unas.map((id, i) => `${i + 1}. ${nomUna(id)} en ${(colores[id] || 'blanco').toLowerCase()}`),
      ...(nu && nu < UNAS_KIT ? [`Me faltan ${NUM[UNAS_KIT - nu]} por elegir.`] : []),
      perso.checked
        ? `Personalización: sí, con el nombre «${nombrePerso || '(te lo digo por aquí)'}» en las fresas. Soporte: con mi ${txtDestino('soporte')}. Dedo: con mi ${txtDestino('dedo')}.${logoPerso && (destino.soporte === 'logo' || destino.dedo === 'logo') ? ' Te envío el logotipo por aquí (lo he probado en la web).' : ''}`
        : 'Personalización: no',
      ...(acc.lista.length ? [`Accesorios: ${acc.texto}`] : []),
      ...(acc.conLogo ? ['Para los accesorios te envío el logotipo o el nombre de mi academia por aquí.'] : []),
      ...(total != null ? [`Total indicado en la web: ${eur(total)} (${partes.map(([t, v]) => `${t} ${eur(v)}`).join(' + ')})`] : []),
      total != null ? '¿Me confirmas el envío y el plazo de entrega? Pagaré con PayPal.' : '¿Me dices el precio y el plazo de entrega? Pagaré con PayPal.',
    ];
    enviar.href = `${WA}?text=${encodeURIComponent(lineas.join('\n'))}`;
  }
  unas.forEach(id => { colores[id] = ''; });

  // textos de preço nos passos (data-precio-txt = campo de precios.json; {p} = valor). Sem valor, ficam escondidos.
  $$('[data-precio-txt]').forEach(el => {
    const v = precios[el.dataset.precioTxt];
    el.hidden = v == null;
    if (v != null) el.textContent = el.dataset.plantilla.replace('{p}', eur(v));
  });

  document.addEventListener('nm:accesorios', () => actualizar());
  actualizar();
})();
