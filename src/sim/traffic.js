// Trânsito: carros reais (os mesmos modelos dos estacionados, nível "lod1") rodando pelas ruas perto do jogador.
// Cada carro pega uma rota de carro no grafo (respeita mão única), anda na faixa da direita, desacelera nas curvas,
// freia para o carro da frente, para o jogador e para pedestres. Longe demais ou no fim da rota, renasce perto.
// Desenho: 2 malhas instanciadas por modelo (pintura com cor por carro + resto numa malha só) — ~10 chamadas no total.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { REAL_PAINT, REAL_CARS } from '../game/vehicle.js';

const KMH = 1 / 3.6;
const avgTex = map => {
  if (!map) return [1, 1, 1];
  try { const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(map.image, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return [0, 1, 2].map(i => Math.pow(d[i] / 255, 2.2)); } catch { return [0.4, 0.4, 0.4]; }
};

export class Traffic {
  /** models: {nome: cena GLB}; nav: NavGraph; groundAt(x, z) → altura do piso; blockers() → [{x, z}] (jogador, pedestres). */
  constructor(scene, models, names, nav, groundAt, { count = 24, radius = 260, blockers = () => [] } = {}) {
    this.nav = nav; this.groundAt = groundAt; this.count = count; this.radius = radius; this.blockers = blockers;
    const restMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2 });
    // faróis e lanternas: discos com brilho aditivo nos pontos de cada modelo (vehicle.js), acesos à noite
    this.lightMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const disc = (x, y, z, back, col) => { const g = new THREE.CircleGeometry(back ? 0.13 : 0.17, 10); if (back) g.rotateY(Math.PI); g.translate(x, y, z); const c = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3) c.set(col, i); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g; };
    this.pools = names.map(n => {
      const lod = models[n].getObjectByName('lod1'); if (!lod) return null; lod.updateMatrixWorld(true);
      const rest = []; let paint = null;
      lod.traverse(o => {
        if (!o.isMesh) return;
        if (o.material.name === 'paint') { paint = new THREE.InstancedMesh(o.geometry, o.material, count); return; }
        const g = o.geometry.clone().applyMatrix4(o.matrixWorld), c = o.material.color || new THREE.Color(1, 1, 1), t = avgTex(o.material.map), k = g.attributes.position.count, col = new Float32Array(k * 3);
        for (let i = 0; i < k; i++) col.set([c.r * t[0], c.g * t[1], c.b * t[2]], i * 3);
        for (const nm of Object.keys(g.attributes)) if (nm !== 'position' && nm !== 'normal') g.deleteAttribute(nm);
        g.setAttribute('color', new THREE.BufferAttribute(col, 3)); rest.push(g.index ? g.toNonIndexed() : g);
      });
      const ims = [], spec = REAL_CARS[n];
      if (spec?.head && spec?.tail) {
        const [hx, hy, hz] = spec.head, [tx, ty, tz] = spec.tail, W = [1.0, 0.92, 0.7], R = [1.0, 0.12, 0.08];
        const lg = mergeGeometries([disc(hx, hy, hz + 0.02, false, W), disc(-hx, hy, hz + 0.02, false, W), disc(tx, ty, tz - 0.02, true, R), disc(-tx, ty, tz - 0.02, true, R)]);
        const lm = new THREE.InstancedMesh(lg, this.lightMat, count); lm.userData.light = true; ims.push(lm);
      }
      if (paint) { paint.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3); ims.push(paint); }
      if (rest.length) ims.push(new THREE.InstancedMesh(mergeGeometries(rest), restMat, count));
      for (const im of ims) { im.count = 0; im.frustumCulled = false; im.castShadow = im === paint && !im.userData.light; im.receiveShadow = true; im.userData.dynamic = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); }
      return { name: n, ims, paint, n: 0 };
    }).filter(Boolean);
    this.cars = [];
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._c = new THREE.Color();
    this._seed = 12345;
  }
  /** n: 0 dia … 1 noite (sky.night) */
  setNight(n) { this.lightMat.opacity = Math.max(0, Math.min(1, (n - 0.25) / 0.5)); this.night = this.lightMat.opacity > 0.01; }
  _rnd() { this._seed = (this._seed * 16807) % 2147483647; return this._seed / 2147483647; }

  /** Rota com a faixa da direita: desloca cada trecho para a direita (mão única: no meio da via). */
  _laneRoute(path) {
    const nav = this.nav, pts = [];
    for (let i = 1; i < path.length; i++) {
      const u = path[i - 1], v = path[i], e = nav.edgeBetween(u, v); if (!e) return null;
      const seg = [nav.nodePos(u)]; for (let j = 0; j < e.m.length; j += 2) seg.push([e.m[j], e.m[j + 1]]);
      if (e.a !== u) seg.splice(1, seg.length - 1, ...seg.slice(1).reverse());
      seg.push(nav.nodePos(v));
      const off = e.ow ? 0 : 1.75;
      for (let k = 0; k < seg.length - (i < path.length - 1 ? 1 : 0); k++) {
        const a = seg[Math.max(0, k - 1)], b = seg[Math.min(seg.length - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
        pts.push([seg[k][0] - dz / L * off, seg[k][1] + dx / L * off, e.sp || 40]);   // direita = (−dz, dx)
      }
    }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return cum.at(-1) > 30 ? { pts, cum } : null;
  }
  _spawn(px, pz, c) {
    const nav = this.nav;
    for (let tries = 0; tries < 6; tries++) {
      const a = this._rnd() * Math.PI * 2, d = 60 + this._rnd() * (this.radius - 80), b = a + (this._rnd() - 0.5) * 2, d2 = 250 + this._rnd() * 500;
      const s = nav.nearest(px + Math.cos(a) * d, pz + Math.sin(a) * d, 'car', 120), t = nav.nearest(px + Math.cos(b) * d2, pz + Math.sin(b) * d2, 'car', 200);
      if (s < 0 || t < 0 || s === t) continue;
      const path = nav.route(s, t, 'car'); if (!path || path.length < 3) continue;
      const R = this._laneRoute(path); if (!R) continue;
      Object.assign(c, { R, s: 0, i: 0, v: 8, model: Math.floor(this._rnd() * this.pools.length), color: REAL_PAINT[Math.floor(this._rnd() * REAL_PAINT.length)], x: R.pts[0][0], z: R.pts[0][1], yaw: 0, ok: true });
      return true;
    }
    c.ok = false; return false;
  }
  /** Ponto e direção a `s` metros da rota. */
  _at(R, s, hint = 0) {
    const { pts, cum } = R; let i = Math.max(0, Math.min(hint, pts.length - 2));
    while (i < pts.length - 2 && cum[i + 1] < s) i++;
    while (i > 0 && cum[i] > s) i--;
    const t = Math.max(0, Math.min(1, (s - cum[i]) / ((cum[i + 1] - cum[i]) || 1))), a = pts[i], b = pts[i + 1];
    return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, dx: b[0] - a[0], dz: b[1] - a[1], i, sp: a[2] };
  }

  update(dt, px, pz) {
    dt = Math.min(dt, 0.1);
    while (this.cars.length < this.count) { const c = {}; this._spawn(px, pz, c); this.cars.push(c); }
    const blk = this.blockers();
    for (const c of this.cars) {
      if (!c.ok || Math.hypot(c.x - px, c.z - pz) > this.radius + 60 || c.s >= c.R.cum.at(-1) - 2) { this._spawn(px, pz, c); continue; }
      const L = c.R.cum.at(-1), here = this._at(c.R, c.s, c.i); c.i = here.i;
      // velocidade-alvo: limite da via (até 40 km/h na cidade), curva à frente, fim da rota
      let vt = Math.min(40, here.sp || 40) * KMH;
      const ahead = this._at(c.R, Math.min(L, c.s + 14), c.i), turn = Math.abs(Math.atan2(here.dx * ahead.dz - here.dz * ahead.dx, here.dx * ahead.dx + here.dz * ahead.dz));
      if (turn > 0.35) vt = Math.min(vt, (turn > 1.0 ? 14 : 22) * KMH);
      // freia por quem está à frente na faixa (outro carro, jogador, pedestre): até 18 m, para a 5 m
      const hl = Math.hypot(here.dx, here.dz) || 1, fx = here.dx / hl, fz = here.dz / hl;
      const gap = (ox, oz, wide) => { const rx = ox - c.x, rz = oz - c.z, f = rx * fx + rz * fz, side = Math.abs(-rx * fz + rz * fx); return f > 0 && f < 18 && side < wide ? f : Infinity; };
      let near = Infinity;
      for (const o of this.cars) if (o !== c && o.ok) near = Math.min(near, gap(o.x, o.z, 1.6));
      for (const b of blk) near = Math.min(near, gap(b.x, b.z, 1.4));
      if (near < 18) vt = Math.min(vt, Math.max(0, (near - 5.5) / 12.5) * vt);
      const acc = vt > c.v ? 2.2 : 6.5;
      c.v += Math.max(-acc * dt, Math.min(acc * dt, vt - c.v));
      c.s += c.v * dt;
      const p = this._at(c.R, c.s, c.i);
      c.x = p.x; c.z = p.z; c.yaw = Math.atan2(p.dx, p.dz);
    }
    for (const P of this.pools) P.n = 0;
    for (const c of this.cars) {
      if (!c.ok) continue;
      const P = this.pools[c.model], k = P.n++;
      this._e.set(0, c.yaw, 0); this._q.setFromEuler(this._e); this._v.set(c.x, this.groundAt(c.x, c.z) + 0.03, c.z);
      this._m.compose(this._v, this._q, this._s);
      for (const im of P.ims) im.setMatrixAt(k, this._m);
      if (P.paint) P.paint.setColorAt(k, this._c.setHex(c.color));
    }
    for (const P of this.pools) for (const im of P.ims) { im.count = P.n; im.visible = P.n > 0 && (!im.userData.light || this.night); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  }
}
