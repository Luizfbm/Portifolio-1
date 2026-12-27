/* Marinho e dourado. Cetim: esc = dobra na sombra, cla = dobra acesa, bri = brilho, toq = luz do mouse */
export const CASA = { esc: [0.039, 0.078, 0.157], cla: [0.110, 0.216, 0.380], bri: [0.816, 0.621, 0.250], toq: [0.816, 0.621, 0.250], par: 1, canto: 0.36, pe: 0.78 };
export const LETRA = { bloco: '#3a5580', realce: '#f3c263', letra: '#fbe7bd', ceu: '#ffffff', chao: '#0a1428' };
/* cada projeto acende a sala com a própria cor */
const sala = (r, g, b) => ({ esc: [r * 0.10 + 0.03, g * 0.10 + 0.032, b * 0.10 + 0.036], cla: [r * 0.40 + 0.03, g * 0.40 + 0.03, b * 0.40 + 0.035], bri: [r * 0.30, g * 0.30, b * 0.30], toq: [r * 0.30, g * 0.30, b * 0.30], canto: 0.5, pe: 0.72 });
export const SALAS = { 'nasa-space-apps-2026': sala(0.92, 0.62, 0.26), 'chrono-crash': sala(0.06, 0.74, 0.52), iaejovem: sala(0.90, 0.26, 0.62), 'case-flow': sala(0.18, 0.44, 1.0), 'dev-roast': sala(0.95, 0.33, 0.16) };
