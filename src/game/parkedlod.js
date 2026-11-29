// Carros estacionados perto do jogador com o modelo 3D real (nível leve "lod1" do mesmo arquivo do carro dirigível);
// longe ficam os simplificados do streetlife. Uma InstancedMesh por material de cada modelo (a pintura recebe a cor
// por instância): poucas chamadas de desenho para N carros. A cada 0,4 s escolhe os mais próximos (até `cap`).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { REAL_PAINT } from './vehicle.js';

/** Cor média de uma textura (pneu, farol, placa): desenha num canvas 1×1. Sem imagem, cinza médio. */
function avgTex(map) {
  if (!map) return [1, 1, 1];
  try {
    const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(map.image, 0, 0, 1, 1);
    const d = g.getImageData(0, 0, 1, 1).data, lin = v => Math.pow(v / 255, 2.2);   // sRGB → linear (a cor do vértice é linear)
    return [lin(d[0]), lin(d[1]), lin(d[2])];
  } catch { return [0.4, 0.4, 0.4]; }
}

export class ParkedLOD {
  constructor(scene, models, names, street, { cap = 14, radius = 50 } = {}) {
    this.street = street; this.scene = scene; this.cap = cap;
    const restMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2 }); this.radius = radius; this.names = names; this.t = 0; this.shown = new Set(); this.skip = new Set();
    this.pools = names.map(n => {
      const lod = models[n].getObjectByName('lod1'); lod.updateMatrixWorld(true);
      const ims = [], rest = [];
      // pintura: instância própria (cor por carro); o resto vira UMA malha com a cor de cada material no vértice
      // (2 chamadas por modelo em vez de ~10; faróis e placa perdem a textura miúda, que não se vê a 40 m)
      lod.traverse(o => {
        if (!o.isMesh) return;
        if (o.material.name === 'paint') { ims.push(this._inst(o.geometry, o.material, cap, true)); return; }
        const g = o.geometry.clone().applyMatrix4(o.matrixWorld), c = o.material.color || new THREE.Color(1, 1, 1);
        const t = avgTex(o.material.map), n = g.attributes.position.count, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) col.set([c.r * t[0], c.g * t[1], c.b * t[2]], i * 3);
        for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        rest.push(g.index ? g.toNonIndexed() : g);
      });
      if (rest.length) ims.push(this._inst(mergeGeometries(rest), restMat, cap, false));
      return { name: n, ims, n: 0 };
    });
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._c = new THREE.Color();
    this.hide = null;   // (car, hidden) => void — esconde/mostra o carro simplificado (main.js)
  }
  _inst(geo, mat, cap, paint) {
    const im = new THREE.InstancedMesh(geo, mat, cap);
    im.count = 0; im.castShadow = paint;   // sombra só da lataria (silhueta) — economiza o passe de sombra
    im.receiveShadow = true; im.frustumCulled = false; im.userData.dynamic = true; im.userData.paint = paint;
    if (paint) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    this.scene.add(im); return im;
  }
  modelOf(c) { return this.pools[Math.floor(c.c * 7 % 1 * this.pools.length)]; }
  colorOf(c) { return REAL_PAINT[Math.floor(c.c * 13 % 1 * REAL_PAINT.length)]; }
  update(dt, px, pz) {
    if ((this.t -= dt) > 0) return; this.t = 0.4;
    const R = this.radius, near = [];
    for (const c of this.street.cars) { if (this.skip.has(c)) continue; const d = Math.hypot(c.x - px, c.z - pz); if (d < R) near.push([d, c]); }
    near.sort((a, b) => a[0] - b[0]);
    const want = new Set(near.slice(0, this.cap).map(n => n[1]));
    for (const c of this.shown) if (!want.has(c)) { this.hide?.(c, false); this.shown.delete(c); }
    for (const c of want) if (!this.shown.has(c)) { this.hide?.(c, true); this.shown.add(c); }
    for (const P of this.pools) P.n = 0;
    for (const c of this.shown) {
      const P = this.modelOf(c), i = P.n++;
      this._e.set(0, c.yaw, 0); this._q.setFromEuler(this._e); this._v.set(c.x, c.y - 0.05, c.z);
      this._m.compose(this._v, this._q, this._s); this._c.setHex(this.colorOf(c));
      for (const im of P.ims) { im.setMatrixAt(i, this._m); if (im.userData.paint) im.setColorAt(i, this._c); }
    }
    for (const P of this.pools) for (const im of P.ims) { im.count = P.n; im.visible = P.n > 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  }
}
