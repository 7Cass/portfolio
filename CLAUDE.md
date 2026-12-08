# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão Geral

Portfolio pessoal de João Pedro Arruda, desenvolvedor Fullstack. Next.js 16 (App Router),
React 19, TypeScript, Tailwind CSS v4, Framer Motion e Three.js.

O site é **dark-first**, single-page, em português, com uma única cor de destaque.

## Comandos

- `npm run dev` — servidor de desenvolvimento em http://localhost:3000
- `npm run build` — build de produção
- `npm start` — servidor de produção
- `npm run lint` — ESLint

Não existe suíte de testes. Antes de dar uma tarefa por concluída, rode
`./node_modules/.bin/tsc --noEmit`, `npm run lint` e `npm run build`.

## Arquitetura

### Conteúdo

**Todo o texto e os dados do site vivem em `data/site.ts`** — trajetória, stack,
e-mail, perfis e a promessa de resposta. Os componentes não têm copy hardcoded (fora
de títulos de seção). Para mudar conteúdo, edite esse arquivo, não os componentes.

### Camadas

1. **`app/layout.tsx`** — fontes, metadata/OG, e os wrappers:
   - `ThemeScript` — script inline no `<head>`, aplica a classe de tema antes da
     primeira pintura. É só isso: a cor de fundo vem do CSS, não de estilo inline.
   - `ThemeProvider` — expõe `useTheme()`. Usa `useSyncExternalStore` lendo a classe
     do `<html>` como fonte da verdade; **não** guarda o tema em estado próprio.
   - `SmoothScroll` — Lenis, com o rAF cancelado no cleanup.

2. **`app/page.tsx`** — ordem das seções: Hero → Journey → Contact. A
   página monta duas camadas antes do `<main>`: a `LensLayer` (fixa, `z-0`,
   atrás de tudo) e o `Cursor`. A superfície 3D do hero **não** fica aqui —
   ela vive dentro da própria seção.

3. **`components/sections/`** — uma seção por arquivo.

4. **`components/ui/`** — primitivas reusáveis:
   - `RevealText` — revelação palavra a palavra por máscara
   - `Magnetic` — elemento que segue o cursor
   - `Scramble` — texto que decodifica ao entrar na viewport
   - `SectionHead` — etiqueta numerada (quadrado violeta + índice + rótulo)
   - `SectionIntro` — `SectionHead` + o `<h2>` da seção. **Use ele, não um
     `<h2>` solto.** Já teve uma coluna de ficha técnica à direita, vinda de um
     `sectionMeta` em `data/site.ts`, criada só para a metade direita não ficar
     vazia — as duas saíram. Metade de tela vazia ao lado de um título é
     respiro; o que não pode ficar vazio é algo que **se repete**, como a linha
     de uma lista: aí o vazio deixa de ser respiro e vira falha de composição.
   - `Mark` / `Wordmark` — **a marca, e agora só ela.** Havia duas: uma
     grade 3x3 com a diagonal acesa (rodapé, favicon, OG) e um monograma
     "JP" num reticulado 9x7 (header), separadas por um motivo prático —
     o JP em 32px vira papa. O resultado era um site com dois logotipos.
     A que ficou é a regra do hero na menor escala que existe: quatro torres
     de blocos com alturas 1, 2, 3 — e a quarta pula um nível, deixando o
     bloco de cima solto no ar. É esse bloco que carrega o violeta parado, e
     é ele que separa a marca de um gráfico de barras: a escada não termina
     onde a mão alcança. Aparece no header, no rodapé, no favicon
     (`app/icon.tsx`) e no card social (`app/opengraph-image.tsx`).

     A onda é **um** motion value de 0 a 1 do qual cada bloco deriva a
     própria crista, e a crista faz as duas coisas: levanta o bloco e
     acende o violeta — a mesma regra dos mil ladrilhos do hero e do
     abaulamento da lente, com nove blocos. Nove tweens repetindo em
     paralelo agendavam nove animações para desenhar um gesto que é um. No
     header o loop só roda com o topo na tela ou com o ponteiro na marca —
     ele é fixo, e um logotipo pulsando sozinho fica no campo de visão a
     página inteira e repinta sem parar.
   - `Cutout` — a laje que o cursor perfura. Uma seção com fundo próprio
     esconde a lente, que mora numa camada fixa atrás da página. Em vez de
     rebaixar o fundo (foi assim que apareceu o contraste de 1.04:1), a cor
     da seção passa para este componente, que abre um furo do tamanho da
     abertura da lente. Precisa ser **irmão** do conteúdo, com o conteúdo em
     `relative z-10`: um filho absoluto pinta acima do texto estático do pai.

     **Um nó só, sempre o mesmo.** Ele já teve dois `return` — um `<div>` sem
     máscara e um `motion.div` com — e o `ref` pulava de um para o outro quando
     `useFinePointer()` resolvia. O `IntersectionObserver` monta uma vez e
     continuava observando o nó descartado: como `fine` só vira `true` depois
     da montagem e a seção nasce fora da tela, a única leitura que o observer
     chegou a fazer foi `false`, o loop de rAF nunca rodou, o raio ficou em 0
     e o furo nunca abriu. Quem troca é o `style`, não o elemento. Vale para
     qualquer componente aqui que combine `ref` observado com um portão de
     ponteiro fino.

5. **`components/three/`** — as duas cenas 3D: a superfície do hero e a lente.

### O header (`components/Nav.tsx`)

Marca e nome à esquerda, o relógio de São Paulo no centro, os dois perfis, o
tema e o único botão à direita. Sem índice de seções: a página tem dois blocos
e se resolve rolando — um menu para dois destinos é mobília.

- **A barra é de borda a borda, não uma cápsula flutuante.** A cápsula anterior
  era um objeto a mais pousado sobre a página. A régua de ponta a ponta é a
  mesma linha que já separa as seções, só que fixa.
- **O avanço da leitura é essa régua.** Era um `ScrollProgress` próprio, fixo no
  topo em `z-[60]`, disputando 1px com a borda da barra — o componente não
  existe mais. Sendo a própria borda que avança, são um elemento só.
- **O relógio não é enfeite.** O único dado que falta a quem chega é se tem
  alguém do outro lado agora. Ele começa vazio e só preenche depois de montar:
  o servidor renderiza no fuso dele e o cliente no de São Paulo, e a diferença
  seria erro de hidratação. `tnum` segura a largura.
- O nome recolhe na rolagem por `max-width`, não por `display` — `display` não
  anima. O `sr-only` por baixo mantém o nome no documento nos dois estados.
- A laje que desfoca tem o mesmo cuidado de sempre: quem anima é a **opacidade
  dela inteira**, com o `backdrop-filter` sempre declarado.

### Sistema de tema

Tokens em `app/globals.css` dentro de `@theme`. **Os valores padrão são os do tema
escuro**; a classe `.light` sobrescreve. Nomes seguem o namespace do Tailwind v4, então
`--color-fg-muted` gera `text-fg-muted`, `--text-h2` gera `text-h2`, `--ease-out-expo`
gera `ease-out-expo`. Use as classes geradas, não `var()` em valor arbitrário.

**Cada token tem um contrato de contraste declarado em comentário e validado por
`npm run check:contrast`.** Rode isso depois de qualquer mudança de cor — o script
verifica os dois temas e sai com código 1 se algum piso for violado. Ele já pegou
bordas de botão a 1.94:1 e seções "rebaixadas" a 1.04:1 que passavam despercebidas.

**São duas superfícies, e todo token de texto e traço é medido contra as duas:**
`--color-bg` e `--color-sunken`. A Trajetória roda inteira sobre a laje rebaixada,
onde o fundo sobe e o piso cai junto — enquanto a validação olhava só para o fundo,
o label mono dessa seção passava no script com 4.88:1 e chegava na tela com 4.28:1.
Corolário: **uma seção não pode pintar a laje com alfa.** `bg-sunken/80` faz a
superfície renderizada não ser a que o script valida, e o piso vira ficção.

#### A marca

O motivo é **um só e se repete em quatro escalas**: o bloco numa grade. Ele é o
ladrilho da superfície do hero, a malha da lente sob o cursor, a classe
`.lattice` como textura de fundo, e as quatro torres do `Mark` no favicon e no
OG. Antes de inventar um enfeite novo, veja se o bloco já resolve.

E o gesto também é um só: **a crista levanta o bloco e acende o violeta**. Vale
para os mil ladrilhos do hero, para o abaulamento da lente e para os nove blocos
da marca. Destaque aqui é consequência de movimento, não pintura.

Os dois arquivos `app/icon.tsx` e `app/opengraph-image.tsx` geram PNG por
`next/og`. **Não carregue fonte por `fetch` neles** — a Space Grotesk só viria
da rede durante o build, e um card bonito não vale um build que quebra offline.

#### A regra do destaque

O destaque é **um violeta elétrico, e ele é marca-texto**: existe para ser visto,
não para acompanhar. `#5341e8` — matiz 246 em HSL, 279 em OKLCH, chroma 0.238.
**Todo destaque do site mora neste matiz**, e a única coisa que muda entre os
papéis é a luminância.

O site já teve dois antecessores: um lime de marca-texto e um índigo escuro
amostrado da tela de boot do PlayStation 2. O índigo saiu junto com o hero que o
justificava — sem aquela cena, ele era só um azul apagado. O que sobrou da
história não é a referência, é a **restrição**, e ela é o que define o valor:

- branco sobre o preenchimento, piso 6:1 → o violeta não pode ser mais claro;
- o preenchimento contra o fundo, piso 3:1 → e não pode ser mais escuro.

Hoje ele marca 6.38:1 e 3.16:1. Os dois contratos se empurram, a faixa entre eles
é estreita, e é ela que decide a chroma: subir mais a saturação derruba um dos
dois lados. **Não escolha esta cor no olho — mova o valor e rode o script.**

| token | escuro | claro | usar em |
| --- | --- | --- | --- |
| `--color-accent` | violeta | violeta | preenchimento (botão), sempre com `text-accent-ink` |
| `--color-accent-ink` | branco | branco | o único texto que assenta sobre o preenchimento |
| `--color-accent-text` | violeta claro | violeta escuro | destaque como texto |
| `--color-accent-line` | violeta claro | violeta | traço de 1px, ponto, borda de hover |
| `--color-emph-*` | texto violeta claro | branco sobre marca violeta | a classe `.emph` |

O preenchimento é o **único papel que atravessa os dois temas sem mudar de valor**.
Texto sobre fundo escuro precisa ser claro e texto sobre papel precisa ser escuro —
essa é a única restrição que a cor não negocia, e é por isso que `accent-text` tem
dois valores. Não são duas cores: é o mesmo matiz na luminância que cada superfície
exige.

**O preço está no contraste da tinta, e ele é real.** A escada foi lime 16.8:1 →
gelo 9.6:1 → índigo 6.2:1 → violeta 6.38:1, e o piso do script caiu junto, de 12
para 9 para **6**. Luminância média não dá 9:1 com nada — nem com tinta, nem com
papel — e uma cor marcante é de luminância média por definição. 6:1 fica acima de
AA para qualquer tamanho e de AAA para texto grande; o rótulo do botão é o único
texto que assenta ali. A tinta é **branco puro**, que vale 0.9 de contraste em
cima do `--color-fg`.

O outro lado da tenaz é **`--color-accent` contra `--color-bg`, piso 3**. O
preenchimento também é uma *superfície* — um botão que não se destaca do fundo é um
retângulo invisível com texto dentro. É esse piso que impede escurecer o violeta
para ganhar contraste de tinta: em `#2f3f9e` a tinta subiria para 9:1 e o botão
sumiria no escuro.

`.emph` é o realce de marca: mesma marcação, dois tratamentos. No escuro vira texto
violeta claro; no claro, branco sobre uma marca violeta — o marca-texto passado na
folha, que é o papel que esta cor tem no site. Use com parcimônia — hoje só em
"na mão." no hero.

**A marca é uma camada atrás do texto (`::before` com `z-index: -1`), não o
`background` do inline.** O fundo de um inline cobre a caixa de conteúdo inteira da
fonte, bem mais alta que as letras num display, então era preciso recortá-la com
paradas de gradiente — e com `leading-[0.85]` no h1 as duas exigências não cabiam
juntas: parada em 16% cortava o til de "na mão.", parada em 12% cabia o til e a
faixa passava por cima da cedilha de "operação", na linha de cima. Nenhum valor
resolve os dois. Em português, com essa entrelinha, a faixa que cabe o acento
**precisa** invadir a linha anterior — o que estava errado era a ordem de pintura.
Atrás do texto, ela invade sem consequência.

A altura da faixa, porém, ainda era a caixa inteira, e uma laje dessa altura com
uma cor saturada briga com o título em vez de marcá-lo. Hoje ela é `top: 0.12em`
(a altura do til de "na mão." com folga) e `bottom: 0.17em` (poda a descendente
vazia). O que sobra é um traço de marca-texto: um pouco acima das maiúsculas, um
pouco abaixo da base.

Os tokens `--field-base` / `--field-accent` / `--field-glow` (a superfície do hero),
`--field-veil` / `--field-veil-soft` (a névoa de ambiente em CSS) e `--lens-base` /
`--lens-accent` (reticulado da lente) ficam fora do `@theme` — são lidos por JS ou
entram em `color-mix`, e nenhum deles vira utilitário.

`--field-base` é o ladrilho **em repouso** e `--field-accent` é o ladrilho **na
crista**, e a relação entre os dois inverte com o tema. No escuro a crista é luz:
quase branca, com o material em blending aditivo, e o que se vê é o brilho. No
papel a crista é tinta: o repouso é um cinza-violeta que mal se separa da folha e
a onda pinta violeta cheio por cima. Trocar um pelo outro entre os temas não é
ajuste de gosto — é o que mantém a mesma cena legível nas duas superfícies.

`--field-glow` é o halo que segue o ponteiro (só no escuro) e a base da névoa de
ambiente; `--field-veil*` é a força dessa névoa, que é um token justamente porque
não pode ser a mesma nos dois temas: sobre papel, a mesma opacidade vira uma
mancha lavanda que lê como gradiente de CSS. A lente pede mais peso que a
superfície: é traço de 1px visto por um recorte pequeno.

**Aqui o contrato do script não prova nada.** Estes são a cor de *entrada* do
shader; o que chega na tela passa por alfa de repouso (~0.14), blending e névoa.
O piso no script é sanidade — **quem decide é o screenshot**, nos dois temas.

### Animações

Curvas e variants compartilhadas em `lib/motion.ts` (`EASE`, `fadeUp`, `maskUp`,
`stagger`, `viewport`). Prefira reusar a compor variants novas por componente.

**Dois `opacity` nunca no mesmo nó.** O elemento que carrega a variant de entrada
(`fadeUp`) e o que carrega qualquer outra opacidade — realce de hover, densidade
fixa em `style` — **não podem ser o mesmo**: os dois escrevem a mesma propriedade e
o Framer ganha. Já custou duas vezes, na lista de projetos (o irmão sob o cursor não
apagava os outros) e na placa dessa lista, onde a densidade por célula vinha de
`style={{ opacity }}` no nó que animava a entrada: toda célula terminava em 1 e a
composição chapava. O pai anima, o filho carrega a opacidade estática.

**`backdrop-filter` não interpola de `none` para `blur()`.** A barra fixa só
desfoca depois de rolar: quem anima é a opacidade da laje inteira, com o blur
sempre declarado, e não cada propriedade separada. Transicionando o filtro, o
desfoque entrava de estalo no meio de uma transição suave de cor.

**Nunca coloque `transform` ou `opacity` numa transition CSS global.** O Framer Motion
escreve as duas inline a cada frame e uma transition do browser por cima trava a
animação. A regra global em `globals.css` cobre só cor/borda/fill.

### O ponteiro (`lib/pointer.ts`)

Uma fonte só para posição e estado do ponteiro, com os listeners de janela
contados por referência — por mais consumidores que existam, há **um** conjunto
de listeners. O anel do cursor e a abertura da lente são a mesma coisa na tela;
duas leituras independentes do mesmo evento saem de sincronia no primeiro frame
em que uma re-renderiza e a outra não.

- `pointerPosition` é um objeto **mutável**, lido uma vez por frame dentro de um
  loop de render. Virar estado de React daria um re-render por movimento do mouse.
- `usePointerState()` (`useSyncExternalStore`) entrega só o estado discreto:
  `hovering`, `label`, `pressed`, `inside`.
- `useFinePointer()` é o portão de tudo que é gesto de mouse: cursor e lente só
  existem em ponteiro fino, com hover e sem `prefers-reduced-motion`.

`lib/lens.ts` guarda as medidas da abertura (`apertureFor`) e `lensFocus`, a
posição já amortecida que o `Lattice` publica a cada frame. Quem precisa recortar
algo no mesmo lugar lê dali — refazer o amortecimento no consumidor daria dois
valores por frame, e um furo que não coincide com o desenho é pior que nenhum.

### Three.js (`components/three/`)

São **duas** cenas, e elas nunca dividem a tela. A superfície do hero é peça de
abertura e dura uma tela; da Trajetória para baixo quem manda é o texto, e um
fundo animado permanente competiria com ele a leitura inteira — por isso o 3D
deixa de ser cenário e vira gesto. As opacidades das duas camadas estão calibradas para a
troca acontecer com folga (cena zerada em ~0.6vh, lente entrando em ~0.62vh):
**se mexer numa, confira a outra**.

**O hero é uma superfície, não uma cena.** Em repouso é uma malha de ladrilhos
que quase não se vê; cada movimento do ponteiro escreve uma onda que atravessa
ela inteira. O que o visitante vê na primeira tela não é uma animação rodando, é
a própria mão dele. Mora dentro do `<section>` do Hero, não atrás da página.

A versão anterior era o oposto: a tela de boot do PlayStation 2, com torres
girando, névoa volumétrica e três cometas. Era **cena** — tinha assunto próprio,
pedia para ser assistida e disputava o hero com o título. O que ficou daquilo é
só o bloco numa grade; o resto saiu com ela, cometas inclusive. Não volte com uma
peça que se assiste: aqui o fundo é um instrumento.

- `FieldCanvas` — só no cliente (`dynamic` com `ssr: false`). Concentra as
  proteções: WebGL, `prefers-reduced-motion`, célula maior no mobile,
  `IntersectionObserver` que para o loop quando a seção sai da tela e
  `visibilitychange`. A posição do ponteiro é convertida contra o retângulo da
  **seção**, não contra a janela: o hero sobe com a rolagem e a onda seguiria
  deslocada do cursor.
- **Sem WebGL, ou com movimento reduzido, não existe canvas nenhum** — entra uma
  textura parada em CSS com o mesmo passo. O caminho antigo mantinha o canvas
  vivo em `frameloop="demand"` e falhava duas vezes: congelava no primeiro
  desenho, feito antes de o canvas ter o tamanho final (sobrava um punhado de
  ladrilhos gigantes no meio da tela), e uma troca de tema não repintava nada,
  porque ninguém pedia quadro novo. **Uma cena que não anima não precisa de um
  renderizador.**
- `Field` — um `InstancedBufferGeometry` (uma draw call) com ~700 ladrilhos. O
  quadro escreve **só uniforms**: dez `vec4` de emissor, o ponteiro e o tempo.
  Recompor matriz por instância, como a versão das torres fazia com 56 blocos,
  não escala para este número.
- A câmera olha **de frente** — sem ângulo e sem horizonte. Qualquer inclinação
  transformaria a superfície em chão, e chão pede sombra, escala e perspectiva
  que esta malha não tem.

Nove decisões fazem isso ser uma superfície viva e não um protetor de tela:

1. **A onda é calculada, não simulada.** Não há buffer de alturas nem ping-pong
   de textura: cada emissor é `vec4(x, y, nascimento, força)` e o vertex shader
   avalia o anel a partir da idade — gaussiana caminhando para fora, vezes o
   cosseno das cristas, vezes a queda exponencial da vida. Sem estado, o desenho
   é idêntico em qualquer framerate, e um ladrilho novo que entra por resize já
   nasce na fase certa da onda que está passando.
2. **A crista faz as duas coisas**: levanta o ladrilho (escala + z na direção da
   câmera) e acende o violeta. Nunca uma sem a outra — é o que faz a cor parecer
   consequência do movimento. E a faixa do realce é **estreita e colada na
   escala**: com o acendimento só no topo da faixa sobra um estado intermediário,
   ladrilho grande e apagado, que na tela lê como quadrado sujo.
3. **O emissor sai por distância percorrida, não por tempo.** Por tempo, o gesto
   lento cobre o campo de anéis e o rápido sai picotado. Por distância o rastro
   tem a mesma densidade em qualquer velocidade, e a força vem de quanto se andou
   entre um emissor e o outro — que é o que dá peso ao gesto rápido.
4. **O poço do ponteiro é contínuo.** Além dos anéis, o campo levanta sob a mão
   parada. Sem ele a malha só responde a velocidade e o ponteiro parado não
   existe: a interface morre entre um gesto e outro.
5. **Três fontes de onda, e só uma é automática.** O golpe de abertura (uma vez,
   meio segundo depois do primeiro quadro, enquanto o título ainda se revela — a
   primeira impressão não pode depender de o visitante ter movido o mouse); o
   gesto (rastro e clique); e o pulso de ocioso. O pulso **espera o gesto
   terminar**: sorteado no meio de um movimento, ele não lê como vida, lê como
   ruído em cima do que a pessoa está fazendo. Ele existe pelo toque — no celular
   não há ponteiro, e um campo que só responde ao mouse seria um retângulo vazio
   em metade das visitas.
6. **O blending muda com o tema.** Aditivo no escuro, onde a crista é luz e o que
   se vê é a soma; normal no papel, onde ela é tinta. Somar luz sobre papel
   branco não produz nada — é a mesma razão pela qual `--field-accent` é quase
   branco num tema e violeta escuro no outro.
7. **O repouso não é uniforme.** Cada ladrilho carrega um peso próprio sorteado
   uma vez (`aSeed`). Mil quadrados no mesmo alfa leem como textura de CSS; com a
   variação leem como material. A crista ignora o sorteio: a onda precisa chegar
   inteira em todo mundo.
8. **A célula é medida em pixels, não em unidades de mundo.** O passo sai de
   `cell / size.height * viewport.height`, senão a malha engrossa no monitor
   grande e vira poeira no pequeno. Mudou o viewport, a geometria é reconstruída
   — e a antiga tem de ser descartada (`geometry.dispose()`).
9. **`depthWrite: false` e `transparent`.** São ladrilhos translúcidos que se
   somam; com escrita de profundidade, um ladrilho levantado recortaria o vizinho
   e a onda ganharia uma borda dura que ela não tem.

**A lente** — o reticulado que existe atrás da página inteira e só aparece dentro
do furo que o cursor abre:

- `LensCanvas` — camada fixa em `z-0`, atrás do `<main>`. Liga depois do hero e
  para o render loop com a aba em segundo plano.
- `Lattice` — três planos de reticulado em profundidades diferentes, num único
  `LineSegments` (uma draw call). Cada linha é subdividida célula a célula: um
  segmento de ponta a ponta ficaria reto sob o abaulamento, que acontece no vértice.
- **O recorte é no fragment shader, não em CSS.** `mask-image` animado repinta a
  camada inteira a cada frame; `gl_FragCoord` contra a posição do ponteiro é de graça.
  Lembre que `gl_FragCoord` está em pixels de framebuffer (multiplique por `dpr`) e
  conta de baixo para cima.
- A largura do abaulamento acompanha o raio da abertura (`uFocus`). É a mesma lente
  que abre o furo e amplia o que está dentro dele; com largura fixa, crescer a
  abertura só revelaria mais reticulado reto.
- **O r3f não guarda o objeto que você passa em `uniforms`** — ele copia os valores
  para dentro do material. Mutar o objeto do `useMemo` não chega na GPU, e o sintoma
  é um shader que compila, roda e simplesmente ignora o cursor. Escreva sempre em
  `material.current.uniforms`, com uma ref no `<shaderMaterial>`.
- O violeta fica só na crista do abaulamento, não no furo inteiro: a regra do destaque
  vale aqui também.

### Acessibilidade

- Texto animado caractere/palavra a palavra precisa de um irmão `sr-only` com o texto
  completo, e os fragmentos animados com `aria-hidden`. `aria-label` num `<span>` sem
  role não é anunciado de forma confiável.
- O preflight do Tailwind remove `list-style`, o que faz o VoiceOver descartar a
  semântica de lista. `<ul>`/`<ol>` de conteúdo levam `role="list"`.
- O cursor customizado só liga em ponteiro fino sem `prefers-reduced-motion`, e só
  esconde o cursor nativo depois de montar. Qualquer elemento pode pedir um
  rótulo com `data-cursor="Abrir"`: o anel vira um disco violeta com a palavra
  dentro. É por isso que não existe legenda solta do tipo "clique para abrir"
  na página — quem diz o que o clique faz é o cursor. Como é só ponteiro fino,
  **o rótulo nunca pode ser a única pista** de uma ação.
- A lente passa pelo mesmo portão e é puramente decorativa (`aria-hidden`). No
  toque e com movimento reduzido ela simplesmente não monta — nenhuma informação
  do site depende de vê-la, e a seção rebaixada continua com a laje inteira.

### Verificação visual

Build e lint passando não provam que a tela está certa — duas rodadas de bugs de
contraste passaram por eles.

**Um fundo que reage ao ponteiro não se verifica com um screenshot parado.** O
Playwright move o mouse de verdade (`page.mouse.move` em passos curtos, com
`waitForTimeout(16)` entre eles) e clica — é assim que se vê o rastro, o poço e o
pulso. Um único `screenshot()` depois do load só mostra a malha em repouso, que é
justamente o estado em que nenhum bug de onda aparece.

Vale a pena capturar quatro estados: repouso, gesto, clique e o golpe de abertura
(screenshot ~1s depois do load). Foi comparando o quadro de abertura com o de
repouso que apareceu o ladrilho "grande e apagado", e foi o teste com
`reducedMotion: "reduce"` que pegou o canvas congelado no primeiro desenho.

Instale o Playwright fora do projeto, num diretório temporário, para não sujar o
`package.json`:

```js
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  colorScheme: "light",      // ou "dark"
})
await page.addInitScript((t) => localStorage.setItem("theme", t), "light")
await page.goto("http://localhost:3000/", { waitUntil: "load" })
await page.waitForTimeout(3500)   // animações de entrada + frames do 3D
```

Cuidados:
- **Sempre confira os dois temas.** Quase todo bug de cor apareceu só em um.
- Confira também `reducedMotion: "reduce"` e uma viewport de celular: são os dois
  caminhos onde o hero troca de implementação, e nenhum dos dois aparece no
  desenvolvimento normal.
- Não use `chrome --headless --virtual-time-budget`: ele nunca termina, porque o
  `requestAnimationFrame` do three.js e o marquee infinito não deixam o tempo virtual
  avançar.
- Se a página sair com fonte serifada e links azuis, o `@import "tailwindcss"` sumiu
  do topo do `globals.css`.

### Configurações

- Path alias `@/*` para a raiz
- Fontes: Space Grotesk (display) e JetBrains Mono (mono) via `next/font/google`
- `cn()` em `lib/utils.ts` para mesclar classes
