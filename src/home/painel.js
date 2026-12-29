import { casos, fixaCaso, esc, t, caminho, idioma } from './dados.js';
import { GITHUB, iconeDoLink } from '../lib/icones.ts';
import { CELULAR, desenhos } from '../lib/arquitetura.ts';
export const todos = [fixaCaso, ...casos];
export const imagem = (c, i = 0) => c.screens?.[i]?.src;
export const lista = (xs, cls = '') => `<ul class="${cls}">${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
export const foto = (src, alt = '', extra = '') => `<div data-gl="imagem" ${extra}><img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async"></div>`;
export const abre = (slug) => `data-caso="${slug}" aria-haspopup="dialog"`;

const tela = (s) => { const img = `<img src="${s.src}" alt="${esc(s.alt)}" loading="lazy">`; return s.tira ? `<div class="desliza desliza--tira" tabindex="0">${img}</div>` : `<div class="lupa"><div class="lupa__tela">${img}</div><button class="lupa__botao" type="button" aria-pressed="false" aria-label="${esc(t.ui.caseZoom)}"></button></div>`; };

/* site do projeto e repositório no topo da janela, sempre à mão. O site vem primeiro */
const atalhos = (c) => [...c.links].sort((a, b) => (iconeDoLink(a.href) === GITHUB) - (iconeDoLink(b.href) === GITHUB)).map((l) => { const i = iconeDoLink(l.href), nome = `${i === GITHUB ? t.ui.caseOnGitHub : t.ui.caseOnSite}: ${c.name}`; return `<a class="atalho aperta" href="${l.href}" target="_blank" rel="noopener" aria-label="${esc(nome)}" title="${esc(i === GITHUB ? 'GitHub' : l.label)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg></a>`; }).join('');

const arquitetura = (c) => { const { largo, celular } = desenhos(c.slug, idioma); return `<picture class="desenho"><source media="${CELULAR}" srcset="${celular.src}" width="${celular.w}" height="${celular.h}"><img src="${largo.src}" width="${largo.w}" height="${largo.h}" alt="${esc(c.architecture.alt)}" loading="lazy"></picture><ol class="passos">${c.architecture.steps.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>`; };

function folha(c) {
  return `<div class="caso-topo"><span>${esc(c.name)}</span>${atalhos(c)}<button class="aperta" data-fecha>${t.ui.close}</button></div>
  <h2>${esc(c.headline)}</h2><p>${esc(c.summary)}</p>
  <dl class="caso-leituras">${c.readings.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd></div>`).join('')}</dl>
  <p>${esc(c.story)}</p>${c.challenge ? `<p style="margin-top:16px">${esc(c.challenge.body)}</p>` : ''}
  <div class="caso-links">${c.links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener"><span class="varre">${esc(l.label)}</span></a>`).join('')}<a href="${caminho(c.slug === 'fixa' ? '/fixa' : `/cases/${c.slug}`)}"><span class="varre">${c.slug === 'fixa' ? t.ui.product.seePage : t.pagina}</span></a></div>
  ${c.video ? `<figure><video src="${c.video.src}" poster="${c.video.poster}" controls muted playsinline preload="none" aria-label="${esc(c.video.label)}"></video><figcaption>${esc(c.video.caption)}</figcaption></figure>` : ''}
  <h3>${t.ui.caseArchitecture}</h3><figure>${arquitetura(c)}<figcaption>${esc(c.architecture.caption)}</figcaption></figure>
  <h3>${t.funciona}</h3><div class="caso-pontos">${c.points.map((p) => `<div><h4>${esc(p.title)}</h4><p>${esc(p.body)}</p></div>`).join('')}</div>
  <h3>${t.telas}</h3>${(c.screens || []).map((s) => `<figure>${tela(s)}<figcaption>${esc(s.caption)}</figcaption></figure>`).join('')}
  ${c.screensNote ? `<p style="margin-top:16px">${esc(c.screensNote)}</p>` : ''}
  <h3>${t.ui.caseCode}</h3>${c.code.map((k) => `<details><summary>${esc(k.file)}</summary><pre><code>${esc(k.code)}</code></pre></details>`).join('')}
  ${c.glossary ? `<h3>${t.ui.caseGlossary}</h3>${c.glossary.map((g) => `<details><summary>${esc(g.term)}</summary><p>${esc(g.body)}</p></details>`).join('')}` : ''}
  <p style="margin-top:48px;font-weight:600">${esc(c.closing)}</p>`;
}

/**
 * Abre o case por cima da página. Dá para mudar de ideia no meio: fechar enquanto abre, ou abrir outro enquanto fecha, continua de onde está.
 * Ao fechar, a página volta a responder na hora; a janela já não é mais um diálogo, só um painel terminando de sair (classe saindo).
 * O voltar do navegador (ou o gesto na borda do celular) fecha a janela em vez de sair do site.
 */
export function ligaCasos({ lenis }) {
  const d = document.createElement('dialog'); d.className = 'caso'; d.innerHTML = '<div class="caso-folha" data-lenis-prevent tabindex="-1"></div>';
  document.body.append(d); const f = d.firstChild; let aberto = false, ignora = false, saida;
  if (history.state?.caso) history.replaceState(null, '');
  const abreCaso = (c) => {
    f.innerHTML = folha(c); d.setAttribute('aria-label', c.name); clearTimeout(saida); d.classList.remove('saindo'); if (!d.open) d.showModal();
    f.scrollTop = 0; /* só vale com a janela já na tela: antes disso o navegador devolve a rolagem do case anterior */
    lenis.stop(); if (!aberto) history.pushState({ caso: c.slug }, ''); aberto = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { if (aberto) d.setAttribute('data-aberto', ''); }));
  };
  const fecha = (peloVoltar = false) => {
    if (!aberto) return; aberto = false; d.classList.add('saindo'); d.removeAttribute('data-aberto'); d.close(); saida = setTimeout(() => d.classList.remove('saindo'), 440); lenis.start();
    if (!peloVoltar && history.state?.caso) { ignora = true; history.back(); }
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-caso]'), c = b && todos.find((x) => x.slug === b.dataset.caso);
    if (c) { e.preventDefault(); abreCaso(c); } else if (e.target === d || e.target.closest('.caso [data-fecha]')) fecha();
  });
  d.addEventListener('cancel', (e) => { e.preventDefault(); fecha(); });
  addEventListener('popstate', () => { if (ignora) ignora = false; else fecha(true); });
}
