import { GITHUB } from '../lib/icones.ts';
import { pessoa, site, t } from './dados.js';
/* Ícones: Remix Icon (Apache 2.0) */
const D = {'email': 'M3 3h18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1m17 4.238l-7.928 7.1L4 7.216V19h16zM4.511 5l7.55 6.662L19.502 5z', 'github': GITHUB, 'linkedin': 'M18.336 18.339h-2.665v-4.177c0-.996-.02-2.278-1.39-2.278c-1.389 0-1.601 1.084-1.601 2.205v4.25h-2.666V9.75h2.56v1.17h.035c.358-.674 1.228-1.387 2.528-1.387c2.7 0 3.2 1.778 3.2 4.092v4.714M7.004 8.575a1.546 1.546 0 0 1-1.548-1.549a1.548 1.548 0 1 1 1.547 1.549m1.336 9.764H5.667V9.75H8.34zM19.67 3H4.33C3.594 3 3 3.58 3 4.297v15.406C3 20.42 3.594 21 4.328 21h15.339C20.4 21 21 20.42 21 19.703V4.297C21 3.581 20.4 3 19.666 3z', 'cv': 'M21 8v12.993A1 1 0 0 1 20.007 22H3.993A.993.993 0 0 1 3 21.008V2.992C3 2.455 3.449 2 4.002 2h10.995zm-2 1h-5V4H5v16h14zM8 7h3v2H8zm0 4h8v2H8zm0 4h8v2H8z'};
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${D[n]}"/></svg>`;
const itens = [['email', 'E-mail', pessoa.email, `mailto:${pessoa.email}`], ['github', 'GitHub', 'Luizfbm', pessoa.github.href], ['linkedin', 'LinkedIn', 'luizfilipedev', pessoa.linkedin.href], ['cv', t.cvCurto, 'PDF', site.cv]];
/* Rodapé de uma linha só, encostado nas margens: e-mail à esquerda, ícones à direita. O meio da tela fica livre. */
const [mail, ...redes] = itens;
export const canais = () => `<div class="rodape"><a class="mail" href="${mail[3]}">${ic('email')}<span class="varre">${mail[2]}</span></a><ul>${redes.map(([k, n, , h]) => `<li><a href="${h}" target="_blank" rel="noopener" aria-label="${n}">${ic(k)}<span class="dica" aria-hidden="true">${n}</span></a></li>`).join('')}</ul></div>`;
