import { adianta } from './lib/adianta';
import { ligaLupa } from './lib/lupa';
import { ligaVarre } from './lib/varre';

ligaVarre();
ligaLupa();
adianta();

/* A home é uma cena própria, sem React; as páginas de dentro seguem no app. Cada visita baixa só o seu lado. */
const naHome = /^\/(en\/?)?$/.test(location.pathname);

if (naHome) void import('./home/home.js').then(({ abreHome }) => abreHome());
else void import('./interno');
