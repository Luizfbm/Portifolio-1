/** O outro lado do site (home ou páginas de dentro) baixa enquanto a pessoa lê, para a troca de página não passar pelo vazio. */
export function adianta() {
  const url = document.querySelector<HTMLMetaElement>('meta[name="outro-lado"]')?.content;
  const rede = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!url || rede?.saveData) return;
  const baixa = () => document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: url }));
  addEventListener('load', () => setTimeout(baixa, 2500), { once: true });
}
