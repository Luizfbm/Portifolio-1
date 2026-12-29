/**
 * No celular, tocar num print aumenta a imagem ali mesmo, no ponto tocado, e o dedo passeia por ela. Tocar de novo volta.
 * Vale para as páginas de dentro e para a janela do projeto, por isso o clique é ouvido no documento.
 */
const LARGURA = 900;

export function ligaLupa() {
  const estreito = matchMedia('(max-width: 700px)');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('click', (e) => {
    const lupa = estreito.matches && e.target instanceof Element ? e.target.closest<HTMLElement>('.lupa') : null;
    const tela = lupa?.querySelector<HTMLElement>('.lupa__tela');
    const img = tela?.querySelector('img');
    if (!lupa || !tela || !img) return;
    const antes = img.getBoundingClientRect();
    const noBotao = (e.target as Element).closest('.lupa__botao');
    const px = noBotao ? 0.5 : (e.clientX - antes.left) / antes.width;
    const py = noBotao ? 0.5 : (e.clientY - antes.top) / antes.height;
    const perto = lupa.classList.toggle('perto');
    lupa.querySelector('.lupa__botao')?.setAttribute('aria-pressed', String(perto));
    if (perto) tela.scrollLeft = px * LARGURA - (noBotao ? tela.clientWidth / 2 : e.clientX - tela.getBoundingClientRect().left);
    // a imagem mudou de altura: rola o que falta para o ponto tocado continuar debaixo do dedo
    (lupa.closest('.caso-folha') ?? window).scrollBy(0, py * (img.getBoundingClientRect().height - antes.height));
    if (calmo.matches) return;
    const depois = img.getBoundingClientRect();
    const dx = antes.left - depois.left;
    const dy = antes.top - depois.top;
    img.animate(
      [{ transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${antes.width / depois.width})` }, { transformOrigin: '0 0', transform: 'none' }],
      { duration: 260, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
    );
  });
}
