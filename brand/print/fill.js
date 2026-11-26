// Preenche os campos [data-k="grupo.campo"] com brand/print/datos.json.
// Campos entre colchetes ficam marcados como pendentes.
fetch('datos.json').then(r => r.json()).then(d => {
  document.querySelectorAll('[data-k]').forEach(el => {
    const v = el.dataset.k.split('.').reduce((o, k) => o?.[k], d) ?? '';
    el.textContent = v;
    if (/^\[.*\]$/.test(v)) el.classList.add('pend');
  });
});
