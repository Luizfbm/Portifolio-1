import * as THREE from 'three';
import { calmo, toque } from './nucleo.js';
/**
 * Baixa os vídeos em segundo plano logo depois que a página abre, para já estarem prontos quando a pessoa chega.
 * Só toca o projeto que está na frente. Com movimento reduzido ou economia de dados, fica o print.
 */
export function preparaVideos(casos) {
  const lista = new Map(), poupa = calmo || navigator.connection?.saveData;
  const depois = (f) => (document.readyState === 'complete' ? setTimeout(f, 600) : addEventListener('load', () => setTimeout(f, 600), { once: true }));
  if (!poupa && !toque) depois(() => casos.forEach((c, i) => {
    if (!c.video) return;
    const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: c.video.src });
    lista.set(i, { v, tx: null, tocando: false }); v.load();
  }));
  if (toque) { const o = new IntersectionObserver((e) => e.forEach(({ target: v, isIntersecting: s }) => { if (s && !v.src) v.src = v.dataset.src; if (s && !poupa) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.5 }); document.querySelectorAll('.rolo-video').forEach((v) => o.observe(v)); }
  return {
    lista,
    quadro(q, naFrente) {
      const x = lista.get(q.i); if (!x) return;
      if (naFrente !== x.tocando) { x.tocando = naFrente; if (naFrente) x.v.play().catch(() => {}); else x.v.pause(); }
      if (naFrente && x.v.readyState >= 3 && x.v.currentTime > 0.04 && !x.tx) { x.tx = new THREE.VideoTexture(x.v); x.tx.colorSpace = THREE.SRGBColorSpace; q.U.uMapa.value = x.tx; }
    }
  };
}
