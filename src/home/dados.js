import { siteContent, person } from '../data/site.ts';
import { getCases, getFixaCase } from '../data/cases.ts';
import { getProduct } from '../data/product.ts';
import { getTools } from '../data/toolbox.ts';
import { ui } from '../data/ui.ts';
import { textos } from './textos.js';
/* A home troca de idioma pelo endereço: / em português, /en em inglês. */
export const idioma = /^\/en(\/|$)/.test(location.pathname) ? 'en' : 'pt';
export const caminho = (c) => (idioma === 'en' ? `/en${c}` : c);
export const pessoa = person;
export const site = siteContent[idioma];
export const casos = getCases(idioma);
export const fixaCaso = getFixaCase(idioma);
export const produto = getProduct(idioma);
export const ferramentas = getTools(idioma);
export const t = { ...textos[idioma], ui: ui[idioma] };
export const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
