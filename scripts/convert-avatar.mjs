// Avatares Ready Player Me publicados no Sketchfab (CC BY 4.0, mesmos usados pelo Bah City) → formato do jogo:
// nomes de osso limpos (Sketchfab acrescenta "_NN"), sem nó raiz extra, só a textura de cor, WebP 256 px, malhas soldadas.
// Uso: node scripts/convert-avatar.mjs entrada.glb saida.glb [tex=512]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, textureCompress, simplify } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
const [inp, out, tex = '256'] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(inp), R = doc.getRoot();
for (const n of R.listNodes()) { const m = n.getName().match(/^(.*?)_\d+$/); if (m && n.getSkin() == null) n.setName(m[1]); }
for (const a of R.listAnimations()) a.dispose();
// só a textura de cor: o jogo usa material simples (normal, rugosidade, oclusão e emissão só custariam memória e carga)
for (const m of R.listMaterials()) { m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null); }
await MeshoptSimplifier.ready;
await doc.transform(dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.7, error: 0.0008 }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+tex, +tex], quality: 82 }), prune());
let tris = 0; for (const m of R.listMeshes()) for (const p of m.listPrimitives()) tris += (p.getIndices()?.getCount() || 0) / 3;
await io.write(out, doc);
console.log(out, 'tris', Math.round(tris), 'mats', R.listMaterials().length, 'bones', R.listSkins()[0]?.listJoints().length);
