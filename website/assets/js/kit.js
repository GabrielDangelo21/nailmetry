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
  function dibujar() {
    const n = Math.max(BASE, elegidas.length), v = variante(n);
    // largura fixa = suporte máximo, para a vista não mudar de tamanho a cada fresa
    const anchoMax = variante(MAX).ancho;
    const off = (Math.max(v.ancho, anchoMax) - v.ancho) / 2;
    svg.setAttribute('viewBox', `${-off} 0 ${Math.max(v.ancho, anchoMax)} ${yBase + B.alto}`);
    gBase.replaceChildren(img(`/assets/img/kit/base-${Math.min(9, n)}.webp`, 0, yBase, v.ancho, B.alto));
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
      const el = img(`/assets/img/kit/${id}.webp`, xs[i] - f.ancho / 2, alturaFresas - f.alto, f.ancho, f.alto, id === ultima ? 'entra' : '');
      const t = document.createElementNS(NS, 'title'); t.textContent = nombre(id); el.append(t);
      return el;
    }));
    ultima = null;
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

  // ---------- resumo, preço e WhatsApp ----------
  const enviar = $('#enviar'), WA = enviar.getAttribute('href').split('?')[0];
  function actualizar() {
    dibujar();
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
      ? (nombrePerso ? `Sí, con «${nombrePerso}»` : 'Sí (falta el nombre)')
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
      ...elegidas.map((id, i) => `${i + 1}. ${nombre(id)}`),
      ...(n && n < BASE ? [`Me faltan ${NUM[BASE - n]} por elegir.`] : []),
      `Soporte: ${huecos} huecos`,
      `Uñas (${nu}):${nu ? '' : ' aún no las he elegido'}`,
      ...unas.map((id, i) => `${i + 1}. ${nomUna(id)} en ${(colores[id] || 'blanco').toLowerCase()}`),
      ...(nu && nu < UNAS_KIT ? [`Me faltan ${NUM[UNAS_KIT - nu]} por elegir.`] : []),
      perso.checked
        ? `Personalización: sí, con el nombre «${nombrePerso || '(te lo digo por aquí)'}». Si quiero el logotipo en el soporte, te lo envío por aquí.`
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
