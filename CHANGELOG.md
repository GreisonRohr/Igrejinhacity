# Changelog — Igrejinha City

Formato por data; o mais recente em cima. Detalhes técnicos nos commits do branch `ccr-4e60f86c-o43ab6`.


## 2026-11-30 — Mais do padrão Bah City
- Chevrolet S10 (Sketchfab CC BY, Luquita, também usada pelo Bah City); faróis/lanternas no trânsito à noite;
  avatares na tela de escolha (Pedro, Marcos, Diego, Rafael, Bruno, Júlia, Camila, Larissa, Fernanda, Bianca);
  vitrines de vidro com interior no lugar das portas de enrolar. Saveiro, Kombi, caminhão e ônibus ficaram para
  depois (materiais sem nome / 6 rodas).

## 2026-11-30 — Trânsito com carros reais
- `src/sim/traffic.js`: carros com os modelos reais (HB20, Argo, Voyage, City, 206) em rotas de carro do grafo (mão
  única respeitada), faixa da direita, até 40 km/h, freiam em curva, mantêm distância e param para jogador e pedestres;
  renascem perto do jogador. `?semtransito` desliga. Estacionados com modelo real em até 32 carros / 85 m.

## 2026-11-30 — Pedestres com avatares realistas (padrão Bah City)
- Estudo do Bah City pelos créditos e capturas: sem copiar nada dele; usados os mesmos tipos de material livre
  (avatares CC BY do Sketchfab). `scripts/convert-avatar.mjs` (ossos limpos, só textura de cor 256 px);
  `humans.avatarFactory` (lê cada avatar uma vez, transfere as animações uma vez, clones dividem tudo, vértices
  liberados após o envio à GPU); carga em segundo plano (≈ 4 s no navegador de teste), troca do grupo de pedestres
  realistas sem parar o jogo.

## 2026-11-30 — Rua Coberta como rua
- O espaço da Rua Coberta (camada da Prefeitura) virou asfalto com as vagas em ângulo, como no Street View; cobertura
  em tom quase branco com nervuras escuras.

## 2026-11-30 — Fachadas reais em torno da Praça Dona Luísa
- Ficha por prédio (`public/data/fachadas.json`, índice do prédio → andares, tipo, telhado, cor da parede, janela, cor da
  loja, letreiro e cores, faixa da marca, toldo, sacadas), lida pela cidade na montagem; 49 prédios das ruas da praça
  conferidos um a um no Street View (abr/2026). Faixa colorida da marca por toda a fachada (opção `band`).

## 2026-11-30 — Pontos turísticos e centro conferidos no Street View
- Ferramentas `tools/streetview/` (captura do Street View + câmera do jogo na mesma pose).
- Igreja Gabriel com as cores de hoje (branco-creme e rosa-salmão); Bar do Waldir com reboco salmão, toldo
  BRAHMA | BAR DO WALDIR e barris; Casa de Pedra com o muro grafitado e o tapume do Steinhaus.
- Centro: janela em arco só nos sobrados do patrimônio; grade dos muros majoritariamente branca, como nos bairros.

## 2026-11-29 — Ruas e bairros pelos lotes da Prefeitura
- `scripts/build-lotes.mjs`: frente de cada lote (divisa sobre o alinhamento da quadra) e primeiros 6 m das divisas
  laterais, sem os trechos com prédio → `lotes.data.json`; no jogo, muro rebocado alto, muro baixo com grade ou muro
  baixo com pilares, portão de chapa e divisa de bloco, em malha própria visível até 400 m; colisão no muro da frente;
  nada a menos de 12 m de ponte.
- Paleta das casas com as cores vivas que aparecem nos bairros; carros estacionados com malha única fora a pintura.

## 2026-11-29 — Parque da Oktoberfest como é hoje; árvores em toda a cidade
- Festhalle e Bierhalle (antigo ginásio) com abóbada metálica e paredes de alvenaria creme, conforme a ortofoto e a
  foto de 2004; ginásio identificado pela posição real (antes o papel ia para um galpão de duas águas).
- 18 mil árvores reais (copas da ortofoto), alcance 1,9 km; reboco das paredes menos carregado.

## 2026-11-29 — Lote visual 3: VW Voyage, lajes limpas
- VW Voyage GL 1.8 (CC BY, lael.eugenio) na frota: ~58 mil triângulos, versão estacionada com 5 mil.
- Lajes sem pontos pretos: a laje tinha UV constante e o mapa normal da telha ficava sem tangente (pixels pretos
  salpicados em todo telhado plano da cidade); idem nas cumeeiras.
- Onix e Spin baixados não aproveitados (materiais sem nome, pintura inseparável sem trabalho manual).

## 2026-11-29 — Altura real dos prédios
- Altura medida por prédio (Google Open Buildings 2.5D Temporal 2023, CC BY 4.0) em 23 mil dos 30 mil prédios,
  convertida em parede e andares; cadastro da Prefeitura prevalece quando maior. Altura pela sombra da ortofoto foi
  testada e descartada (sol alto, prédios inclinados na foto). Avatares Ready Player Me descartados (licença incerta).

## 2026-11-28 — Lote visual 2: canteiros pela foto, Fiat Argo, noite
- Canteiro central onde a seção oficial diz "0" mas a foto mostra floreira (Castelo Branco entre a João Corrêa e
  z≈215 e mais 14 trechos): medido na imagem aérea original de 0,2 m/px, decisão por trecho entre cruzamentos;
  sem faixa pintada sobre canteiro; grama em tom mais natural. Detalhes: `docs/piloto-quadras.md`.
- Fiat Argo (CC BY, wjmatos) na frota, ~58 mil triângulos. Vidros com transmissão (glTF) viram vidro comum: o
  three.js desenhava a cena opaca duas vezes (1274 → 717 chamadas).
- Noite: céu em degradê (zênite azul profundo, brilho quente da cidade no horizonte), luar mais claro, janelas e
  vitrines variando uma a uma (apagadas, luz quente ou fria, brilho), vitrines com luz de teto e prateleiras.

## 2026-11-28 — Cidade inteira pelas quadras (padrão) + Lote visual 1
- Sistema de quadras promovido a padrão e aplicado à cidade toda; formato v3 por peças (2,4 MB de dados, contra 30 MB
  estimados no formato anterior), consulta de piso por peças, carga em lotes; `?estavel` = Centro 7 (rollback).
- Todo vértice compartilhado com deslocamento único: a malha de navegação continua idêntica (2530 nós).
- Paredes com reboco real em toda a cidade; folhagem com folhas fotografadas; Hyundai HB20; névoa azulada ao longe.
- 14/14 suítes nos dois modos; 727 chamadas, 2261k triângulos, 132 MB.

## 2026-11-25 — Experimental: centro inteiro pelas quadras (4 etapas)
- Correções do piloto: rótula sem pintura e com uma faixa por acesso; transição na borda com as medidas do piloto;
  canteiro suavizado; pista dupla detectada pela geometria; Rua Coberta como calçadão pela camada da Prefeitura;
  vias de serviço internas preservadas; carga sem travamento (desenho do piloto em etapa própria, memória liberada).
- Expansão em 4 etapas cumulativas (piloto → centro leste → centro norte → faixa leste), cada uma com 14/14 suítes e
  link congelado; Centro 7 inalterado (14/14). Detalhes: `docs/piloto-quadras.md`.

## 2026-11-25 — Experimental: piloto de reconstrução urbana pelas quadras da Prefeitura
- Auditoria do GEO Igrejinha (`docs/auditoria-geo.md`): 380 camadas, quadras e lotes não usados até então.
- `scripts/build-piloto.mjs` + `src/world/piloto.js` (`?piloto` / `npm run build:piloto`): eixo centrado entre as
  quadras, pista dupla ancorada na quadra do seu lado, nós por mínimos quadrados, rótula fixa; calçada e meio-fio
  pela quadra com esquina em arco; canteiro com aberturas e nariz; asfalto só na faixa de cada via; prédios que
  avançam até 4 m voltam ao lote; pedestres, carros estacionados, árvores e postes na calçada real.
- Centro 7 inalterado sem o parâmetro (14/14 suítes, 704 chamadas, 2248k triângulos). Detalhes: `docs/piloto-quadras.md`.

## 2026-11-25 — Centro 7: malha urbana do centro (referência Bah City)
- Estudo da abordagem do Bah City (sem código-fonte público; índice de dados e jogo): `docs/malha-urbana-bahcity.md`.
- Remendos de altura sob as ruas do centro e das cabeceiras de ponte (`City.flattenStreets`): pista, calçada e chão
  no mesmo nível, sem terreno furando o pavimento.
- Cruzamentos: calçada, meio-fio e marcas não atravessam a pista transversal; asfalto sobreposto só da via mais
  larga; faixas de pedestre na borda da via transversal (pista dupla da Castelo Branco: fora do canteiro).
- Pontes: encontro de concreto sob cada ponta do tabuleiro (sem vão até o barranco); acesso da Ponte Edmundo Kichler
  com as mesmas regras do centro.
- Suíte nova `malha`. 13/13 suítes; 704 draw calls, 2248k triângulos, heap 112 MB.

## 2026-11-25 — Centro 6: nenhum prédio sobre as ruas
- Prédios comuns do centro (+40 m): as paredes são subdivididas a cada 2 m e todo ponto que cai na pista/calçada vai
  para a borda externa da calçada (`City._outOfStreet`); o contorno é refeito sem os pontos colineares (Piccadilly e
  vizinhos na Dorneles, João Corrêa).
- Prédios marcantes do entorno da praça (`entorno.js`: Farmácias São João, Panvel, Mercadão dos Óculos, Levi,
  Agafarma, residencial 592…), posicionados à mão: grade de 0,5 m no lote corta as bordas que invadem a rua e o
  prédio é encolhido/deslocado para o retângulo livre (`fitBox`). O da São João ocupava metade da R. João Corrêa.
- Verificação automática no centro: 184 prédios grandes, 0 sobre a pista (resta a ponta da Casa do Artesão na
  calçada, ajustada antes pelas fotos, e um prédio pequeno de borda sobre uma faixa marcada como calçada).
- 12/12 suítes; 705 draw calls, 2252k triângulos, heap 112 MB.

## 2026-11-25 — Centro 5: bordas da praça e do arroio
- A praça termina onde começa a calçada/pista da cidade (o polígono do GEO avançava sobre as ruas): piso, canteiros,
  árvores, bancos e lampiões só fora da rua (`praca.js`, `onStreet` com `city.surfOffset`).
- Arroio Koetz nas travessias (R. João Corrêa e R. Gen. Ernesto Dorneles): paredes, margens, leito, água, pedras,
  bambus e mato do valão não entram mais na rua — o canal termina na cabeceira do bueiro, no nível da calçada; as
  colisões das paredes também param na rua.
- Pistas do centro em faixas de até 3,5 m que seguem o terreno: na João Corrêa (22 m, sobre o bueiro) a pista era um
  quad só e ficava até 0,56 m abaixo do terreno — manchas de chão sobre o asfalto. Agora fica sempre acima.
- 12/12 suítes; 713 draw calls, 2271k triângulos, heap 112 MB.

## 2026-11-24 — Centro 4 (C5): ambientação pelas fotos de 24/11
- Floreira redonda da rotatória da Av. Pres. Castelo Branco × R. João Corrêa: base de pedra em cone, anel amarelo,
  flores (com colisão). Posição corrigida pelo grafo de ruas (no jogo a João Corrêa passa em z ≈ 48).
- (Removida em seguida, por correção do diretor: na R. João Corrêa 697 não há praça — é o estacionamento das
  Farmácias São João.)
- Letreiro PICCADILLY vertical (lido de baixo para cima, como na foto) e agora no pavilhão certo, ao norte da Rua
  Coberta (antes caía no primeiro pavilhão do centro, em outra quadra).
- Orçamento: 712 draw calls, 2278k triângulos, heap 112 MB. 12/12 suítes.

## 2026-11-24 — Centro 3 (C4): Rua Coberta e lojas reais da Dorneles
- Pavilhões de fábrica do centro (lado norte da Rua Coberta — Piccadilly) com a fachada das fotos: base de pedra,
  faixas ocre/creme por andar, faixa de janelas basculantes e marquise branca contínua; letreiro PICCADILLY na
  fachada da R. Gen. Ernesto Dorneles.
- Rua Coberta: luminárias penduradas no alto de cada arco e, à noite, luz quente no asfalto e nas vagas.
- Lojas das novas fotos do diretor com letreiro e cores próprias: Farmácias São João, Kosmus, Trilegal, Hashtag
  Presentes (Panvel ainda sem prédio comercial nos dados naquele ponto).
- Orçamento: 711 draw calls, 2277k triângulos, heap 112 MB. 12/12 suítes.

## 2026-11-24 — Centro 2 (C3): Praça Dona Luiza
- Árvores pela ortofoto (GEO Igrejinha 2016): copas reais detectadas na imagem (53% da quadra é copa) viram ~17
  figueiras/tipuanas nas posições e raios medidos; o tronco procura o ponto livre mais perto (fora de caminho, arroio e
  estruturas). Espécie nova `fig` (trees.js): copa baixa, larga e fechada (460 ramos de folha), verdes escuros e
  variados — a praça passa a ser sombreada como a real.
- Palmeiras ao longo da pérgola (fotos 5, 38, 66) e mais palmeiras soltas (5 → 14).
- Pérgola: trepadeira com ramos de folhas no lugar dos bolos verdes, com flores rosas e ramos pendendo nas bordas.
- Gramado em tom de sombra (menos neon). Noite: mancha de luz quente no piso sob cada lampião da praça.
- Orçamento: 709 draw calls, 2270k triângulos, heap 112 MB. 12/12 suítes.

## 2026-11-24 — Centro 1: ruas, calçadas e fachadas da região central
- Nova estratégia: uma região por vez. Região central delimitada em `src/world/centro.js` (praça, Rua Coberta e uma
  quadra em volta); levantamento e plano em `docs/centro-plano.md` (117 fotos de referência comparadas com o jogo).
- C1 (só no centro): asfalto cinza-grafite; calçada de lajota de concreto cinza (Poly Haven `concrete_pavement`, CC0);
  meio-fio amarelo nas esquinas; faixas pintadas param antes da faixa de pedestre (sem o "V" no cruzamento).
- C2 (só no centro): térreo comercial em toda parede voltada para a rua (exceto galpões); letreiros legíveis acima
  do toldo, com nome real do cadastro quando há (Banco do Brasil, Supermercado Dia, Casa do Artesão) e tipo de
  comércio nos demais (sem marcas inventadas), acesos à noite; sacadas com laje e guarda-corpo nos prédios de 3+
  andares; 21 sobrados do patrimônio em cores pastel com janelas em arco; reboco com grão, manchas e base suja.
- Desempenho: os ~5.300 postes da cidade eram todos desenhados sempre; agora só até 380 m da câmera
  (praça: 2596k → 2250k triângulos). Orçamento: 707 draw calls, heap 111 MB. 12/12 suítes.

## 2026-11-24 — Auditoria visual do Bah City + Visual 4: chão e telhados reais
- `docs/auditoria-visual-bahcity.md`: comparação elemento por elemento (carros, pessoas, árvores, prédios, telhados,
  praças, calçadas, ruas, mobiliário, chão, luz, sombra, câmera, HUD, densidade, estilo), o que pode vir das fontes do
  Bah City (CC BY) e o que precisa ser recriado (texturas, fachadas e árvores dele não têm licença), e plano em 8 passos.
- Primeiro passo do plano: asfalto (trincas e desgaste), paralelepípedo de basalto, calçada de bloquete e telha de barro
  com fotos reais e mapa de relevo (Poly Haven, CC0 — `public/textures/ground/CREDITOS.txt`), 512 px WebP (~570 KB no
  total). A cor de cada rua/calçada/telhado continua vindo do jogo (mapa de detalhe com média 0,5). Laje plana lisa.
  Mesmo número de triângulos e chamadas de desenho (701 / 2597k), heap 110 MB.

## 2026-11-24 — Personagens da Oktoberfest e seleção de personagem
- Dois protagonistas com traje típico, sobre o corpo CC0 da Quaternius (mesmo esqueleto e animações dos pedestres):
  **Lukas** — camisa xadrez azul, lederhosen de couro com suspensórios, peitilho e bordado verde, meião de lã com
  faixa, sapato de couro, chapéu tirolês de feltro com cordão e pena, barba; **Anna** — blusa branca com decote
  quadrado e manga bufante, corpete verde com amarração e ilhoses, saia rodada bordô com pregas, avental rosa com
  laço, sapato preto, cabelo preso. Busca por assets: no Sketchfab não há personagem de traje típico rigado com
  licença utilizável (só fan-art de jogos de terceiros, bonecos fotogramétricos e vestidos soltos de 130–230 mil faces).
- `src/player/costumes.js`: peças com volume presas aos ossos pela pose de ligação (chapéu na cabeça, saia/avental/laço
  na pelve); o resto é pintado pelo shader de roupa (`uCostume`: xadrez, couro com grão, meião canelado, corpete).
- Tela de seleção na entrada (`src/ui/charselect.js`): os dois lado a lado em 3D, girar arrastando, "Escolher
  personagem", destaque do escolhido, "Jogar"; responsiva. Um renderizador pequeno só enquanto a tela está aberta
  (descartado ao jogar). Escolha salva no aparelho (`localStorage`), já vem marcada na próxima vez.
- Menu de pausa (Esc ou botão ☰): Continuar, Trocar personagem (troca na hora, sem recarregar).
- Teste `personagem` cobre a troca Lukas ↔ Anna (traje, chapéu/saia, ligado ao jogador).

## 2026-11-24 — Visual 3: carros reais (2 modelos dos créditos do Bah City)
- Modelos originais dos autores no Sketchfab (CC BY 4.0, atribuição na tela inicial e em
  `public/models/cars3d/CREDITOS.txt`): **Honda City 2017** (dewa) e **2002 Peugeot 206 GTI** (DisneyCars).
  Substituem os carros da Kenney (removidos do jogo) no carro dirigível e nos estacionados próximos.
- `scripts/convert-car.mjs`: frente em +z, medidas reais (4,44 / 3,83 m), rodas separadas com pivô (giram e esterçam),
  pintura neutra (10 cores da frota por carro, sem duplicar arquivo), simplificação por material e nível leve "lod1"
  no mesmo arquivo para os estacionados; texturas WebP 512 px. Honda: 16,6 mil triângulos (leve 3,0 mil), 0,8 MB.
  Peugeot: 35 mil (leve 5,2 mil), 2,0 MB. Originais: 1,9 MB / 4,6 MB, 27 mil / 88 mil triângulos.
- Carregamento único por modelo; estacionados com uma InstancedMesh por material (cor por instância), sombra só da
  lataria. Próximos com modelo 3D: 10 no computador (42 m), 8 no celular (35 m); carros simplificados distantes até
  220 m (era 300). Faróis/lanternas: brilho sobre as lâmpadas do modelo (noite, freio, ré).
- Orçamento: 693 draw calls, 2595k triângulos, heap 109 MB. 12/12 suítes.

## 2026-11-24 — Visual 2: personagens (frente gráfica)
- **Memória antes de novos assets: 154 → 110 MB** (heap medido no teste de orçamento). A malha do rio (14 MB) e os
  bairros além do relevo (≈18 MB, nunca enviados à GPU porque ficavam fora do enquadramento da carga) agora soltam a
  cópia em memória depois do envio; a cópia do relevo de antes da escavação (11,7 MB) virou só as 67 mil células que
  mudaram. Mapas de metal sem efeito (metalness 0) removidos dos corpos e cabelos.
- **Protagonista com licença limpa:** o mesmo corpo CC0 da Quaternius dos pedestres (Universal Base Characters +
  Universal Animation Library), vestido como o personagem de referência (jaqueta grafite de manga comprida, calça
  cargo, tênis escuro, cabelo curto, barba). O FBX enviado pelo diretor (licença a confirmar) sai das versões
  publicadas; continua no repositório e abre com `?heroi=fbx`.
- **Animação:** locomoção como espaço de mistura pela velocidade (parado → andar → trote → corrida) com os dois ciclos
  na mesma fase da passada; transição suave de peso para sentar, pular e falar. Vale para o protagonista e pedestres.
- **Rotação gradual:** giro com velocidade angular máxima (12 rad/s parado, 9 andando, 6,5 correndo).
- **Corpo menos "super-herói":** braços, coxas e tórax afinados pela escala dos ossos; roupa com volume (jaqueta e
  calça soltas do corpo). Correção: manga, short e volume da roupa dos pedestres nunca eram aplicados (linha dentro de
  um comentário).
- **Celular:** pedestres realistas a mais de 15 m atualizam o esqueleto a cada 2 quadros; só o corpo do protagonista
  projeta sombra; carros 3D estacionados próximos 16 → 14 no computador (paga os triângulos do protagonista).
- Teste novo `personagem` (modelo CC0, peso total da mistura, fase comum, meia-volta gradual). 12/12 suítes.
- Fontes CC0 avaliadas: Quaternius Ultimate Animated Character Pack (Google Drive com cota excedida), OpenGameArt
  (bloqueado na rede do ambiente), Kenney Animated/Mini/Blocky Characters (estilo cabeçudo/blocado, destoa do mapa).

## 2026-11-24 — Visual 1: carros 3D (frente gráfica)
- O carro que o jogador dirige usa modelos 3D reais do **Kenney Car Kit** (CC0, licença em
  `public/models/cars/LICENSE-Kenney-CarKit.txt`): sedã, hatch esportivo, SUV, SUV de luxo, táxi, van, picape e
  sedã esportivo, escalados para medidas reais de carro brasileiro; rodas giram e esterçam; faróis/lanternas mantidos.
- Carros estacionados perto do jogador (16 no computador, 12 no celular, até 50/40 m) trocam para o mesmo modelo 3D;
  longe continuam os simplificados (alcance 450 → 300 m para pagar os triângulos). Entrar num carro pega o mesmo modelo.
- Assets do BahCity: sem licença publicada; não foram usados. Orçamento: 687 draw calls, 2588k triângulos, heap 154 MB.


## 2026-11-24 — Etapa 2: veículos e direção (referência: Bah City)
- F (ou botão CARRO) entra no carro estacionado mais perto e sai dele; o carro deixado fica onde parou (voltar e F de
  novo retoma); pegar outro carro devolve o anterior à vaga.
- Física arcade sobre o relevo real: aceleração, freio, ré, direção que fecha com a velocidade, freio de mão (Espaço),
  ladeira, fora da estrada mais lento, batida em prédio/obstáculo com repique, inclinação e rolagem pelo chão, rodas
  girando e esterçando, faróis e lanternas (acendem à noite, luz de freio/ré).
- Câmera de perseguição (volta para trás do carro) e câmera do capô (C); buzina (H); R desvira/desatola; velocímetro;
  GPS passa a calcular rota de carro (mão das ruas) enquanto dirige; pedestres reagem a carro rápido.
- Carros estacionados com carroceria nova (perfil com capô, para-brisa e porta-malas; compacto/sedã/utilitário pela
  escala), mesmo número de chamadas de desenho.
- Mapa: prédios guardados em arrays compactos e desenhados só na área visível; desenho montado durante a carga.
- Tela inicial mostra a versão. Teste novo `dirigir`. Pacote de carros CC0 da Quaternius: download bloqueado
  ("cota do Google Drive excedida"); modelos feitos em código.

## 2026-11-24 — Etapa 1: mapa em tela cheia com GPS (referência: Bah City)
- `M` (ou toque no radar) abre o mapa vetorial de Igrejinha: rodovias, avenidas, ruas, caminhos e ciclovias reais
  (largura real), prédios, rio/arroios, parques, nomes das ruas ao longo delas, pontos marcantes e lugares; zoom (roda,
  pinça, botões), arrastar, centralizar em mim, escala, legenda, relógio, rua/bairro atuais.
- Busca: 662 ruas, 12.696 endereços do cadastro do GEO ("Rua da Independência, 478"), lugares e pontos turísticos.
- GPS: clique/toque marca destino; rota pelo grafo de navegação (a pé; de carro na etapa 2) em roxo no mapa e no radar,
  feixe roxo no destino, distância restante no painel, recálculo ao desviar 30 m, aviso de chegada; botão direito remove;
  duplo clique/toque leva até lá. Esc/M fecham; o personagem não anda com o mapa aberto.
- O desenho vetorial é montado aos poucos depois da carga (sem travar). Teste novo `mapa`.

## 2026-11-23 — Qualidade visual expandida para a Praça Dona Luísa inteira
- O padrão validado junto à passarela vale agora para toda a praça (raio de 62 m): árvores com copa em lóbulos, galhos
  curvos, sombra recortada e fade perto da câmera (16 árvores `bigP`); bambu fino; arbustos, tufos e pedras naturais;
  lajota PBR; canteiros com grama/terra/meio-fio; margem com guia; muro de pedra e água do arroio.
- Orçamento: copa com 230 cartões (era 300) e menos tufos nos canteiros para caber; 685 chamadas de desenho (−7),
  2.588 mil triângulos (limite 2.600 mil), heap 146 MB, carga ~21 s.
- Correção: assento de banco colado numa palmeira sorteada não é mais usado pelos pedestres (teste `pedestres`).

## 2026-11-23 — Piloto de vegetação junto ao arroio (3ª rodada): galhos e grama
- Galhos das árvores do piloto: curvos em 3 trechos com afinamento contínuo e pequenos desvios, raminhos finos entrando
  nos cachos de folhas; casca com fissuras e líquen.
- Grama do piloto em coordenadas de mundo (não estica nas caixas da margem), duas escalas da textura para quebrar a
  repetição e manchas grandes de grama seca/terra batida; tufos irregulares, concentrados perto das bordas.
- Desempenho: 692 chamadas de desenho, 2.559 mil triângulos (+2 mil).

## 2026-11-23 — Piloto de vegetação junto ao arroio (2ª rodada)
- Copas (espécie nova `bigP` em trees.js, só nas árvores do piloto): 11 galhos e 300 cartões menores agrupados em
  lóbulos nas pontas (silhueta recortada, vãos de céu); textura de ramos com folhas pequenas e pecíolos; verdes mais
  claros; miolo da copa mais escuro e bordas mais claras; luz que atravessa as folhas; sombra recortada pelas folhas
  (antes a sombra era o cartão inteiro, em blocos escuros).
- Câmera dentro da vegetação: folhas, colmos e arbustos a menos de ~4 m da câmera somem aos poucos (pontilhado); de
  fora a árvore fica igual e nunca some inteira.
- Bambu: colmo de 4–6 cm, ramos curtos com cachos de folhas na metade de cima, touceiras com altura e abertura
  diferentes, metade dos colmos.
- Margem: a lajota termina numa linha paralela ao arroio com guia de concreto e faixa de terra (sem degraus de 2 m
  sobre a grama); pedras com material PBR.
- Desempenho: 692 chamadas de desenho (+2), 2.557 mil triângulos (−4 mil), heap igual.

## 2026-11-23 — Piloto de qualidade visual (margem do arroio junto à passarela, raio 24 m)
- Vegetação nova (`src/world/foliage.js`, reutilizável): bambu com colmo curvo, nós e folhas em leque (touceira mais
  aberta), arbustos de folhas em planos cruzados com transparência e sombra recortada, tufos de grama; pedras
  irregulares (forma deformada, textura com líquen) no leito e na margem. Tudo instanciado, cor/escala por planta.
- Piso: lajota retangular em amarração com junta fina, tom por peça, manchas de desgaste e sujeira, relevo (normal map)
  e rugosidade (MeshStandardMaterial).
- Canteiros: grama com textura, faixa de terra junto ao meio-fio, tufos quebrando a borda reta, meio-fio de concreto
  com textura e sujeira na base.
- Arroio: muro de pedra argamassada com pedras de tamanhos/tons variados (sem padrão repetido), água com ondulação
  animada (normal map) e reflexo.
- Luz (cidade toda): céu/rebatimento mais forte e chão mais claro na luz de ambiente — sombras menos pretas; sol um
  pouco mais fraco; borda de sombra suavizada (raio do PCF).
- Desempenho: 690 chamadas de desenho (+20), 2.561 mil triângulos, heap 145 MB, carga igual.

## 2026-11-23 — Praça Dona Luísa e Rua Coberta: reconstrução fiel (1º ciclo)
- Dossiê de referências em `docs/dossie-praca-dona-luisa.md` (14 categorias, confirmado × suposição, diferenças e ordem).
- Rua Coberta: arcos em treliça (banzos curvos + diagonais) no lugar das argolas decorativas; ondulação das telhas
  translúcidas no sentido do arco, com emendas entre placas (Street View abr/2026).
- Arroio Koetz na praça: parede de concreto com manchas escorridas e limo na base, parede de pedra argamassada, leito de
  cascalho com seixos (fotos TripAdvisor/Street View).
- Desempenho: 670 chamadas de desenho (+6), 2.520 mil triângulos, carga igual.

## 2026-11-23 — Piloto do centro, etapa 2: telhados, quintais, janelas e placas de rua
- Telhados: testeira/beiral com espessura (branca ou madeira), cumeeira, calha com condutor em ~65% das casas, leve
  variação de cor das telhas; caixa d'água azul em ~2/3 das lajes comerciais.
- Janelas: atlas de 4 estilos no mesmo material (moldura branca, venezianas, par com arco, de correr) escolhido por
  prédio no shader (textureGrad: sem emenda); porta da frente com degrau, de cor variada.
- Quintais: arbustos, cones e flores junto aos muros e à porta (457 plantas, 3 malhas instanciadas, variação de cor,
  tamanho e rotação), sem tapar portão nem porta.
- Placas com nomes reais das ruas em 74 esquinas (65 nomes, uma malha). Semáforos: nenhum confirmado nos dados.
- Desempenho: 664 chamadas de desenho (+1), 2.546 mil triângulos (+124 mil), heap 145 MB.

## 2026-11-23 — Chão dos terrenos: detalhe de perto (cidade toda)
- A foto aérea vista da rua era uma mancha escura e azulada (sombras de prédios/árvores pintadas na foto de 2016). No
  shader do terreno, perto da câmera (até ~260 m): onde a foto é sombra, o chão vira grama/terra de quintal; grão
  repetido em coordenadas de mundo (3 m, sem emenda) com variação de 37 m. Mesmo material: 0 chamadas de desenho a mais.
- Antes/depois nas mesmas posições: docs não versionados; capturas no relatório da sessão.

## 2026-11-23 — Upgrade visual: piloto do centro (até 650 m da praça)
- Asfalto novo (512 px): agregado, manchas de óleo, remendos, desgaste claro e trincas; cada rua com tom próprio (±8%).
- Sombra de contato ("oclusão ambiente assada") no chão junto às paredes dos prédios (visível até 400 m).
- Lojas no térreo dos prédios comerciais voltados para a rua: letreiro, vitrine, porta de enrolar, toldos coloridos;
  letreiros e vitrines acendem à noite. ~645 fachadas no piloto.
- Muro baixo ou grade com portão de ferro na frente das casas recuadas (sem invadir calçada nem outro prédio; com colisão).
- Rede elétrica (3 fios com catenária) entre os postes do centro; lixeiras junto a parte dos postes.
- Abrigos de ônibus nas paradas reais do GEO Igrejinha (61 de 80; as demais caem longe de rua ou sobre prédio).
- Custo medido no teste de orçamento: +12 chamadas de desenho (651 → 663 de 750), +76 mil triângulos, heap igual.

## 2026-11-23 — Piso da praça e passarela; fotos da Prefeitura
- O personagem afundava: pisava no terreno, mas o piso visível fica acima dele. Agora o chão segue o que se vê —
  lajotas da praça (+6 cm), canteiros elevados (+32 cm), margens do valão (o terreno ali é escavado; a margem fica na
  altura da rua), varanda do Erni Engelmann, e em toda a cidade a pista (+8 cm), a calçada (+23 cm) e os canteiros.
- Passarela de madeira da praça: anda-se por cima do tabuleiro; as paredes do valão e os guarda-corpos têm colisão
  (não se desce mais para o leito). O teste `pontes` agora atravessa a passarela nos dois sentidos (28/28).
- Fotos da Prefeitura (igrejinha.rs.gov.br, notícia 1188, 2026): Erni Engelmann com paredes de madeira cor de mel e o
  nome do oitão legível (estava espelhado); Feira do Produtor com base de tijolo, painéis de madeira com mãos-francesas
  em X e pérgola de metal preto com cobertura de vidro.
- Feira do Produtor refeita pelas fotos do diretor (Street View abr/2026): prédio comprido de paredes brancas, pilares
  e testeira de madeira clara, balcões de tijolo com as bancas abertas para a Rua Coberta, ponta leste branca com porta de
  madeira; árvore grande entre a feira e o Erni; canteiro redondo elevado com árvore perto da esquina da Ernesto Dorneles.
  (Os painéis em X e a pérgola preta da rodada anterior eram de outra foto e saíram.) Palmeiras e árvores sorteadas não
  nascem mais na cabeceira da passarela.
- Feira do Produtor movida para a esquerda do Erni Engelmann (de quem olha a fachada pela Rua Coberta; lado leste),
  como indicou o diretor; a ala baixa com o painel da bandeira passou para o outro lado.
- `?keepgeo` mantém os vértices na memória (para testes que medem a geometria, como a varredura do piso da praça).

## 2026-11-23 — Casa do Artesão
- Ao lado da Igreja Gabriel, do lado da R. Santos Dumont (fotos do diretor, Street View abr/2026 só como referência, e do
  site de turismo): casa branca de rodapé e molduras vermelhas, varanda em "A" de madeira escura com mãos-francesas,
  telhado de fibrocimento, ala comprida nos fundos, degraus vermelho e branco e a placa.
- Lateral pela R. Santos Dumont (fotos do diretor): prédio comprido rosado nos fundos, com janelas e ar-condicionado;
  canteiro com folhagens e quatro árvores grandes; vagas a 90° com carros de frente para o prédio.
- Calçada de lajotas em volta da casa com meio-fio amarelo; árvores (copas da imagem aérea) não nascem mais dentro de
  nenhum ponto marcante (antes só eram tiradas dos prédios genéricos).

## 2026-11-23 — Desempenho: −95 chamadas de desenho na praça (744 → 649)
- Sombras só onde aparecem: árvores e carros estacionados fazem sombra só nas células junto ao jogador; peças pequenas
  dos pontos (placas, plaquinhas) e dos personagens montados por peças (olhos, botões) não fazem mais sombra. O mapa de
  sombras caiu de 161 para ~90 desenhos. Sombras perto do jogador iguais.
- Prédios a mais de 1,5 km do centro em regiões de 1,5 km (eram 600 m); pontos marcantes juntados por região de 1 km.
- Medido com `?debug`/teste de orçamento: heap 148 → 141 MB, triângulos 2.370k → 2.341k.

## 2026-11-23 — Site de turismo da Prefeitura (igrejinha.tur.br)
- Mapa interativo do site: 34 pontos (atrativos, gastronomia, hospedagem, compras, eventos) com nome e posição oficiais
  no minimapa e em placas (`scripts/fetch-turismo.mjs` → `public/data/turismo.json`).
- Monte da Fé no lugar oficial do site e refeito pelas fotos: cruz sobre o prédio branco do mirante, terraço e
  escadaria com corrimão preto, letreiro colorido "MONTE DA FÉ".
- Cascata da Solitária refeita pela foto do site: degraus largos de arenito com lâminas d'água, seixos e poço raso,
  alinhada ao arroio do mapa.
- Novos: Casa de Pedra (Stein Haus), Kinder Park (castelo do Alles Blau), Morro Alto da Pedra (balanço, rampa de voo
  livre e biruta; antigo "Morro da Asa Delta").
- Loja Piccadilly com painel vermelho e a McBenett em enxaimel com duas torres (foto Commons "Rs115-igrejinha.jpg").
- Centro Administrativo Prefeito Lauri Auri Krause: 3 pavimentos com faixas de vidro, pórtico, nome e mastros.
- Fábricas (Beira Rio, Usaflex, Piccadilly) com letreiro; pavilhões industriais com parede lisa e janelas altas no
  lugar de fileiras de janelas de apartamento.
- Pórtico do Parque de Eventos Almiro Grings pela foto atual do site: torres amarelas em enxaimel com sacada, telhado
  de dois níveis em telha alaranjada, portão de grade branca e o arco "Parque Municipal de Eventos / Almiro Grings".
- Correção: telhados de duas águas do Heidelberg, Casa de Pedra e McBenett com a inclinação certa.

## 2026-11-23 — Pontos montados a partir de fotos livres (Wikimedia Commons)
- Igreja Gabriel (IECLB, "do Relógio"): cor creme e ocre das fotos, portas e janelas em arco pleno, medalhão "1900",
  agulha octogonal.
- Cascata da Solitária: paredão de arenito avermelhado em ferradura, poço e queda d'água animada.
- Monte da Fé: cruz branca de 35 m no topo (iluminada à noite), deque do mirante voltado para a cidade e café.
- Edifício Heidelberg: torre de 11 andares em estilo enxaimel (branco com madeiramento escuro, telhado íngreme com
  torreões e mansardas), no lugar do prédio genérico.
- Fotos de referência listadas em docs/referencias.md; ajuste fino depois, com as fotos do diretor.

## 2026-11-23 — Uber
- Ponto de Uber na praça e uma placa em cada ponto marcante; de qualquer lugar, tecla U ou botão "Uber" (no lugar do
  "Carro", que não fazia nada — B-001) abre a lista com distância e preço; a viagem deixa ao lado da placa do destino.

## 2026-11-23 — Cadastro e zoneamento do GEO Igrejinha
- Pavimentos reais: área construída das unidades do cadastro imobiliário ÷ área do térreo (unidades agrupadas por
  edifício/endereço; condomínios de vários blocos divididos). 84 prédios com 5+ andares, 27 com 10+.
- Nome dos edifícios (Heidelberg, Dom Vidal, Monaco, Vivalar…) em placa perto do topo.
- HUD mostra onde você está: rua, número e bairro (cadastro + bairros do PDDURA 2020).
- Zona industrial do PDDURA vira galpão; pontos turísticos, 122 imóveis do inventário do patrimônio histórico e as feiras
  do produtor no minimapa.
- Pedestres por bairro conforme a densidade de moradores do Censo 2022 (88 setores censitários).
- Mata: 7 mil copas reais da imagem aérea fora das árvores urbanas, leves (sem sombra, até 1,2 km).
- Memória: dados brutos do mapa liberados depois da montagem (154 → 147 MB).
- Só campos úteis ao jogo são baixados do cadastro (sem inscrição, matrícula, ficha ou dados pessoais).

## 2026-11-23 — Dados reais da imagem aérea
- Telhados: cor real de 17 mil prédios tirada da imagem aérea da Prefeitura (`scripts/build-roofs.py`).
- Árvores: 9 mil copas reais detectadas na imagem aérea (`scripts/build-trees.py`) substituem as árvores sorteadas
  nas calçadas; tamanho pela copa medida.
- Telhados: formato lido na imagem aérea (laje, duas águas, quatro águas — novo) para 11 mil prédios.
- Chão: uso do solo real (GEO Igrejinha "Uso e Ocupação do Solo 2023": mata, campo, solo exposto, silvicultura);
  a imagem aérea é combinada por cima, e as áreas sem foto (antes brancas, como "neve" no morro) mostram o uso do solo.
- Ruas: o relevo simplificado à distância não passa mais por cima do asfalto (aparecia grama/foto na pista);
  trechos de avenida de pista dupla sem a pista irmã agora são desenhados com a largura inteira.
- Desempenho: árvores até 600 m e carros parados até 450 m, células de 400 m (2,36 mi triângulos).
- Teste de navegação mede o percentil 95 do tempo de rota (o pior caso isolado varia com o carregamento).
- Arroio da praça como valão de paredes retas; passarela de troncos; João Corrêa sem canteiro junto à praça.

## 2026-11-23 — Centro pelas fotos: Dorneles, João Corrêa e o arroio
- Arroio Koetz (e todos os arroios urbanos): onde cruza uma rua, passa por bueiro — a rua não afunda mais; muro de
  concreto com a boca do canal e guarda-corpo dos dois lados. Na praça, três passarelas de madeira em arco.
- Esquina Osvaldo Cruz × Dorneles: Panvel no canto certo (SE), sobrado Levi/Casa de Carnes/Escola de Música,
  residencial 592, fachada da Piccadilly 577.
- João Corrêa: Farmácias São João (SW da Dorneles), torre do Mercadão dos Óculos, Jair Cabeleireiro, Hashtag
  Presentes, Agafarma, rótula com canteiro na Castelo Branco, abrigo de telha e placas de direção na esquina da praça.

## 2026-11-23 — Foto aérea real no chão e entorno da praça
- Chão: imagem aérea da Prefeitura (GEO Igrejinha 2016, 0,2 m/px) reprojetada por bloco de terreno de 640 m
  (54 blocos, raio de 2,6 km, 4,8 MB WebP), carregada sob demanda perto da câmera (`scripts/build-ortho.py`).
- Entorno da praça a partir das fotos do diretor: torre Athos (24 andares, base de losangos laranja e pretos),
  Caixa, Panvel e Farmácias São João.
- Praça: feira do produtor com telhado de uma água de madeira, banheiro público, pedras e cerca no arroio,
  meio-fio amarelo.
- Dados do GEO Igrejinha: uso autorizado pelo diretor (pendência encerrada).

## 2026-11-23 — Personagens realistas
- Protagonista: modelo "homem casual" enviado pelo diretor (camiseta, jeans, barba), animado com a biblioteca
  Quaternius (parado, andar, correr, sprint, pular, sentar) transferida para o esqueleto dele (`src/player/retarget.js`).
- Pedestres perto da câmera (até 28 m; 10 no computador, 8 no celular) viram pessoas realistas com esqueleto e
  animação (Quaternius Universal Base Characters, CC0): roupa pintada por shader conforme a parte do corpo
  (camiseta/manga curta/comprida, calça/bermuda, tênis), pele, cabelos (curto, repartido, comprido, coque), barba,
  altura; sentam nos bancos, conversam, olham o jogador. Longe, continua a multidão leve.
- `scripts/build-characters.mjs`: converte os pacotes (texturas WebP, malha −50%, só as animações usadas) → 3 MB.
- Desempenho: só os 4 pedestres realistas mais próximos fazem sombra; a multidão distante usa mancha de contato.

## 2026-11-22 — Centro real: Praça Dona Luísa, Rua Coberta, Av. Castelo Branco e árvores
- Praça refeita a partir das fotos do diretor (Street View abr/2026, TripAdvisor): piso de lajotas de pedra, canteiros
  elevados com árvores grandes, pérgola de madeira com trepadeira e bancos, monumento com 4 mastros sobre canteiro
  revestido de madeira, totem do relógio, prédio enxaimel Erni Engelmann (oitão de madeira, varanda com guarda-corpo em
  X, faixa do festival, painel preto-vermelho-amarelo, chaminé de pedra), feira do produtor com balcão de tijolo e
  frutas, lampiões pretos, pedra grande com banco vermelho, floreiras redondas, parquinho.
- O tio da pipoca na esquina com a Castelo Branco ("PIPOCA E BATATA"): conversa e vende pipoca (E / Falar).
- Rua Coberta: cobertura bege fosca com nervuras e sombra embaixo (era azulada e transparente); vagas em ângulo com carros.
- Av. Castelo Branco: canteiro central gramado com meio-fio amarelo, casinhas enxaimel (telhado de telha, oitão de
  tábuas com treliça e floreira de gerânios) nas faixas de pedestre, palmeiras em vaso.
- Corrigido: em todas as avenidas de pista dupla a calçada era desenhada no canteiro central (e os pedestres andavam
  nele); agora calçada fica do lado de fora e o canteiro no meio.
- Árvores: perto da câmera, tronco com galhos e copa de folhas recortadas com sombreamento de volume e vento; longe,
  a copa simples. Ipês continuam rosa e amarelo.
- Desempenho: peças de cor lisa dos marcos agora são uma malha só (−90 draw calls); orçamento mantido (747/750).

## 2026-11-22 — Ciclo 3 (pedestres) e protagonista
- Pessoas na cidade: moradores, trabalhadores, estudantes e idosos (muitos com cuia de chimarrão) andando nas calçadas
  até destinos reais (lojas, praças, escolas, igrejas, casas, Bar do Waldir) conforme a hora; centro cheio de dia,
  vazio de madrugada.
- Esperam no meio-fio olhando para os dois lados antes de atravessar; sentam nos bancos da praça; entram nos prédios;
  param para conversar; olham para o jogador; desviam dele e reclamam se ele vem correndo ("Ô, cuidado aí, tchê!").
- E / Falar perto de qualquer pessoa: fala por perfil e hora do dia.
- Custo: ~0,5 ms por passo de simulação, +12 draw calls; `?debug` mostra quantas pessoas existem e quantas estão na tela.
- Protagonista: roupa com tons de preto distintos, barba aparada, mãos com dedos; olha para quem está perto, inclina o
  corpo ao arrancar, frear e subir ladeira, amortece o pouso do pulo e, parado, olha o relógio de vez em quando.

## 2026-11-22 — Ciclo 2 (núcleo de simulação)
- Simulação em passo fixo de 60 Hz com interpolação: andar, pular e subir ladeira dão o mesmo resultado em qualquer
  taxa de quadros (testado a 20, 30, 60 e 144 fps).
- Consulta espacial única para prédios, árvores, carros parados e pontos marcantes (antes eram estruturas separadas,
  e os marcos eram uma lista percorrida inteira). Memória 140 → 129 MB.
- Grafo de navegação das ruas: 2.530 cruzamentos, 3.344 trechos, mão única, velocidade por tipo de via; rotas A*
  para carro e a pé. Visualizador em `?debug&nav`.
- Gerador aleatório com semente e barramento de eventos (base para pedestres e trânsito).
- `npm test` com 8 suítes (novas: `passo-fixo`, `navegacao`).

## 2026-11-22 — Ciclo 1 (rede de segurança e carregamento)
- `npm test`: 6 suítes no build de produção (carga, orçamento, 26 travessias de ponte, colisão, Waldir, capturas);
  orçamentos em `tests/budget.json`.
- Carregamento em etapas com barra de progresso; geometria enviada à GPU em lotes; shaders pré-compilados
  (`compileAsync`). Maior travamento 7,2 s → 0,82 s.
- Memória 214 → 140 MB (orçamento de celular 150 MB).
- `?debug` com medidor para aparelho real: fps, tempo de quadro mediano e pior, draw calls, triângulos, memória, resolução.
- Menu: créditos dos dados no lugar de texto antigo.

## 2026-11-22
### Gestão
- Estrutura de projeto: GAME_BIBLE, ROADMAP (P0–P3), TASKS, BUGS, CHANGELOG, TECHNICAL_ARCHITECTURE, WORLD_DESIGN.
- 35 skills de desenvolvimento de jogos instaladas em `.claude/skills/`; `CLAUDE.md` com prioridades.

### Realismo e desempenho
- Árvores nas calçadas (7,6 mil: sibipirunas, ipês, jerivás) e carros estacionados (6,4 mil), com colisão.
- Céu físico, sol/lua/estrelas, nuvens, névoa exponencial, tone mapping ACES, luz por hora, sombra de contato,
  luz dos postes no chão.
- Desempenho: heap 327 → 214 MB, draw calls 1.109 → ~660 (merge estático, materiais compartilhados, liberação da cópia CPU).

### Mundo
- Parque da Oktoberfest (renders da 37ª edição): pórtico, Festhalle, Kerb, Oktoberzelt, Essenplatz, Bierplatz,
  Restaurant, Vila Germânica com Maibaum, Biergarten, Lichterwinkel, Spielplatz com roda-gigante.
- Ruas: asfalto, sinalização brasileira, faixas de pedestre, calçadas, postes; pontes com laje, pilares, guarda-corpo,
  caminháveis.
- Pontos marcantes a partir de fotos: Igreja Gabriel com relógio, Rua Coberta, Praça Dona Luiza com Arroio Koetz,
  Bar do Waldir com o Waldir.
- Relevo de 5 m pelas curvas de nível da Prefeitura; dados do GEO Igrejinha (30 mil prédios, pavimento, praças,
  escolas, saúde); lugares do OSM; área ampliada 1 km a leste.

### Personagem
- Protagonista Greison Rohr (barba, cabelo degradê, bomber, cargo, relógio); andar, correr, sprint, pulo;
  passada ligada à velocidade; suporte a modelo `.glb`.

### Base
- Vite + Three.js, relevo em chunks com LOD, câmera orbital, dia/noite, minimapa, controles de toque.
- Dados offline em JSON compactado; build estático publicado.
