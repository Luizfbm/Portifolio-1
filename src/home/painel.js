import { casos, fixaCaso, esc, t, caminho } from './dados.js';
export const todos = [fixaCaso, ...casos];
export const imagem = (c, i = 0) => c.screens?.[i]?.src;
export const lista = (xs, cls = '') => `<ul class="${cls}">${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
export const foto = (src, alt = '', extra = '') => `<div data-gl="imagem" ${extra}><img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async"></div>`;
export const abre = (slug) => `data-caso="${slug}" aria-haspopup="dialog"`;

function folha(c) {
  return `<div class="caso-topo"><span>${esc(c.name)}</span><button class="aperta" data-fecha>${t.ui.close}</button></div>
  <h2>${esc(c.headline)}</h2><p>${esc(c.summary)}</p>
  <dl class="caso-leituras">${c.readings.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${esc(r.value)}</dd></div>`).join('')}</dl>
  <p>${esc(c.story)}</p>${c.challenge ? `<p style="margin-top:16px">${esc(c.challenge.body)}</p>` : ''}
  <div class="caso-links">${c.links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener"><span class="varre">${esc(l.label)}</span></a>`).join('')}<a href="${caminho(c.slug === 'fixa' ? '/fixa' : `/cases/${c.slug}`)}"><span class="varre">${c.slug === 'fixa' ? t.ui.product.seePage : t.pagina}</span></a></div>
  ${c.video ? `<figure><video src="${c.video.src}" poster="${c.video.poster}" controls muted playsinline preload="none" aria-label="${esc(c.video.label)}"></video><figcaption>${esc(c.video.caption)}</figcaption></figure>` : ''}
  <h3>${t.ui.caseArchitecture}</h3><figure><div class="desliza" tabindex="0"><img src="${c.architecture.src}" alt="${esc(c.architecture.alt)}" loading="lazy"></div><figcaption>${esc(c.architecture.caption)}</figcaption></figure>
  <h3>${t.funciona}</h3><div class="caso-pontos">${c.points.map((p) => `<div><h4>${esc(p.title)}</h4><p>${esc(p.body)}</p></div>`).join('')}</div>
  <h3>${t.telas}</h3>${(c.screens || []).map((s) => `<figure>${s.tira ? '<div class="desliza desliza--tira" tabindex="0">' : ''}<img src="${s.src}" alt="${esc(s.alt)}" loading="lazy">${s.tira ? '</div>' : ''}<figcaption>${esc(s.caption)}</figcaption></figure>`).join('')}
  ${c.screensNote ? `<p style="margin-top:16px">${esc(c.screensNote)}</p>` : ''}
  <h3>${t.ui.caseCode}</h3>${c.code.map((k) => `<details><summary>${esc(k.file)}</summary><pre><code>${esc(k.code)}</code></pre></details>`).join('')}
  ${c.glossary ? `<h3>${t.ui.caseGlossary}</h3>${c.glossary.map((g) => `<details><summary>${esc(g.term)}</summary><p>${esc(g.body)}</p></details>`).join('')}` : ''}
  <p style="margin-top:48px;font-weight:600">${esc(c.closing)}</p>`;
}

/** Abre o case por cima da página. Interrompível: fechar no meio da entrada volta de onde está. */
export function ligaCasos({ lenis }) {
  const d = document.createElement('dialog'); d.className = 'caso'; d.innerHTML = '<div class="caso-folha" data-lenis-prevent tabindex="-1"></div>';
  document.body.append(d); const f = d.firstChild; let fim;
  const fecha = () => { d.removeAttribute('data-aberto'); clearTimeout(fim); fim = setTimeout(() => { d.close(); lenis.start(); }, 420); };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-caso]');
    if (b) { const c = todos.find((x) => x.slug === b.dataset.caso); if (!c) return; e.preventDefault(); clearTimeout(fim); f.innerHTML = folha(c); f.scrollTop = 0; if (!d.open) d.showModal(); d.setAttribute('aria-label', c.name); lenis.stop(); requestAnimationFrame(() => requestAnimationFrame(() => d.setAttribute('data-aberto', ''))); }
    else if (e.target === d || e.target.closest('.caso [data-fecha]')) fecha();
  });
  d.addEventListener('cancel', (e) => { e.preventDefault(); fecha(); });
}
