import * as THREE from 'three';
import { calmo, toque } from './nucleo.js';
/**
 * Baixa os vídeos em segundo plano logo depois que a página abre, para já estarem prontos quando a pessoa chega.
 * Só toca o projeto que está na frente. Com movimento reduzido ou economia de dados, fica o print.
 */
export function preparaVideos(casos) {
  const lista = new Map(), poupa = calmo || navigator.connection?.saveData;
  const depois = (f) => (document.readyState === 'complete' ? setTimeout(f, 600) : addEventListener('load', () => setTimeout(f, 600), { once: true }));
  /* no iPhone o vídeo só vira textura se estiver na página, então ele fica num canto, invisível. No Chrome isso prenderia a página nos 30 quadros do vídeo */
  const naPagina = CSS.supports('-webkit-touch-callout', 'none'), canto = document.createElement('div'); canto.setAttribute('aria-hidden', 'true'); canto.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none'; if (naPagina) document.body.append(canto);
  const baixa = (i) => {
    const c = casos[i]; if (!c.video || lista.has(i)) return;
    const v = document.createElement('video'); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: c.video.src, tabIndex: -1 });
    lista.set(i, { v, tx: null, tocando: false }); if (naPagina) canto.append(v); v.load();
  };
  /* no celular cada um baixa quando o projeto está chegando, para não gastar os dados de quem não rola até lá */
  if (!poupa && !toque) depois(() => casos.forEach((_, i) => baixa(i)));
  if (toque) { const o = new IntersectionObserver((e) => e.forEach(({ target: v, isIntersecting: s }) => { if (s && !v.src) v.src = v.dataset.src; if (s && !poupa) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.5 }); document.querySelectorAll('.rolo-video').forEach((v) => o.observe(v)); }
  return {
    lista,
    quadro(q, naFrente, perto) {
      if (perto && toque && !poupa) baixa(q.i);
      const x = lista.get(q.i); if (!x) return;
      if (naFrente !== x.tocando) { x.tocando = naFrente; if (naFrente) x.v.play().catch(() => {}); else x.v.pause(); }
      if (naFrente && x.v.readyState >= 3 && x.v.currentTime > 0.04 && !x.tx) { x.tx = new THREE.VideoTexture(x.v); x.tx.colorSpace = THREE.SRGBColorSpace; }
      /* só troca a imagem pelo vídeo quando o primeiro quadro chegou, senão a tela pisca preta */
      if (x.tx && !x.posto && (x.tx.version > 0 || !x.v.requestVideoFrameCallback)) { x.posto = true; q.U.uMapa.value = x.tx; q.U.uVideo.value = 1; }
    }
  };
}
