import * as THREE from 'three';
import { amortece, calmo } from './nucleo.js';

/** A assinatura em 3D. Fica parada; só o mouse mexe nela: vira de leve na direção dele e cede onde ele encosta. */
export function carregaLetra(cor, arquivo = '/assets/home/luiz.bin', campo = 5200, escreve = false, depois = null) {
  let pronta = false, inicio = -1;
  const grupo = new THREE.Group(), u = { uM: { value: new THREE.Vector2(999, 999) }, uF: { value: 0 }, uPilha: { value: 0 }, uCorte: { value: escreve && !calmo ? -1.3 : 9 } };
  const mat = new THREE.MeshPhysicalMaterial({ color: cor.letra, roughness: 0.34, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.22, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color(cor.realce), envMapIntensity: 0.9 });
  if (escreve) mat.side = THREE.DoubleSide;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uM; uniform float uF; uniform float uPilha; varying vec2 vLocal;')
      // afunda em z com uma curva suave; a normal é corrigida pela derivada, então a luz continua certa
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        /* no celular em pé o hello world vira duas linhas: hello sobe, world desce */
        vec3 lugar = position; float cima = step(position.x, -2.0); lugar.xy += uPilha * mix(vec2(-181.0, -66.0), vec2(184.0, 66.0), cima);
        vec2 dd = lugar.xy - uM; float g = exp(-dot(dd, dd) / ${campo}.0) * uF; vec2 dz = -2.0 * dd / ${campo}.0 * g; objectNormal = normalize(objectNormal - vec3(dz, 0.0) * objectNormal.z);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = lugar; transformed.z += g; vLocal = position.xy;');
    // escrita: a tinta avança da esquerda para a direita, com a inclinação da letra
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uCorte; varying vec2 vLocal;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif ((vLocal.x - vLocal.y * 0.42) / 400.0 > uCorte) discard;');
  };
  (depois ?? Promise.resolve()).then(() => fetch(arquivo)).then((r) => r.arrayBuffer()).then((b) => {
    const [nv, ni] = new Uint32Array(b, 0, 2), q = new Int16Array(b, 8, nv * 3), idx = new Uint16Array(b.slice(8 + nv * 6, 8 + nv * 6 + ni * 2)), no = new Int8Array(b, 8 + nv * 6 + ni * 2, nv * 3), pos = new Float32Array(nv * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = q[i] / 80;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(no), 3, true)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; grupo.add(m); pronta = true;
  });
  const e = { rx: 0, ry: 0, vx: 0, vy: 0, mx: 0, my: 0 }, v = new THREE.Vector3();
  return {
    grupo,
    /** Quase toda escrita: a palavra já dá para ler. */
    escrita: () => pronta && u.uCorte.value > 0.75,
    /** Escreve de novo na próxima vez que aparecer. */
    apaga() { if (escreve && !calmo) { inicio = -1; u.uCorte.value = -1.3; } },
    anda({ t, dt, V, ponteiro: p }, { x, y, escala, tomba, ativo, pilha = false }) {
      const ax = ativo ? -(p.y - y) / V.h * 0.5 : 0, ay = ativo ? (p.x - x) / V.w * 0.75 : 0;
      if (!calmo) { const k = 90, c = Math.exp(-13 * dt); e.vx = (e.vx + (ax - e.rx) * k * dt) * c; e.vy = (e.vy + (ay - e.ry) * k * dt) * c; e.rx += e.vx * dt; e.ry += e.vy * dt; }
      if (escreve && !calmo && pronta && u.uCorte.value < 1.3) { if (inicio < 0) inicio = t + 0.25; const k = Math.min(1, Math.max(0, (t - inicio) / 1.9)); u.uCorte.value = -1.3 + 2.6 * (k * k * (3 - 2 * k)); }
      u.uPilha.value = pilha ? 1 : 0; grupo.scale.setScalar(escala); grupo.position.set(x, y, 40); grupo.rotation.set(e.rx + tomba, e.ry, 0); grupo.updateMatrixWorld();
      v.set(p.sx, p.sy, 40); grupo.worldToLocal(v); u.uM.value.set(v.x, v.y); u.uF.value = amortece(u.uF.value, ativo ? -Math.sqrt(campo) * 0.47 : 0, 5, dt);
    }
  };
}
