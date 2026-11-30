// Câmera do jogo na mesma pose do Street View: node gamepose.mjs porta pasta '[[nome, lat, lon, heading°, pitch°, hfov°, hora]]'
import { createRequire } from 'node:module'; const { chromium } = createRequire('../../')('playwright');
const { toXZ } = await import('../../src/geo.js');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
await p.goto('http://localhost:' + process.argv[2] + '/?autostart'); await p.waitForFunction(() => window.__game, null, { timeout: 240000 });
await p.evaluate(() => { for (const id of ['toast', 'hud', 'minimap']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } });
for (const [name, lat, lon, hd, pt = 0, hf = 75, h = 11] of JSON.parse(process.argv[4])) {
  const [x, z] = toXZ(lat, lon);
  await p.evaluate(([x, z, hd, pt, hf, h]) => {
    const g = __game, cam = g.camera; g.cam.update = () => {}; g.player.x = x; g.player.z = z + 30; g.player.surf = g.terrain.heightAt(x, z + 30); g.sky.tod = h / 24;
    const y = g.terrain.heightAt(x, z) + 2.5, a = hd * Math.PI / 180, e = pt * Math.PI / 180;
    cam.position.set(x, y, z); cam.lookAt(x + Math.sin(a) * Math.cos(e) * 10, y + Math.sin(e) * 10, z - Math.cos(a) * Math.cos(e) * 10);
    cam.fov = 2 * Math.atan(Math.tan(hf * Math.PI / 360) / cam.aspect) * 180 / Math.PI; cam.updateProjectionMatrix();
  }, [x, z, hd, pt, hf, h]);
  await p.waitForTimeout(6000);
  await p.evaluate(([x, z, hd, pt]) => { const g = __game, cam = g.camera, y = g.terrain.heightAt(x, z) + 2.5, a = hd * Math.PI / 180, e = pt * Math.PI / 180; cam.position.set(x, y, z); cam.lookAt(x + Math.sin(a) * Math.cos(e) * 10, y + Math.sin(e) * 10, z - Math.cos(a) * Math.cos(e) * 10); }, [x, z, hd, pt]);
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${process.argv[3]}/${name}.jpg`, quality: 80 });
}
await b.close();
