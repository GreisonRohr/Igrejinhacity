# Comparação com o Street View (só referência visual)

1. `node tools/streetview/sv-batch.mjs alvos.json pasta` — abre o Street View (Google Maps, navegador headless) no ponto de
   rua mais próximo de cada alvo, virado para ele, e salva a captura. `alvos.json`: `[{id, lat, lon, cam?:[lat,lon],
   headings?:[Δ°...], pitch?, fov?, min?}]`. O log traz a posição real do panorama (`@lat,lon,...,heading h`).
2. `npx vite preview --port 5181` e `node tools/streetview/game-pose.mjs 5181 pasta '[[nome, lat, lon, heading, pitch, hfov]]'`
   — põe a câmera do jogo exatamente na mesma pose (2,5 m de altura) para comparar lado a lado.

As imagens do Street View têm direitos do Google: não entram no repositório nem no jogo; servem só para conferir forma,
cor e proporção. Hosts necessários na rede do ambiente: www.google.com, maps.gstatic.com, www.gstatic.com,
streetviewpixels-pa.clients6.google.com (e os demais da lista em `docs/referencias.md`).
