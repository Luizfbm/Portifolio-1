/* Só nesta branch de teste: troca fonte e seta sem recarregar. Não vai para a main. */
const q = new URLSearchParams(location.search);
export const opc = { fonte: q.get('fonte') || 'a', seta: q.get('seta') || 'b' };
const raiz = document.documentElement;
const aplica = () => { for (const k of ['fonte', 'seta']) raiz.dataset[k] = opc[k]; };
aplica();
export function barra(aoTrocar) {
  if (q.has('limpo')) return;
  const G = { fonte: [['0', 'atual'], ['a', 'só detalhes'], ['b', 'tudo']], seta: [['0', 'chaves'], ['a', 'blocos'], ['b', 'à mão']] };
  const el = document.createElement('div'); el.className = 'barra-teste';
  el.innerHTML = Object.entries(G).map(([g, v]) => `<div><b>${g}</b>${v.map(([k, n]) => `<button type="button" data-g="${g}" data-k="${k}">${n}</button>`).join('')}</div>`).join('');
  const marca = () => el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', opc[b.dataset.g] === b.dataset.k));
  el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; opc[b.dataset.g] = b.dataset.k; aplica(); marca(); aoTrocar(); });
  marca(); document.body.append(el);
}
