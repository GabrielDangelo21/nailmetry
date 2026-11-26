// Linha sob o cabeçalho quando a página rola. Nada mais roda no site.
const header = document.querySelector('.site-header');
if (header) {
  const update = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', update, { passive: true });
  update();
}
