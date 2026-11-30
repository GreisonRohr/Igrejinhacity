# Versões de teste publicadas

Link principal (sempre a versão mais nova): https://claude.ai/artifact/CNZdd4ZmBTbs9efaZmNJzF
Cada etapa também fica congelada num link próprio (rollback: abrir o link da etapa anterior; o código fica no commit
indicado e no tag local `etapa-N-*`).

| Etapa | Link congelado | Commit | Status |
|---|---|---|---|
| 1 · Mapa com GPS | https://claude.ai/artifact/DRwE91z3PLaSP5Edb8QgM5 | f8100f7 | estável (testes ok) |
| 2 · Veículos e direção | https://claude.ai/artifact/SMCCawX2FLJ8JdeFD61RPX | 6d0775f | estável (11/11 testes) |
| Visual 1 · Carros 3D | https://claude.ai/artifact/N8TYCwn3UiPPMnD6uewzaY | f5ab102 | estável (11/11 testes) |
| Visual 2 · Personagens | https://claude.ai/artifact/PgvJTL1rzVxBTMr9UfZXs3 | 41ad70f | estável (12/12 testes) |
| Visual 3 · Carros reais | https://claude.ai/artifact/PeWkb3ghazynRuQxwBHbmu | a18cf1b | estável (12/12 testes) |
| Personagens da Oktoberfest | https://claude.ai/artifact/FNyG7b5F3j6Wz4YnvbYixs | 7e7ac8e | estável (12/12 testes) |
| Visual 4 · Chão e telhados reais | https://claude.ai/artifact/9odsEdHhFY4c79UNpk7xLy | bd54d14 | estável (12/12 testes) |
| Centro 1 · Ruas, calçadas e fachadas | https://claude.ai/artifact/7H2tG2xK6d4koe4nCUR9zp | a8df1d4 | estável (12/12 testes) |
| Centro 2 · Praça Dona Luiza | https://claude.ai/artifact/DW2bhXro7T11fTsLFVTueG | 99d0167 | estável (12/12 testes) |
| Centro 3 · Rua Coberta | https://claude.ai/artifact/AJuFpoPFNtGZj1EjVJ5Qam | 4d54a2b | estável (12/12 testes) |
| Centro 4 · Ambientação | https://claude.ai/artifact/4Keok1dgnzp8W5CWiEr1KS | 16bdd00 | estável (12/12 testes) |
| Centro 5 · Bordas da praça e do arroio | https://claude.ai/artifact/C1N2haTFV5BDLifGrd5A61 | 45dd3e7 | estável (12/12 testes) |
| Centro 6 · Prédios fora das ruas | https://claude.ai/artifact/8Y4ydUgrkRi1R6nTZhm3dM | 090567a | estável (12/12 testes) |
| Centro 7 · Malha urbana | https://claude.ai/artifact/So4w6No4TREGUdfkzrqrvB | 9a14b58 | estável (13/13 testes) |

## O que testar

### Etapa 1 — Mapa com GPS
- M (ou toque no radar) abre/fecha; arrastar, zoom (roda/pinça/botões), ◎ volta para você.
- Buscar "Independência 478", "Casa de Pedra", "Oktoberfest", uma rua sua; tocar num resultado marca o destino.
- Rota roxa no mapa e no radar, distância no painel de cima; andar e ver a distância cair; chegar e ver o aviso.
- Toque/clique no mapa marca destino; botão direito remove; toque duplo/duplo clique leva até lá.

### Etapa 2 — Veículos e direção
- Chegar perto de um carro estacionado: aparece "F · entrar no carro" / botão CARRO.
- Acelerar (W / joystick para cima), frear e dar ré (S / joystick para baixo), virar, freio de mão (Espaço).
- Buzina (H), câmera do capô (C), desvirar/desatolar (R), velocímetro.
- Bater num prédio (repica), subir ladeira, sair da rua (fica mais lento).
- Sair (F / CARRO) parado; voltar ao carro deixado e entrar de novo; com o GPS ligado, a rota passa a ser de carro.
- No celular: os botões de pedal ainda não existem (usa o joystick) — ver problemas conhecidos.

### Visual 1 — Carros 3D (Kenney Car Kit, CC0)
- Entrar num carro (F): o carro dirigido é um modelo 3D (sedã, hatch, SUV, táxi, van, picape…); rodas giram e esterçam.
- Andar pela rua: os carros estacionados perto (até ~50 m) são os mesmos modelos 3D; longe, os simplificados.
- Comparar com o link da Etapa 2. No celular: ver se a carga e o FPS ficaram iguais.
- Conhecido: a troca do carro simplificado para o 3D aparece ao se aproximar (≈50 m); a cor vem da textura do pacote.

### Visual 2 — Personagens (Quaternius CC0)
- Protagonista novo: andar (joystick/WASD), correr (Shift / joystick no fim), parar — a passada muda de ritmo sem
  "pulo" entre andar, trote e corrida; ao virar, o corpo gira aos poucos (correndo, a curva é mais aberta).
- Pular, sentar perto de alguém (pedestres sentados), conversar (E): transições suaves.
- Pedestres próximos: mangas, shorts e roupa mais solta (correção); comparar com o link da Visual 1.
- No celular: carga, FPS e aquecimento do aparelho em 5 min de passeio pela praça.
- Conhecido: roupa é pintada sobre o corpo base (sem malha de roupa); pedestres a mais de ~25–30 m ainda são os
  bonecos feitos em código; uma pausa única de coleta de memória pode ocorrer logo após a carga.

### Visual 3 — Carros reais (Honda City 2017 e Peugeot 206, Sketchfab CC BY 4.0)
- Estacionados perto (até ~42 m; 35 m no celular): os dois modelos em 10 cores; mais longe, os simplificados.
- F para entrar: o carro dirigido é o mesmo modelo e a mesma cor; rodas giram e esterçam; faróis à noite, luz de freio.
- Bater, frear, ré, sair; comparar com a Visual 2.

### Personagens da Oktoberfest (Lukas e Anna)
- Tela inicial: escolher Lukas (lederhosen) ou Anna (dirndl), girar arrastando, Jogar.
- Andar, correr, pular, entrar no carro com cada um; câmera perto para ver o traje.
- Esc ou ☰: menu → Trocar personagem (troca na hora). Fechar e reabrir o jogo: a escolha vem marcada.

### Visual 4 — Chão e telhados reais (Poly Haven CC0)
- Andar pelas ruas do centro: asfalto com trincas e relevo, calçada de bloquete, ruas de paralelepípedo de basalto.
- Olhar os telhados de cima (câmera alta ou ponte): telha de barro com relevo; lajes lisas.
- Comparar com o link anterior (Personagens da Oktoberfest); conferir no celular se a carga continua igual.

### Centro 1 — ruas, calçadas e fachadas da região central
- Andar pelas 4 ruas da praça (Castelo Branco, Dorneles, Oswaldo Cruz/Rua Coberta, João Corrêa): asfalto grafite,
  calçada de lajota cinza, meio-fio amarelo nas esquinas, faixas que param antes da faixa de pedestre.
- Térreos com letreiros legíveis (Banco do Brasil, Supermercado Dia, Casa do Artesão e tipos de comércio),
  sacadas nos prédios altos, sobrados históricos coloridos; à noite, letreiros acesos.
- Sair do centro: o resto da cidade fica como antes.

### Centro 2 — Praça Dona Luiza
- Andar pela praça: copa fechada de figueiras nas posições reais (ortofoto), chão sombreado; vista de cima parecida
  com a foto aérea.
- Pérgola com trepadeira e palmeiras ao longo dela; parquinho, arroio e passarela como antes.
- À noite: luz quente dos lampiões no piso dos caminhos.
- No celular: conferir fluidez dentro da praça (mais árvores detalhadas).

### Centro 3 — Rua Coberta e lojas da Dorneles
- Rua Coberta de dia e à noite: luminárias sob os arcos, luz no asfalto; fábrica Piccadilly ao lado com faixas e marquises.
- R. Gen. Ernesto Dorneles: Farmácias São João, Kosmus, Trilegal, Hashtag Presentes com letreiro e cores próprias.

### Centro 4 — ambientação (fotos de 24/11)
- Esquina Castelo Branco × João Corrêa: floreira redonda (pedra, anel amarelo, flores).
- (Correção posterior no link principal: removidas as floreiras/bancos da João Corrêa — lá é o estacionamento da São João.)
- R. Gen. Ernesto Dorneles, lado da Rua Coberta: letreiro PICCADILLY vertical no pavilhão.

### Centro 5 — bordas da praça e do arroio
- Contorno da praça nas 4 ruas: o piso, a grama e as árvores param na calçada; nada sobre o asfalto.
- Travessias do arroio (João Corrêa e Dorneles): sem bambu/mato/paredes na rua; canal termina no nível da calçada.
- Dirigir pela João Corrêa sobre o bueiro: pista lisa, sem manchas de chão.

### Centro 6 — prédios fora das ruas
- Andar/dirigir pela João Corrêa e pela Dorneles: nenhuma parede na pista ou na calçada (São João, Piccadilly, Panvel).

### Centro 7 — malha urbana (cruzamentos, pontes, terreno)
- Cruzamentos em volta da praça: asfalto único, calçadas param na borda da outra rua, faixas de pedestre nas bordas.
- Castelo Branco (pista dupla): sem faixa no canteiro.
- Ponte Edmundo Kichler (acesso norte do centro): cabeceiras niveladas, encontro de concreto, sem vão.

## Experimental — Piloto de reconstrução pelas quadras (25/11/2026)
- Link (independente, não substitui o principal): https://claude.ai/artifact/FtfUVq1FMyvvXxsytFhdhp
- Base: Centro 7. Ruas, calçadas, esquinas, canteiros e meio-fio gerados das quadras da Prefeitura numa caixa piloto
  (x −190…60, z −60…410). Detalhes: `docs/piloto-quadras.md`.

## Experimental — Quadras por etapas (25/11/2026)
- Etapa 1 (piloto revisado): https://claude.ai/artifact/E9eTcVH8nxiJDnAS8gA31z
- Etapa 2 (centro leste): https://claude.ai/artifact/W9w5HUJjAoqqvYT4swftPd
- Etapa 3 (centro norte): https://claude.ai/artifact/UYGVFacDMaXZf3FkYVNRFL
- Etapa 4 (centro inteiro): https://claude.ai/artifact/4KiPGeX2W93wtJexKqtQUf
- O link principal continua no Centro 7. Detalhes e rollback: `docs/piloto-quadras.md`.

## Principal — S10, faróis, avatares na escolha, vitrines (30/11/2026, versão 1796070272-92b8)
- Chevrolet S10 (CC BY, Luquita); faróis e lanternas do trânsito acesos à noite; 10 avatares na escolha de
  personagem; lojas abertas com vitrine e porta de vidro (interior iluminado à noite).
- 14/14 suítes nos dois modos; cidade 732 chamadas / 2526k / 155 MB (no limite); estável 725 / 2455k / 137 MB.

## Principal — Trânsito com carros reais (30/11/2026, versão 1796066294-5f5b)
- 22 carros (12 no celular) rodando com os modelos reais pelas rotas do grafo; estacionados com modelo real até 85 m.
- 14/14 suítes nos dois modos; cidade 726 chamadas / 2540k / 151 MB; estável 719 / 2479k / 136 MB.

## Principal — Pedestres com avatares realistas (30/11/2026, versão 1796063283-7abc)
- 10 avatares Ready Player Me do Sketchfab (CC BY 4.0, os mesmos que o Bah City usa; créditos na página e em
  `public/models/avatars/CREDITOS.txt`) nos pedestres perto da câmera, com as animações da Quaternius transferidas.
  Os de licença não comercial (NC) ficaram de fora. Protagonista com avatar: `?avatar=3d_male` (teste).
- 14/14 suítes nos dois modos; cidade 711 chamadas / 2300k / 149 MB; estável 701 / 2240k / 134 MB.

## Principal — Rua Coberta como rua (30/11/2026, versão 1796057966-f264)
- Asfalto e vagas em ângulo sob a cobertura (Street View), calçadas das lojas mantidas; cobertura quase branca.
- 14/14 suítes nos dois modos; cidade 711 chamadas / 2300k / 149 MB; estável 701 / 2240k / 132 MB.

## Principal — Fachadas reais em torno da praça (30/11/2026, versão 1796055315-6ae2)
- 49 prédios da Castelo Branco, João Corrêa, Dorneles, Oswaldo Cruz e Rua Coberta com ficha própria
  (`public/data/fachadas.json`): andares, telhado, cor, loja, letreiro, faixa da marca e toldo vistos no Street View.
- 14/14 suítes nos dois modos; cidade 708 chamadas / 2304k / 149 MB; estável 701 / 2240k / 132 MB.

## Principal — Street View: pontos turísticos e centro (30/11/2026, versão 1796052718-f87d)
- Igreja Gabriel, Bar do Waldir e Casa de Pedra como estão hoje; centro sem arcos genéricos; grades brancas.
- 14/14 suítes nos dois modos; cidade 708 chamadas / 2304k / 149 MB; estável 701 / 2245k / 132 MB.

## Principal — Ruas e bairros pelos lotes (29/11/2026, versão 1795975966-7bf5)
- Muros, grades, portões de chapa e divisas laterais pelos 13.465 lotes oficiais da Prefeitura (frente = divisa do
  lote sobre o alinhamento da quadra, sem trecho com prédio); canteiros atrás dos muros baixos; colisão na frente.
- Casas com cores típicas dos bairros (amarelo, salmão, verde, azul, terracota) entre as claras.
- Carros estacionados com 2 chamadas por modelo (antes ~10).
- 14/14 suítes nos dois modos; cidade 708 chamadas / 2307k / 149 MB; estável 701 / 2245k / 131 MB.

## Principal — Parque da Oktoberfest e árvores (29/11/2026, versão 1795956045-c500)
- Festhalle e antigo ginásio (Bierhalle) como são: abóbada metálica, paredes creme com janelas altas (ortofoto 2016 +
  foto de 2004, domínio público); ginásio identificado pela posição na ortofoto.
- Árvores reais detectadas na foto: 18 mil (antes 9 mil), alcance de 1,2 para 1,9 km; reboco das paredes mais suave.
- 14/14 suítes nos dois modos; cidade 743 chamadas / 2258k / 142 MB; estável 728 / 2245k / 131 MB.

## Principal — Lote visual 3 (29/11/2026, versão 1795950578-9d8e)
- VW Voyage (CC BY, lael.eugenio); lajes e cumeeiras sem pontos pretos.
- 14/14 suítes nos dois modos; cidade 742 chamadas (limite 750) / 2263k triângulos / 131 MB; estável 727 / 2249k / 120 MB.

## Principal — Alturas medidas (29/11/2026, versão 1795917998-6b7a)
- 23.111 prédios com altura do Google Open Buildings 2.5D Temporal 2023 (CC BY 4.0); cadastro prevalece quando maior.
- 14/14 suítes nos dois modos; cidade 724 chamadas / 2262k triângulos / 129 MB; estável 716 / 2247k / 118 MB.
- Imagens: `docs/lote2/alturas-*.jpg`. Método: `docs/auditoria-geo.md`.

## Principal — Lote visual 2 (28/11/2026, versão 1795901788-141b)
- Canteiro da Castelo Branco (e mais 14 trechos) medido na foto aérea de 0,2 m/px; sem faixa pintada sobre canteiro.
- Fiat Argo (CC BY, wjmatos); vidro sem transmissão (corrigiu cena desenhada duas vezes: 1274 → 717 chamadas).
- Noite: céu em degradê, luar mais claro, janelas e vitrines variando uma a uma, vitrines com interior.
- 14/14 suítes nos dois modos; cidade 724 chamadas / 2262k triângulos / 128 MB; estável 716 / 2245k / 118 MB.
- Imagens: `docs/lote2/`.
- Fora do lote: altura pela sombra (testada, sem correlação — `docs/auditoria-geo.md`); avatares baixados do
  Sketchfab são todos Ready Player Me relicenciados (licença incerta, alguns "meu avatar" = pessoa real): não usados.

## Principal — Cidade pelas quadras + Lote visual 1 (28/11/2026)
- Link principal: https://claude.ai/artifact/CNZdd4ZmBTbs9efaZmNJzF (versão 1795889852-1039)
- Malha urbana da cidade inteira gerada pelas quadras da Prefeitura (666 células, 861 quadras); `?estavel` volta ao Centro 7.
- Lote visual 1: reboco real nas paredes (Poly Haven CC0), folhagem com folhas fotografadas (ambientCG CC0),
  Hyundai HB20 (CC BY), névoa azulada ao longe.
