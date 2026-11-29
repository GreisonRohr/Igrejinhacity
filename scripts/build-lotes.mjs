// Muros, grades e portões pelos LOTES oficiais da Prefeitura (GEO Igrejinha, camada lotes): a frente de cada lote é a
// parte da sua divisa que cai sobre o alinhamento da quadra (borda da quadra = limite com a calçada); as divisas
// laterais entram nos primeiros metros a partir da frente (o que se vê da rua). Trechos com prédio são retirados
// (a fachada encostada no alinhamento já é o "muro"). Os dados originais não mudam: saída derivada.
// Saída: public/data/lotes.data.json  {gzip_base64: {s: [x0,z0,x1,z1,tipo,semente,...] em cm}}
//   tipo 0 = muro/grade da frente, 1 = portão, 2 = divisa lateral (muro baixo entre vizinhos)
// Uso: node scripts/build-lotes.mjs
import fs from 'node:fs';
import zlib from 'node:zlib';
import { toXZ } from '../src/geo.js';

const R = 'data/raw/geoigrejinha/';
const polys = g => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []).map(p => { const q = p[0].map(c => toXZ(c[1], c[0])); if (q.length > 1 && Math.hypot(q[0][0] - q.at(-1)[0], q[0][1] - q.at(-1)[1]) < 1e-6) q.pop(); return q; });
const W = JSON.parse(zlib.gunzipSync(Buffer.from(JSON.parse(fs.readFileSync('public/data/world.data.json')).gzip_base64, 'base64')));

// grade espacial de segmentos (borda das quadras) e de prédios
const CELL = 20, key = (i, j) => i * 100003 + j;
const gridAdd = (G, x0, z0, x1, z1, it) => { for (let i = Math.floor(Math.min(x0, x1) / CELL); i <= Math.floor(Math.max(x0, x1) / CELL); i++) for (let j = Math.floor(Math.min(z0, z1) / CELL); j <= Math.floor(Math.max(z0, z1) / CELL); j++) { const k = key(i, j); (G.get(k) || G.set(k, []).get(k)).push(it); } };
const near = (G, x, z, r) => { const out = new Set(); for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) for (const it of G.get(key(i, j)) || []) out.add(it); return out; };
const segDist = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez || 1; const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / L2)); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); };
const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

const QE = new Map();   // arestas das quadras
for (const f of JSON.parse(fs.readFileSync(R + 'quadras.geojson')).features) for (const p of polys(f.geometry))
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; gridAdd(QE, a[0], a[1], b[0], b[1], [a, b]); }
const BG = new Map();   // prédios
for (const b of W.buildings) { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const [x, z] of b.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } gridAdd(BG, x0, z0, x1, z1, b); }
const onFront = (x, z) => { for (const [a, b] of near(QE, x, z, 1)) if (segDist(x, z, a, b) < 0.8) return true; return false; };
const inBuilding = (x, z, m = 0.5) => { for (const b of near(BG, x, z, 30)) { if (inPoly(x, z, b.p)) return true; for (let i = 0; i < b.p.length; i++) if (segDist(x, z, b.p[i], b.p[(i + 1) % b.p.length]) < m) return true; } return false; };
const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };

const out = [], STEP = 0.5;
let nLot = 0, nFront = 0, nGate = 0, nSide = 0;
for (const f of JSON.parse(fs.readFileSync(R + 'lotes.geojson')).features) for (const p of polys(f.geometry)) {
  nLot++;
  const n = p.length; let cx = 0, cz = 0; for (const q of p) { cx += q[0]; cz += q[1]; } cx /= n; cz /= n;
  const front = [];   // trechos livres sobre o alinhamento
  const sides = [];   // arestas que tocam a frente por uma ponta (divisas laterais)
  const isF = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.8) continue;
    const ns = Math.max(2, Math.ceil(L / STEP)); let on = 0;
    for (let s = 0; s <= ns; s++) { const t = s / ns; if (onFront(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) on++; }
    if (on / (ns + 1) < 0.8) continue;
    isF[i] = true;
    // percorre a aresta e guarda os trechos sem prédio
    let run = null;
    for (let s = 0; s <= ns; s++) {
      const t = s / ns, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, free = !inBuilding(x, z);
      if (free && !run) run = [t, t]; else if (free) run[1] = t;
      if ((!free || s === ns) && run) { if ((run[1] - run[0]) * L >= 1.5) front.push({ a, b, t0: run[0], t1: run[1], L }); run = null; }
    }
  }
  if (!front.length) continue;
  for (let i = 0; i < n; i++) if (!isF[i] && (isF[(i + n - 1) % n] || isF[(i + 1) % n])) sides.push({ a: p[i], b: p[(i + 1) % n], fromStart: isF[(i + n - 1) % n] });
  // portão: no trecho livre mais longo (garagem/pedestre), 2,8–3,2 m
  const best = front.reduce((m, r) => (r.t1 - r.t0) * r.L > (m.t1 - m.t0) * m.L ? r : m);
  const seed = Math.round(hash(cx, cz) * 1000);
  for (const r of front) {
    const P = t => [r.a[0] + (r.b[0] - r.a[0]) * t, r.a[1] + (r.b[1] - r.a[1]) * t];
    const len = (r.t1 - r.t0) * r.L;
    if (r === best && len >= 4.5) {
      const gw = Math.min(3.2, len * 0.45) / r.L, gc = r.t0 + (r.t1 - r.t0) * (0.25 + hash(cz, cx) * 0.5), g0 = Math.max(r.t0, gc - gw / 2), g1 = Math.min(r.t1, gc + gw / 2);
      if (g0 - r.t0 > 0.02) out.push([...P(r.t0), ...P(g0), 0, seed]);
      out.push([...P(g0), ...P(g1), 1, seed]); nGate++;
      if (r.t1 - g1 > 0.02) out.push([...P(g1), ...P(r.t1), 0, seed]);
    } else out.push([...P(r.t0), ...P(r.t1), 0, seed]);
    nFront++;
  }
  // divisas laterais: os primeiros 6 m a partir da frente, sem atravessar prédio
  for (const s of sides) {
    const [o, e] = s.fromStart ? [s.a, s.b] : [s.b, s.a], L = Math.hypot(e[0] - o[0], e[1] - o[1]); if (L < 2) continue;
    const ux = (e[0] - o[0]) / L, uz = (e[1] - o[1]) / L; let d = 0.3;
    while (d < Math.min(6, L) && !inBuilding(o[0] + ux * d, o[1] + uz * d, 0.3)) d += STEP;
    if (d >= 1.5) { out.push([o[0] + ux * 0.3, o[1] + uz * 0.3, o[0] + ux * d, o[1] + uz * d, 2, seed]); nSide++; }
  }
}
// cm inteiros
const flat = []; for (const s of out) flat.push(...s.slice(0, 4).map(v => Math.round(v * 100)), s[4], s[5]);
const blob = zlib.gzipSync(Buffer.from(JSON.stringify({ s: flat })), { level: 9 }).toString('base64');
fs.writeFileSync('public/data/lotes.data.json', JSON.stringify({ gzip_base64: blob }));
console.log({ lotes: nLot, frentes: nFront, portoes: nGate, divisas: nSide, KB: Math.round(blob.length / 1024) });
