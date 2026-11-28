// PILOTO de reconstrução urbana pelas quadras oficiais (dados de scripts/build-piloto.mjs → data/piloto.data.json).
// Formato v3: peças convexas/em leque (asfalto por via e estrela por cruzamento, calçada por aresta de quadra e leque por
// quina) + polígonos (canteiros, calçadões, lotes). O piso por onde se anda é consultado nessas mesmas peças (grade de
// 10 m), sem mapa de bits — escala para a cidade inteira.
import * as THREE from 'three';

const HC = 20;   // célula da grade de consulta (m)
// coordenadas: centímetros, 1º ponto absoluto e os demais em diferença → metros absolutos
const dec = p => { const o = new Array(p.length); let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; o[i] = x / 100; o[i + 1] = z / 100; } return o; };
// tira [d0, e0, d1, e1, ...] → quadriláteros (d_i, d_i+1, e_i+1, e_i)
const stripQuads = s => { const q = []; for (let i = 0; i + 7 < s.length; i += 4) q.push([s[i], s[i + 1], s[i + 4], s[i + 5], s[i + 6], s[i + 7], s[i + 2], s[i + 3]]); return q; };
const inPolyF = (x, z, a, o, n) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const xi = a[o + 2 * i], zi = a[o + 2 * i + 1], xj = a[o + 2 * j], zj = a[o + 2 * j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
export class Piloto {
  constructor(data) {
    this.d = data; this.box = data.box;
    this.ringRoads = new Set((data.rings || []).flat());   // vias do anel das rótulas (sem pintura de faixa)
    this.ringGeo = data.ringGeo || [];                       // [cx, cz, raio] de cada rótula
    this.areas = data.areas || [data.box];                   // região = união das áreas das etapas
    this.cells = data.cells ? new Set(data.cells.map(k => { const [a, b] = k.split(',').map(Number); return a * 100003 + b; })) : null;    // ou células de 200 m (cidade inteira)
    this.trans = new Map(); for (const [ri, s, dir, cL, eL, cR, eR] of data.trans || []) (this.trans.get(ri) || this.trans.set(ri, []).get(ri)).push({ s, dir, cL, eL, cR, eR });
    this.zebras = [];
  }
  /** Decodifica as peças e monta a grade de consulta, em lotes (yieldFn: cede a thread → a carga não trava). */
  async prepare(yieldFn = async () => {}) {
    const data = this.d;
    // decodifica tudo uma vez (metros); as tiras viram quadriláteros
    for (const k of ['asph', 'walk', 'med', 'medG', 'ped']) data[k] = (data[k] || []).map(dec);
    data.walkQ = (data.walkS || []).flatMap(p => stripQuads(dec(p))); data.asphQ = (data.asphS || []).flatMap(p => stripQuads(dec(p)));
    data.curbs = (data.curbs || []).map((v, i) => i % 5 === 4 ? v : v / 100);
    const groups = [['medG', 4, 4], ['med', 3, 4], ['walk', 2, 3], ['walkQ', 2, 3], ['ped', 2, 3], ['asph', 1, 1], ['asphQ', 1, 1]];
    // memória compacta (celular): coordenadas num Float32Array, metadados em arrays tipados e a grade em formato CSR
    // (uma lista única de ids, com início/quantidade por célula)
    let tot = 0, np = 0; for (const [k] of groups) for (const p of data[k] || []) { tot += p.length; np++; }
    const xy = this.xy = new Float32Array(tot), off = this.off = new Uint32Array(np), len = this.len = new Uint16Array(np), code = this.code = new Uint8Array(np), pri = this.pri = new Uint8Array(np);
    const bb = new Float32Array(np * 4); let o = 0, id = 0, n = 0;
    const cellCount = new Map();
    for (const [k, c, pr] of groups) for (const p of data[k] || []) {
      if (++n % 15000 === 0) await yieldFn();
      off[id] = o; len[id] = Math.min(65535, p.length / 2); code[id] = c; pri[id] = pr;
      let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
      for (let i = 0; i < p.length; i += 2) { const x = p[i], z = p[i + 1]; xy[o++] = x; xy[o++] = z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      bb[id * 4] = x0; bb[id * 4 + 1] = z0; bb[id * 4 + 2] = x1; bb[id * 4 + 3] = z1;
      for (let a = Math.floor(x0 / HC); a <= Math.floor(x1 / HC); a++) for (let b = Math.floor(z0 / HC); b <= Math.floor(z1 / HC); b++) { const key = a * 100003 + b; cellCount.set(key, (cellCount.get(key) || 0) + 1); }
      id++;
    }
    let total = 0; this.grid = new Map(); for (const [key, c] of cellCount) { this.grid.set(key, total * 65536 + c); total += c; }   // início << 16 | quantidade
    const ids = this.ids = new Uint32Array(total), fill = new Map();
    for (let i = 0; i < np; i++) { const x0 = bb[i * 4], z0 = bb[i * 4 + 1], x1 = bb[i * 4 + 2], z1 = bb[i * 4 + 3];
      for (let a = Math.floor(x0 / HC); a <= Math.floor(x1 / HC); a++) for (let b = Math.floor(z0 / HC); b <= Math.floor(z1 / HC); b++) { const key = a * 100003 + b, v = this.grid.get(key), st = Math.floor(v / 65536), f = fill.get(key) || 0; ids[st + f] = i; fill.set(key, f + 1); } }
    this.npieces = np;
  }
  inBox(x, z, m = 0) {
    if (this.cells && m < 0) return [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => this.inBox(x + a, z + b));
    if (this.cells) { if (m === 0) return this.cells.has(Math.floor(x / 200) * 100003 + Math.floor(z / 200));
      for (let a = Math.floor((x - m) / 200); a <= Math.floor((x + m) / 200); a++) for (let b = Math.floor((z - m) / 200); b <= Math.floor((z + m) / 200); b++) if (this.cells.has(a * 100003 + b)) return true; return false; }
    for (const b of this.areas) if (x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m) return true; return false;
  }
  /** perto de uma rótula (dentro do anel + margem): sem pintura de faixa e com poucas faixas de pedestre */
  nearRing(x, z, m = 0) { for (const [cx, cz, R] of this.ringGeo) if (Math.hypot(x - cx, z - cz) < R + m) return true; return false; }
  /** 0 lote/terreno, 1 asfalto, 2 calçada/calçadão, 3 canteiro de concreto, 4 canteiro gramado; -1 fora da região */
  cls(x, z) {
    if (!this.inBox(x, z)) return -1;
    const v = this.grid.get(Math.floor(x / HC) * 100003 + Math.floor(z / HC)); if (v === undefined) return 0;
    const st = Math.floor(v / 65536), cnt = v % 65536;
    let best = -1, c = 0;
    for (let q = st; q < st + cnt; q++) { const id = this.ids[q]; if (this.pri[id] <= best) continue; if (inPolyF(x, z, this.xy, this.off[id], this.len[id])) { best = this.pri[id]; c = this.code[id]; } }
    return c;
  }
  /** piso por onde se anda (como City.surfOffset); null fora da caixa */
  surf(x, z) { const c = this.cls(x, z); return c < 0 ? null : c === 1 ? 0.08 : c >= 2 ? 0.23 : 0; }
  /** Troca o traçado das vias corrigidas (só se os dados conferem com o world.json carregado). */
  applyRoads(world) {
    const ok = this.d.orig.every(([ri, p]) => { const r = world.roads[ri]; return r && r.p.length === p.length && r.p[0][0] === p[0][0] && r.p[0][1] === p[0][1]; });
    if (!ok) { console.warn('piloto: world.json diferente do usado no build; piloto desligado'); return false; }
    for (const [ri, p] of this.d.roads) world.roads[ri].p = p;
    // prédios do cadastro que passavam da linha da quadra (até 4 m) voltam para dentro do lote
    for (const [bi, p0] of this.d.borig || []) { const b = world.buildings[bi]; if (!b || b.p[0][0] !== p0[0] || b.p[0][1] !== p0[1]) return true; }
    for (const [bi, p] of this.d.buildings || []) { const b = world.buildings[bi]; b.p = p; delete b.rect; }
    this.d.buildings = this.d.borig = null;
    return true;
  }
  /** Faixa de pedestre: no piloto, não repete outra a menos de 5 m (rótulas e cruzamentos com muitos braços). */
  zebraOk(x, z) {
    if (!this.inBox(x, z)) return true;
    if (this.nearRing(x, z, 3) || this.cls(x, z) !== 1) return false;   // nada sobre o anel da rótula nem fora do asfalto
    const R = this.nearRing(x, z, 25) ? 10 : 5;                          // acessos da rótula: uma faixa por braço
    if (this.zebras.some(([a, b]) => Math.hypot(a - x, b - z) < R)) return false; this.zebras.push([x, z]); return true;
  }
  /** Pedestre: ponto na calçada do lado (nx,nz) do eixo, ~1 m depois do meio-fio; null fora da caixa/sem calçada. */
  walkSpot(ax, az, nx, nz, half) {
    if (!this.inBox(ax, az)) return null;
    this.verge = true; const p = this.lampSpot(ax, az, nx, nz, Math.max(0, half - 1)); this.verge = false; if (!p) return null;   // sem calçada: anda na margem
    const x2 = p[0] + nx * 0.6, z2 = p[1] + nz * 0.6; return this.cls(x2, z2) === 2 ? [x2, z2] : p;
  }
  /** Poste: do eixo para fora até a calçada; devolve [x, z] 0,5 m depois do meio-fio, ou null. */
  lampSpot(ax, az, nx, nz, half) {
    for (let t = half; t < half + 14; t += 0.25) { const x = ax + nx * t, z = az + nz * t, c = this.cls(x, z); if (c === 0) return this.verge ? [x + nx * 0.6, z + nz * 0.6] : null; if (c === 2) { const x2 = x + nx * 0.5, z2 = z + nz * 0.5; return this.cls(x2, z2) === 2 ? [x2, z2] : [x, z]; } }
    return null;
  }
  /**
   * Desenha na cidade. o: { chunk(x,z), heightAt, inCentro(x,z), C (cores), cobbleAt(x,z) → bool }
   */
  async draw(o, yieldFn = async () => {}) {
    let nb = 0; const pace = async () => { if (++nb % 6000 === 0) await yieldFn(); };
    const up = [0, 1, 0], { C } = o, d = this.d;
    const lift = (x, z, dy) => [x, o.heightAt(x, z) + dy, z];
    // leque a partir do 1º ponto (peças convexas e estrelas de cruzamento)
    const fan = async (arr, pick) => { for (const p of arr) { await pace(); const n = p.length / 2; if (n < 3) continue; let mx = 0, mz = 0; for (let i = 0; i < p.length; i += 2) { mx += p[i]; mz += p[i + 1]; } mx /= n; mz /= n;
      const [B, col, dy, s] = pick(mx, mz), P = [], U = []; for (let i = 0; i < p.length; i += 2) { const x = p[i], z = p[i + 1]; P.push(lift(x, z, dy)); U.push([x / s, z / s]); }
      for (let k = 1; k < n - 1; k++) B.tri(P[0], P[k], P[k + 1], [U[0], U[k], U[k + 1]], col, 0, up); } };
    // polígono qualquer (canteiro, calçadão): triangulação por recorte de orelhas
    const poly = async (arr, pick) => { for (const p of arr) { await pace(); const pts = []; for (let i = 0; i < p.length; i += 2) pts.push(new THREE.Vector2(p[i], p[i + 1])); if (pts.length < 3) continue;
      let mx = 0, mz = 0; for (const q of pts) { mx += q.x; mz += q.y; } const [B, col, dy, s] = pick(mx / pts.length, mz / pts.length);
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(pts, [])) { const A = pts[a], Bp = pts[b], Cp = pts[c]; B.tri(lift(A.x, A.y, dy), lift(Bp.x, Bp.y, dy), lift(Cp.x, Cp.y, dy), [[A.x / s, A.y / s], [Bp.x / s, Bp.y / s], [Cp.x / s, Cp.y / s]], col, 0, up); } } };
    const asphC = C.asphalt.clone().multiplyScalar(0.72);
    const asphPick = (x, z) => { const ch = o.chunk(x, z); return o.cobbleAt(x, z) ? [ch.cobble, C.pedra, 0.08, 2.5] : [ch.roads, o.inCentro(x, z) ? asphC : C.asphalt, 0.08, 4]; };
    const walkPick = (x, z) => { const ch = o.chunk(x, z), c = o.inCentro(x, z); return [c ? ch.walkC : ch.walk, c ? C.sideC : C.side, 0.23, 1.2]; };
    await fan(d.asphQ, asphPick); await fan(d.walkQ, walkPick);
    await fan(d.asph, (x, z) => { const ch = o.chunk(x, z); return o.cobbleAt(x, z) ? [ch.cobble, C.pedra, 0.08, 2.5] : [ch.roads, o.inCentro(x, z) ? asphC : C.asphalt, 0.08, 4]; });
    await fan(d.walk, (x, z) => { const ch = o.chunk(x, z), c = o.inCentro(x, z); return [c ? ch.walkC : ch.walk, c ? C.sideC : C.side, 0.23, 1.2]; });
    await poly(d.ped || [], (x, z) => { const ch = o.chunk(x, z), c = o.inCentro(x, z); return [c ? ch.walkC : ch.walk, c ? C.sideC : C.side, 0.235, 1.2]; });
    await poly(d.med, (x, z) => [o.chunk(x, z).roads, C.island, 0.23, 4]);
    await poly(d.medG || [], (x, z) => [o.chunk(x, z).roads, C.median, 0.23, 4]);
    // meio-fio: face vertical voltada para o asfalto
    const cb = d.curbs;
    for (let i = 0; i < cb.length; i += 5) {
      if (i % 25000 === 0) await yieldFn();
      const ax = cb[i], az = cb[i + 1], bx = cb[i + 2], bz = cb[i + 3], mx = (ax + bx) / 2, mz = (az + bz) / 2;
      let nx = bz - az, nz = -(bx - ax); const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L;
      if (this.cls(mx + nx * 0.3, mz + nz * 0.3) !== 1) { nx = -nx; nz = -nz; }
      // segmento longo: pedaços de até 3 m (segue o terreno)
      const k = Math.max(1, Math.ceil(L / 3));
      for (let j = 0; j < k; j++) { const x0 = ax + (bx - ax) * j / k, z0 = az + (bz - az) * j / k, x1 = ax + (bx - ax) * (j + 1) / k, z1 = az + (bz - az) * (j + 1) / k;
        const ya = o.heightAt(x0, z0), yb = o.heightAt(x1, z1), B = o.chunk((x0 + x1) / 2, (z0 + z1) / 2).roads;
        B.quad([x0, ya + 0.08, z0], [x1, yb + 0.08, z1], [x1, yb + 0.23, z1], [x0, ya + 0.23, z0], [[0, 0], [1, 0], [1, 1], [0, 1]], cb[i + 4] ? C.yellow : C.curb, 0, [nx, 0, nz]); }
    }
    // a geometria já está nos construtores; a consulta de piso usa as cópias em Float32Array
    for (const k of ['asph', 'asphS', 'asphQ', 'walk', 'walkS', 'walkQ', 'med', 'medG', 'ped', 'curbs', 'orig', 'grandes']) d[k] = null;
  }
}
