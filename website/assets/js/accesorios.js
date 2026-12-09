// «Accesorios para tu mesa» (linha Estudio Nailmetry): o set (sem logotipo ou com o da academia) e as
// peças avulsas, algumas com o nome ou logotipo da academia por um valor a mais, com pedido por WhatsApp.
// A escolha também vai para o resumo do «Monta tu kit»: fica em window.nmAccesorios e o evento
// «nm:accesorios» avisa o kit.js. Preços: precios.json → accesorios.
(async () => {
  const sec = document.querySelector('#accesorios');
  if (!sec) return;
  const $ = (s, r = sec) => r.querySelector(s);
  const $$ = (s, r = sec) => [...r.querySelectorAll(s)];
  const precios = (await fetch('/assets/data/precios.json').then(r => r.json()).catch(() => ({}))).accesorios || {};
  const eur = n => `${n.toLocaleString('es-ES')} €`;   // espaço fixo: o número não se separa do €
  const extra = precios.personalizacion_pieza;

  const piezas = $$('.acc-sel');
  const opciones = $$('[data-acc-set]');
  const persos = $$('[data-acc-perso]');            // casinhas «con el nombre o logotipo», por peça
  const persoDe = id => persos.find(c => c.dataset.accPerso === id);
  const nombre = id => sec.querySelector(`[data-acc="${id}"], [data-acc-set="${id}"]`).dataset.nombre;
  const elegidas = new Set();          // peças avulsas
  let set = null;                      // 'set_sin_logo' | 'set_con_logo' | null
  const enviar = $('#acc-enviar'), WA = enviar.getAttribute('href').split('?')[0];

  // preços nos botões; sem valor, o botão mostra só o nome
  $$('[data-precio-acc]').forEach(el => { const v = precios[el.dataset.precioAcc]; el.textContent = v != null ? eur(v) : ''; });
  $$('[data-precio-perso]').forEach(el => { el.textContent = extra != null ? ` (+${eur(extra)})` : ''; });

  function estado() {
    const sueltas = piezas.map(b => b.dataset.acc).filter(id => elegidas.has(id));
    const items = [
      ...(set ? [{ id: set, texto: nombre(set), precio: precios[set] }] : []),
      ...sueltas.map(id => {
        const conNombre = !!persoDe(id)?.checked;
        return {
          id, conNombre,
          texto: nombre(id) + (conNombre ? ' con el nombre o logotipo de mi academia' : ''),
          precio: precios[id] == null || (conNombre && extra == null) ? null : precios[id] + (conNombre ? extra : 0),
        };
      }),
    ];
    const total = items.length && items.every(i => i.precio != null) ? items.reduce((s, i) => s + i.precio, 0) : null;
    const conLogo = set === 'set_con_logo' || items.some(i => i.conNombre);
    // cores escolhidas no seletor (accesorios-colores.js); valem para todas as peças do pedido
    const col = window.nmColoresAcc;
    const colores = col ? `${col.cuerpo} con detalles en ${col.detalle}` : '';
    const texto = items.map(i => i.texto).join('; ') + (items.length && colores ? ` (colores: ${colores})` : '');
    return { lista: items.map(i => i.id), items, total, set, conLogo, colores, texto };
  }

  function actualizar() {
    const e = estado();
    piezas.forEach(b => {
      const on = elegidas.has(b.dataset.acc);
      b.setAttribute('aria-pressed', on);
      $('.acc-accion', b).textContent = on ? 'Añadido' : 'Añadir';
      const c = persoDe(b.dataset.acc);
      if (c) c.closest('label').hidden = !on;
    });
    opciones.forEach(b => b.setAttribute('aria-pressed', b.dataset.accSet === set));
    $('[data-acc-logo="set"]').hidden = set !== 'set_con_logo';
    $('[data-acc-logo="piezas"]').hidden = !e.items.some(i => i.conNombre);

    $('[data-acc-resumen]').textContent = e.items.length
      ? `${e.texto}${e.total != null ? `: ${eur(e.total)}` : ''}.`
      : 'Todavía no has elegido nada. Añade el set o alguna pieza y aquí verás el total.';
    $$('[data-acc-acciones]').forEach(el => { el.hidden = !e.items.length; });
    $('[data-acc-resumen]').classList.toggle('vacio', !e.items.length);

    const lineas = [
      'Hola, quiero estos accesorios de Nailmetry:',
      ...e.items.map((it, i) => `${i + 1}. ${it.texto}${it.precio != null ? ` (${eur(it.precio)})` : ''}`),
      ...(e.colores ? [`Colores: ${e.colores}.`] : []),
      ...(e.conLogo ? ['Te envío el logotipo o el nombre de mi academia por aquí.'] : []),
      ...(e.total != null ? [`Total indicado en la web: ${eur(e.total)}`] : []),
      e.total != null ? '¿Me confirmas el envío y el plazo de entrega? Pagaré con PayPal.' : '¿Me dices el precio y el plazo de entrega? Pagaré con PayPal.',
    ];
    enviar.href = `${WA}?text=${encodeURIComponent(lineas.join('\n'))}`;

    window.nmAccesorios = e;
    document.dispatchEvent(new CustomEvent('nm:accesorios', { detail: e }));
  }

  piezas.forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.acc;
    if (elegidas.has(id)) { elegidas.delete(id); const c = persoDe(id); if (c) c.checked = false; }
    else elegidas.add(id);
    actualizar();
  }));
  persos.forEach(c => c.addEventListener('change', actualizar));
  document.addEventListener('nm:colores', actualizar);
  // o set é um só: escolher uma opção troca a outra; tocar de novo na escolhida tira o set
  opciones.forEach(b => b.addEventListener('click', () => {
    set = set === b.dataset.accSet ? null : b.dataset.accSet;
    actualizar();
  }));
  actualizar();
})();
