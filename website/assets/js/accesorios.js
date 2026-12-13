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

  // ---------- nome ou logo da cliente nos acessórios (bloco próprio; vem preenchido do kit) ----------
  // peças personalizáveis: set com logo (ponta da bandeja) e as peças com a casinha marcada (gola, frente do suporte do torno, ao lado do pote da paleta)
  const FOTO = { set: 'set', portapinceles: 'grande-portapinceles', portaalgodon: 'grande-portaalgodon', soporte_torno: 'grande-soporte-torno', paleta_tips: 'grande-paleta-tips' };
  const NOME_PECA = { set: 'Set', portapinceles: 'Portapinceles', portaalgodon: 'Portaalgodón', soporte_torno: 'Soporte para torno', paleta_tips: 'Paleta' };
  const grabado = { nombre: '', logo: null, destino: { set: 'nombre', portapinceles: 'nombre', portaalgodon: 'nombre', soporte_torno: 'nombre', paleta_tips: 'nombre' } };
  const usaLogo = id => !!grabado.logo && grabado.destino[id] === 'logo';
  const bloque = $('[data-acc-grabado]'), inNombre = $('#acc-nombre'), inLogo = $('#acc-logo'), quitar = $('#acc-logo-quitar'), aviso = $('#acc-logo-aviso'), donde = $('[data-acc-donde]');
  const activos = () => [...(set === 'set_con_logo' ? ['set'] : []), ...['portapinceles', 'portaalgodon', 'soporte_torno', 'paleta_tips'].filter(id => elegidas.has(id) && persoDe(id)?.checked)];
  function pintarGrabado() {
    const ids = activos();
    const abrir = ids.length && bloque.hidden;
    bloque.hidden = !ids.length;
    // ao abrir, traz o que a cliente já pôs no kit (nome e logo), se aqui ainda está vazio
    if (abrir) {
      const kitNombre = document.querySelector('#perso-nombre')?.value.trim();
      if (!inNombre.value && kitNombre) { inNombre.value = kitNombre; grabado.nombre = kitNombre; }
      if (!grabado.logo && window.nmLogoKit) { grabado.logo = window.nmLogoKit; quitar.hidden = false; for (const k in grabado.destino) grabado.destino[k] = 'logo'; }
    }
    // uma linha por peça personalizada: Nombre / Logotipo (sem logo, «Logotipo» desativado)
    donde.querySelectorAll('.perso-fila').forEach(el => el.remove());
    for (const id of ids) {
      const fila = document.createElement('div'); fila.className = 'perso-fila'; fila.setAttribute('role', 'radiogroup'); fila.setAttribute('aria-label', NOME_PECA[id]);
      const t = document.createElement('span'); t.className = 'perso-pieza'; t.textContent = NOME_PECA[id]; fila.append(t);
      for (const [v, rot] of [['nombre', 'Nombre'], ['logo', 'Logotipo']]) {
        const l = document.createElement('label'), i = document.createElement('input'), sp = document.createElement('span');
        l.className = 'opcion'; i.type = 'radio'; i.name = `acc-donde-${id}`; i.value = v;
        i.checked = v === 'logo' ? usaLogo(id) : !usaLogo(id); i.disabled = v === 'logo' && !grabado.logo;
        i.addEventListener('change', () => { grabado.destino[id] = v; actualizar(); });
        sp.textContent = rot; l.append(i, sp); fila.append(l);
      }
      donde.append(fila);
    }
    // para a pintura (accesorios-colores.js): o que vai em cada foto grande
    // também nas peças personalizáveis que ainda não estão no pedido, para a cliente ver como ficaria;
    // nas que estão no pedido sem personalização (set sin logotipo, peça sem a casinha), fica a foto normal
    const porFoto = {};
    const mostra = id => ids.includes(id) || (id === 'set' ? !set : !elegidas.has(id));
    for (const id of Object.keys(FOTO)) if (mostra(id)) porFoto[FOTO[id]] = usaLogo(id) ? { logo: grabado.logo } : grabado.nombre ? { texto: grabado.nombre } : null;
    // set «sin logotipo»: a ponta da bandeja aparece lisa, como a cliente vai receber
    if (set === 'set_sin_logo') porFoto.set = { liso: true };
    const chave = JSON.stringify([porFoto, grabado.logo?.url?.length]);
    if (chave !== pintarGrabado.ultima) { pintarGrabado.ultima = chave; window.nmGrabadoAcc = porFoto; document.dispatchEvent(new CustomEvent('nm:grabado-acc')); }
  }
  inNombre.addEventListener('input', () => { grabado.nombre = inNombre.value.trim(); actualizar(); });
  inLogo.addEventListener('change', async () => {
    const f = inLogo.files[0]; aviso.textContent = ''; if (!f) return;
    const G = window.nmSilueta;
    if (!G) { aviso.textContent = 'No hemos podido abrir esta imagen.'; return; }
    if (f.size > 10 * 1024 * 1024) { aviso.textContent = 'La imagen pesa demasiado (máximo 10 MB).'; inLogo.value = ''; return; }
    try {
      const sil = G.silueta(await G.leerImagen(f));
      if (!sil) { aviso.textContent = 'No hemos encontrado el dibujo en la imagen. Prueba con otra, mejor con fondo blanco o transparente.'; inLogo.value = ''; return; }
      if (!grabado.logo) for (const k in grabado.destino) grabado.destino[k] = 'logo';   // logo novo: as peças passam a mostrá-lo
      grabado.logo = sil; quitar.hidden = false;
    } catch { aviso.textContent = 'No hemos podido abrir esta imagen. Prueba con un PNG o un JPG.'; inLogo.value = ''; return; }
    actualizar();
  });
  quitar.addEventListener('click', () => { grabado.logo = null; for (const k in grabado.destino) grabado.destino[k] = 'nombre'; inLogo.value = ''; quitar.hidden = true; actualizar(); inLogo.focus(); });

  function estado() {
    const sueltas = piezas.map(b => b.dataset.acc).filter(id => elegidas.has(id));
    const items = [
      ...(set ? [{ id: set, texto: set === 'set_con_logo' ? (usaLogo('set') ? 'Set de escritorio Nailmetry con mi logotipo' : 'Set de escritorio Nailmetry con el nombre de mi academia') : nombre(set), precio: precios[set] }] : []),
      ...sueltas.map(id => {
        const conNombre = !!persoDe(id)?.checked;
        return {
          id, conNombre,
          texto: nombre(id) + (conNombre ? (usaLogo(id) ? ' con mi logotipo' : ' con el nombre de mi academia') : ''),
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
    pintarGrabado(e);

    $('[data-acc-resumen]').textContent = e.items.length
      ? `${e.texto}${e.total != null ? `: ${eur(e.total)}` : ''}.`
      : 'Todavía no has elegido nada. Añade el set o alguna pieza y aquí verás el total.';
    $$('[data-acc-acciones]').forEach(el => { el.hidden = !e.items.length; });
    $('[data-acc-resumen]').classList.toggle('vacio', !e.items.length);

    const lineas = [
      'Hola, quiero estos accesorios de Nailmetry:',
      ...e.items.map((it, i) => `${i + 1}. ${it.texto}${it.precio != null ? ` (${eur(it.precio)})` : ''}`),
      ...(e.colores ? [`Colores: ${e.colores}.`] : []),
      ...(e.conLogo && grabado.nombre ? [`Nombre para grabar: ${grabado.nombre}`] : []),
      ...(e.conLogo && e.items.some(i => usaLogo(i.id === 'set_con_logo' ? 'set' : i.id)) ? ['Te envío el logotipo por aquí (lo he probado en la web).'] : e.conLogo && !grabado.nombre ? ['Te envío el nombre o el logotipo de mi academia por aquí.'] : []),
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
