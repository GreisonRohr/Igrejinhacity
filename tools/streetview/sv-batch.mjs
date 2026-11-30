// Fotos do Street View (só referência para modelar): para cada alvo, ponto de rua mais próximo e visada para o prédio.
// node batch.mjs alvos.json pasta   (alvos: [{id, lat, lon, dist?, headings?:[delta...], pitch?}])
import fs from 'node:fs';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
const { chromium } = createRequire('../../')('playwright');
const { toXZ, toLatLon } = await import('../../src/geo.js');
const [alvosF, outDir] = process.argv.slice(2);
const alvos = JSON.parse(fs.readFileSync(alvosF));
const W = JSON.parse(zlib.gunzipSync(Buffer.from(JSON.parse(fs.readFileSync('../../public/data/world.data.json')).gzip_base64, 'base64')));
const roads = W.roads.filter(r => !['footway', 'path', 'steps', 'cycleway', 'track'].includes(r.k));
const nearestRoad = (x, z, min = 6) => { let best = null; for (const r of roads) for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / L2)), q = [a[0] + ex * t, a[1] + ez * t], d = Math.hypot(q[0] - x, q[1] - z); if (d >= min && (!best || d < best.d)) best = { d, q, n: r.n }; } return best; };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, locale: 'pt-BR', userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' });
const p = await ctx.newPage();
for (const a of alvos) {
  const [x, z] = toXZ(a.lat, a.lon);
  let cam = a.cam ? toXZ(...a.cam) : (nearestRoad(x, z, a.min ?? 6) || {}).q;
  if (!cam) { console.log(a.id, 'sem rua'); continue; }
  const [clat, clon] = toLatLon(cam[0], cam[1]);
  const head = (Math.atan2(x - cam[0], -(z - cam[1])) * 180 / Math.PI + 360) % 360;   // 0 = norte (−z), 90 = leste (+x)
  for (const dh of a.headings || [0]) {
    const h = (head + dh + 360) % 360, url = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${clat.toFixed(6)},${clon.toFixed(6)}&heading=${h.toFixed(0)}&pitch=${a.pitch ?? 8}&fov=${a.fov ?? 75}`;
    try {
      await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      for (const t of ['Aceitar tudo', 'Accept all']) { const bt = p.getByRole('button', { name: t }); if (await bt.count()) { await bt.first().click().catch(() => {}); break; } }
      await p.waitForTimeout(9000);
      const f = `${outDir}/${a.id}_${dh}.jpg`; await p.screenshot({ path: f, quality: 80 });
      const info = await p.evaluate(() => [...document.querySelectorAll('h1, [role=main] div')].slice(0, 3).map(e => e.textContent.trim().slice(0, 40)).join(' | ')).catch(() => '');
      console.log(a.id, dh, f, Math.round(Math.hypot(x - cam[0], z - cam[1])) + ' m', p.url().match(/@[^/]+/)?.[0], info.slice(0, 80));
    } catch (e) { console.log(a.id, 'erro', e.message.slice(0, 80)); }
  }
}
await b.close();
