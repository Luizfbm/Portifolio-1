import medidas from '../data/arquitetura.json';

/** Os dois desenhos de cada arquitetura, gerados por scripts/arquitetura/gerar.py: o largo e o de celular. */
const um = (nome: string) => {
  const arquivo = `${nome}.svg`;
  const [w, h] = (medidas as unknown as Record<string, [number, number]>)[arquivo];
  return { src: `/assets/arquitetura/${arquivo}`, w, h };
};

export const CELULAR = '(max-width: 700px)';

export const desenhos = (slug: string, locale: 'pt' | 'en') => {
  const nome = locale === 'en' ? `${slug}-en` : slug;
  return { largo: um(nome), celular: um(`${nome}-celular`) };
};
