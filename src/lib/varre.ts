/**
 * No celular não existe passar o mouse: a linha de cada link se completa uma vez, quando ele aparece na tela.
 * O observador cobre também o que entra depois, como a janela do projeto e a troca de página.
 */
export function ligaVarre() {
  if (!matchMedia('(hover: none)').matches) return;
  const vista = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (!isIntersecting) continue;
        vista.unobserve(target);
        setTimeout(() => target.classList.add('completa'), 250);
      }
    },
    { threshold: 1, rootMargin: '0px 0px -8% 0px' }
  );
  const procura = (raiz: ParentNode) =>
    raiz.querySelectorAll('.varre:not(.varre--nav, .completa)').forEach((el) => vista.observe(el));
  procura(document);
  new MutationObserver((mudancas) => {
    for (const { addedNodes } of mudancas)
      addedNodes.forEach((no) => no instanceof Element && procura(no.parentElement ?? no));
  }).observe(document.body, { childList: true, subtree: true });
}
