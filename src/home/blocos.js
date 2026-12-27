import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { amortece, calmo } from './nucleo.js';

/** Conjunto de blocos com mola. Cada um tem alvo (tx,ty,tz), tamanho (ts) e mistura de cor (tc); quem usa só muda os alvos. */
export function criaBlocos(N, { tinta = '#d9d6cb', cor = '#ff6a35', redondo = false } = {}) {
  const malha = new THREE.InstancedMesh(redondo ? new RoundedBoxGeometry(0.93, 0.93, 0.93, 2, 0.1) : new THREE.BoxGeometry(0.93, 0.93, 0.93), new THREE.MeshStandardMaterial({ roughness: redondo ? 0.42 : 0.48, metalness: 0.08 }), N);
  malha.frustumCulled = false; malha.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const a = new THREE.Color(tinta), b = new THREE.Color(cor), c = new THREE.Color(), o = new THREE.Object3D(), qb = new THREE.Quaternion();
  const lista = Array.from({ length: N }, (_, i) => ({ i, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, tx: 0, ty: 0, tz: 0, s: 0, ts: 0, c: 0, tc: 0, r: Math.random() * 6.283, atraso: Math.random(), novo: true }));
  for (let i = 0; i < N; i++) malha.setColorAt(i, a);
  return {
    malha, lista, tinta: a,
    anda(dt, { mouse, raio = 0, forca = 0, rigidez = 58, atrito = 9, girar = 0.035, base = null } = {}) {
      if (base) qb.setFromEuler(base); else qb.identity();
      const k = Math.exp(-atrito * dt), r2 = raio * raio;
      for (const q of lista) {
        if (calmo) { q.x = q.tx; q.y = q.ty; q.z = q.tz; q.s = q.ts; q.c = q.tc; }
        else {
          let ax = (q.tx - q.x) * rigidez, ay = (q.ty - q.y) * rigidez, az = (q.tz - q.z) * rigidez;
          if (mouse && forca) { const dx = q.x - mouse.x, dy = q.y - mouse.y, d2 = dx * dx + dy * dy; if (d2 < r2) { const d = Math.sqrt(d2) + 0.001, f = (1 - d / raio) ** 2 * forca; ax += dx / d * f; ay += dy / d * f; az += f * 0.9; } }
          q.vx = (q.vx + ax * dt) * k; q.vy = (q.vy + ay * dt) * k; q.vz = (q.vz + az * dt) * k; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
          q.s = amortece(q.s, q.ts, 8, dt); q.c = amortece(q.c, q.tc, 6, dt);
        }
        const g = calmo ? 0 : Math.min(1.3, Math.hypot(q.vx, q.vy, q.vz) * girar / Math.max(1, q.ts));
        o.position.set(q.x, q.y, q.z); o.rotation.set(Math.sin(q.r) * g, Math.cos(q.r) * g, g * 0.6); if (base) o.quaternion.premultiply(qb); o.scale.setScalar(Math.max(0.0001, q.s)); o.updateMatrix(); malha.setMatrixAt(q.i, o.matrix); malha.setColorAt(q.i, c.copy(a).lerp(b, q.c));
      }
      malha.instanceMatrix.needsUpdate = true; malha.instanceColor.needsUpdate = true;
    }
  };
}
