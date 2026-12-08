# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão Geral

Portfolio pessoal de João Pedro Arruda, desenvolvedor Fullstack. Next.js 16 (App Router),
React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lenis e WebGL2 cru (sem
three.js).

O site é **tipografia cinética sobre papel**: tinta, papel e um único acento. A peça
é a letra, e ela responde à mão; atrás do nome, no hero, uma malha de ladrilhos em
WebGL ondula com o mesmo gesto. Single-page, em **português e inglês** (`/` e `/en`),
com **quatro temas** (Papel, Tinta, Laranja e Cianotipia, o escondido).

**Pouco texto é regra, não gosto.** O dono pediu um site de bater o olho: cada
seção diz uma coisa. Antes de acrescentar uma frase, veja se ela pode ser um gesto
— e se a informação já aparece em outro lugar (cidade, horário e GitHub já foram
cortados por repetição).

## Comandos

- `npm run dev` — servidor de desenvolvimento em http://localhost:3000
- `npm run build` — build de produção
- `npm start` — servidor de produção
- `npm run lint` — ESLint
- `npm run check:contrast` — valida os contratos de contraste das cores

Não existe suíte de testes. Antes de dar uma tarefa por concluída, rode
`./node_modules/.bin/tsc --noEmit`, `npm run lint`, `npm run check:contrast` e
`npm run build` — e olhe a tela (ver "Verificação visual").

## Arquitetura

### Conteúdo e idiomas

**Todo o texto vive em `data/site.ts`, nas duas línguas.** Projetos, trajetória,
serviços e os textos soltos (`copy.pt` / `copy.en`). Os componentes não têm copy
própria: recebem `locale` e leem `copy[locale]`. Para mudar uma frase, mude o
arquivo de dados.

Os projetos foram escritos a partir dos READMEs dos repositórios públicos do
GitHub (7Cass). Se um repositório mudar, o texto não muda sozinho.

**Duas raízes, uma por língua.** `app/(pt)/layout.tsx` e `app/(en)/layout.tsx` são
root layouts separados porque o `lang` do `<html>` precisa estar certo no HTML
servido, não corrigido por JS. Os dois montam `components/Shell.tsx` (fontes,
`<html>`, cursor, Lenis, a placa de troca de idioma). A página é a mesma
(`components/Home.tsx`) com `locale` diferente.

Consequência: trocar de língua é navegação de verdade (recarrega). Em vez de
esconder isso, `LangSwitch` transforma em gesto — uma placa laranja sobe com o
código da língua, a página troca por baixo, e a placa sai na página nova. A
saída depende de `WipeScript`, no `<head>`, marcar o `<html>` antes da primeira
pintura; e a placa (`Wipe`) é renderizada no servidor direto no `<body>` — um
portal só existiria depois da hidratação, e um `fixed` dentro do header (que anda
por transform) ficaria preso a ele.

### Seções

`Header` fixo, e no `<main>`: Hero → faixa (`VelocityMarquee`) → Sobre → Trabalhos →
Trajetória → Contato (com o rodapé dentro). Uma seção por arquivo em
`components/sections/`. Não há seção de serviços: a faixa diz o que eu faço.

- **Hero**: o nome, a superfície (`HeroSurface`) atrás e três etiquetas.
- **Sobre**: uma frase, o manifesto que se desdobra. Sem ficha nem biografia.
- **Trabalhos**: índice de nomes gigantes; aberta, a ficha é uma frase, a stack e
  os links.
- **Trajetória**: período, cargo, empresa.
- **Contato**: a frase cinética, o e-mail, copiar, e o rodapé de uma linha (o único
  lugar com GitHub e LinkedIn).

O nome no header só entra depois que o do hero sai da tela (no topo seriam dois
nomes empilhados), e só de `sm` para cima — no celular ele empurrava o "EN" para
fora.

### Tipografia

Três famílias, via `next/font/google`, declaradas em `components/Shell.tsx`:

- **Anybody** (`font-display`) — títulos. É a fonte variável com a maior faixa de
  largura do Google Fonts: `wdth` 50–150, `wght` 100–900. É ela que se mexe.
- **Geist** (`font-sans`) — corpo. Limpa, para o texto longo não competir.
- **Martian Mono** (`font-mono`) — etiquetas, sempre `text-micro uppercase` com
  tracking. Também tem eixo de largura.

As variáveis do next/font ficam no `<html>` e o `@theme inline` do `globals.css`
escreve a referência direto no utilitário.

**Eixos como utilitários:** `wdth-*` e `wght-*` escrevem `--wdth`/`--wght`, e a
classe `.vf` monta o `font-variation-settings` com uma transição de 0.7s. É isso
que deixa `group-hover:wdth-118` animar sozinho, sem repetir o outro eixo. Use
`.vf` + os utilitários; não escreva `font-variation-settings` à mão em classe.

### As três peças cinéticas (`components/kinetic/`)

**`TypeField`** — letras que incham na direção da mão. É a assinatura do site: o
nome no hero e o "VAMOS CONVERSAR?" no contato. Perto do ponteiro a letra alarga e
engorda, longe ela comprime e afina, e a **soma é conservada por linha** — a linha
não muda de comprimento. Decisões que seguram isso (estão no comentário do
arquivo, não as desfaça sem ler):

1. A influência é calculada contra a **posição de repouso** de cada letra, medida
   por `offset*` depois do ajuste. Medir a posição viva realimenta o cálculo e a
   linha treme; medir por `getBoundingClientRect` durante a entrada mede onde a
   letra está passando (ela sobe por transform), não onde ela mora.
2. A conservação é por média, e o resto vira um **viés por linha corrigido por
   medida**: uma leitura de largura por linha no começo do quadro, antes de
   qualquer escrita.
3. **Sem mouse, um foco virtual passeia** pelas linhas. No celular o nome respira
   sozinho — senão metade das visitas nunca veria o efeito.
4. **Cada linha ocupa a largura inteira**: a fonte é medida a 100px e escalada. Antes
   disso (SSR) entra uma estimativa em `cqw`.
5. **`transition-none` nas três camadas** (linha, miolo, letra). O ajuste escreve o
   tamanho e mede no mesmo instante; com qualquer transição ativa a medida lê o
   valor antigo. Foi a regra de movimento reduzido (que liga 0.01ms de transição
   em tudo) que mostrou isso: o nome saía fora de escala só nesse modo.
6. **A entrada é disparada pelo host, não por letra.** A letra nasce escondida numa
   linha com `overflow: hidden`, e o IntersectionObserver trata elemento recortado
   por ancestral como fora da tela — um `whileInView` por letra nunca dispara. Foi
   assim que o título do contato ficou invisível.

7. **A caixa de cada letra tem espaço para o acento** (`pt-[0.25em]` com margem
   negativa igual). O til sai da caixa quando a letra muda de largura, e o que é
   pintado fora da caixa nem sempre é repintado — ficava um traço fantasma acima
   do "Ã".

`intensity` (0–1) escala o ganho dos eixos. Linha curta pede menos: com três
letras o clamp engole a conservação e a linha não fecha a largura (a 404 usa 0.45).

No hero há **duas composições** (`nameLines` e `nameLinesNarrow`), uma escondida por
CSS: no celular "JOÃO PEDRO" numa linha só sai pequeno demais. Trocar por media
query em JS faria a composição pular depois da hidratação. A escondida está em
`display: none` — fora da árvore de acessibilidade, e com o loop parado porque o
observer nunca a vê.

**`UnfoldText`** — o manifesto do Sobre. Cada palavra nasce comprimida e fina e abre
com a rolagem. Para o parágrafo não refluir, cada palavra **reserva o próprio
lugar** com uma cópia invisível no desenho final, e a animada corre por cima,
presa à esquerda. Os dois eixos só crescem, então a animada nunca passa da
reservada.

**`VelocityMarquee`** — a faixa entre o hero e o Sobre. A velocidade da rolagem soma à
dela, a direção acompanha o sentido, e as letras esticam no eixo de largura. A
posição é em **porcentagem** da trilha (duas cópias, laço em 0–50%): com a largura
das letras mudando a cada quadro, um laço em pixels pularia na emenda.

### A superfície do hero (`components/field/`)

A malha de ladrilhos atrás do nome: cada movimento do ponteiro escreve uma onda,
o clique bate um pulso forte, e a crista levanta o ladrilho e acende o sinal — as
duas coisas juntas, ou a cor parece pintura. Volta do design antigo (que usava
react-three-fiber e era pesado), agora em **WebGL2 cru, sem three.js**:

- `HeroSurface.tsx` é o invólucro, o único pedaço no bundle da página. O motor
  (`engine.ts`) só é baixado quando o hero está na tela **e** a página ficou ociosa.
- Por baixo, sempre, a mesma malha em CSS (um ponto por célula): é o que o servidor
  manda, o que aparece antes do canvas, e o que fica com movimento reduzido,
  economia de dados, sem WebGL2, contexto perdido, ou aparelho lento (o motor mede
  os primeiros quadros, cai para DPR 1 e célula maior, e desiste se ainda passar de
  22ms).
- As ondas são **calculadas no vertex shader** a partir de até 10 emissores
  (x, y, nascimento, força): sem estado, sem buffer de altura, igual em qualquer
  framerate.
- Cores lidas de `--color-ink` e `--color-signal` no `<html>`, de novo a cada troca
  de tema (MutationObserver). Só hex ou `rgb()`.
- A célula é a variável `--cell` no host (44px; 56px abaixo de `md`), lida pelo CSS e
  pelo motor — uma fonte só, sem pulo de hidratação.
- No toque, o ripple é no `pointerup` sem `pointercancel` antes: `pointerdown`
  sozinho também dispara quando a pessoa começa a rolar.
- A malha é textura: repouso em ~16% de opacidade, o sinal só onde a mão passa. O
  nome manda.

A 404 reusa a mesma superfície.

### Primitivas (`components/ui/`)

- `Roll` — rótulo que vira letra a letra no hover/foco do `group` em volta. Usado
  em todo link de texto.
- `SectionLabel` — `(01) Sobre ———`. A única forma de título pequeno do site, e é o
  `<h2>` da seção (o índice é `aria-hidden`). `count` põe o número de itens em
  sobrescrito.
- `Magnetic` — puxa o filho na direção do cursor (só mouse).

### Cor e temas (`app/globals.css`, `lib/themes.ts`, `lib/theme.ts`)

Cores por **papel**, não por valor. O `@theme` é o tema Papel; os outros são blocos
`[data-theme="…"]` que trocam os valores das mesmas variáveis. Como o Tailwind
escreve `var(--color-*)` em cada utilitário, nenhum componente sabe que tema existe.

| token | papel |
| --- | --- |
| `paper` | fundo |
| `paper-deep` | painel aberto de um projeto |
| `ink` / `ink-soft` / `ink-faint` | texto principal / corpo / etiqueta mono |
| `rule` / `rule-strong` | divisória decorativa / borda de controle |
| `signal` | o acento. **Superfície, não texto**: contato, hover das linhas de trabalho, quadrados |
| `signal-text` | o acento escurecido/clareado até passar 4.5 — acento como texto pequeno |
| `signal-ink` | texto sobre o acento |

| tema | papel | sinal | nota |
| --- | --- | --- | --- |
| `paper` (Papel) | `#eeebe3` | laranja `#ff4a14` | o padrão |
| `ink` (Tinta) | `#151412` | o mesmo laranja | escuro quente, não preto puro |
| `signal` (Laranja) | `#ff7a3a` | **preto** | o papel já é laranja, então o acento vira a tinta — e o contato vira a página preta |
| `blueprint` (Cianotipia) | `#1d3f9e` | amarelo `#ffd23f` | escondido: só aparece no seletor depois do código Konami |

**Regras que os temas impõem:**

- Sobre `bg-signal`, tudo é `signal-ink` — nunca `ink`. Em Tinta a tinta é clara e
  some no laranja; em Laranja o sinal é preto. O contato e o hover das linhas de
  trabalho seguem isso, inclusive `outline` de foco e `selection`.
- O laranja do Papel é ~2.9:1 sobre o papel: texto pequeno em acento usa
  `signal-text`.
- O tema é só o atributo `data-theme` do `<html>` (Papel = sem atributo). Ele é a
  fonte da verdade: `useTheme()` lê o atributo, o meta `theme-color` é escrito a
  partir dele. Nada de estado de React paralelo.
- **O script do `<head>` (`headScript`) mora em `lib/themes.ts`, que não é
  `"use client"`.** Uma constante exportada de um módulo `"use client"` chega a um
  componente de servidor como *referência de cliente*, não como valor: o script
  inline virava código inválido e a segunda navegação hidratava com o `<head>` fora
  do lugar (erro #418). Foi bissectado. É também por isso que tema e troca de
  língua dividem **um** script só.
- A troca usa View Transitions: a página nova entra recortada num **losango** que
  cresce do clique (o quadrado do site girado 45°). O CSS só desliga o fade padrão;
  o recorte é JS, que sabe de onde veio o clique. Sem a API, ou com movimento
  reduzido, a troca é instantânea.
- O grão de papel tem `--grain-blend`/`--grain-opacity`/`--grain-filter` por tema
  (multiply não faz nada sobre fundo escuro).

**O acento aparece em pouco lugar, e é isso que faz ele funcionar:** o quadrado do
header, os separadores da faixa, a crista da malha, o hover das linhas de trabalho,
a palavra "mão" no manifesto, e a seção de contato inteira.

**Cada cor tem um contrato validado em todos os temas por `npm run
check:contrast`.** O script lê o `@theme` e cada bloco `[data-theme]` (o que um tema
não declara, herda do Papel — como no browser) e mede cada papel contra a
superfície onde ele aparece. Os pisos são os mesmos para todos os temas, então são
os que o papel laranja consegue cumprir (tinta ≥ 7, corpo ≥ 6, etiqueta ≥ 4.5); o
Papel passa muito acima. Mudou uma cor ou criou um tema, rode o script. As amostras
do seletor e o `theme-color` repetem papel e sinal em `SWATCH` (`lib/themes.ts`).

O `app/opengraph-image.tsx` e o `app/icon.tsx` repetem as cores do Papel à mão
(next/og não lê variável de CSS) — se o `globals.css` mudar, mude lá também. **Não
carregue fonte por `fetch`** no card nem no ícone: a fonte só viria da rede no
build, e o build quebraria offline.

### Easter eggs (`components/eggs/`)

Nenhum deles intercepta o que a navegação usa: teclas sem `preventDefault`, um
evento próprio do header, a visibilidade da aba. O que anunciam vai para uma região
viva (o "toast" no canto).

- **Konami** (↑ ↑ ↓ ↓ ← → ← → B A): destrava e aplica a Cianotipia. O destrave fica
  no `localStorage`; a amostra entra no seletor girando.
- **Console**: um recado com o link do repositório e um `jp` global
  (`jp.theme("ink")`, `jp.hire()`).
- **O quadrado**: cada clique seguido no quadrado do header gira mais um quarto de
  volta e incha; no sétimo, ele estoura (`burst.ts`, um canvas 2D criado na hora e
  removido no fim). Com movimento reduzido, só o recado. O link continua indo para o
  topo, e não tem etiqueta de cursor — ela cobriria o quadrado girando.
- **Aba**: saindo da aba, o título chama de volta.
- **404 cinética** (`app/global-not-found.tsx` + `components/NotFound.tsx`): o "404"
  num `TypeField` com a malha atrás, bilíngue (a 404 não sabe de qual raiz veio).
  Como o site tem duas raízes, não há layout comum para uma `not-found`: é a 404
  global, ligada por `experimental.globalNotFound` no `next.config.ts`.

### Movimento

Curvas e variants em `lib/motion.ts` (`EASE`, `fadeUp`, `maskUp`, `stagger`,
`viewport`).

- **Dois `opacity` nunca no mesmo nó.** Na lista de trabalhos quem anima a entrada é
  o `<li>` e quem recua no hover das vizinhas é o `<div>` de dentro.
- **Nunca `transform`/`opacity` em transição CSS global** — o Framer escreve os dois
  inline a cada frame.
- `MotionConfig reducedMotion="user"` (`components/Motion.tsx`) corta transform no
  Framer todo. O `TypeField` e a faixa param os loops; o Lenis não liga; a malha do
  hero fica na grade parada em CSS; a troca de tema é instantânea; o estouro do
  quadrado não desenha.
- **Sem GSAP, de propósito.** Tudo que é ligado à rolagem (manifesto, faixa, recorte
  do contato, régua do header) é `useScroll` do Framer. Um segundo motor escrevendo
  `transform` nos mesmos nós brigaria com o primeiro.
- O contato entra **recortado** (`clip-path: inset(... round ...)`) e abre até a
  borda conforme sobe — recorte e não tamanho, para nada refluir.
- `lib/pointer.ts` é a fonte única do ponteiro: posição mutável (lida por quadro,
  nunca estado de React), listeners contados por referência, e `useFinePointer()`
  como portão de tudo que é gesto de mouse.

### Cursor

`components/Cursor.tsx`. Um quadrado de tinta; vira anel sobre algo clicável e
etiqueta sobre `data-cursor="Abrir"`. Só em ponteiro fino sem movimento reduzido, e
o nativo só some depois de montar. **O rótulo nunca é a única pista de uma ação**:
ele não existe no toque.

### Acessibilidade

- Texto partido em letras/palavras tem o texto inteiro num `sr-only` e os pedaços
  em `aria-hidden`.
- `<ul>`/`<ol>` de conteúdo levam `role="list"` (o preflight tira o `list-style`).
- As linhas de trabalho são `<button aria-expanded aria-controls>` dentro de `<h3>`.
- "Pular para o conteúdo" é o primeiro foco da página.
- Cada página tem um `<h1>` (o nome; na 404, o número) e cada seção um `<h2>` (a
  `SectionLabel`).
- O seletor de tema é um `role="group"` de botões com `aria-pressed` e o nome do
  tema em `aria-label`; não há palavra na tela, só as amostras. Pelo teclado, o
  losango nasce da amostra (o clique de teclado não tem coordenada).

### Verificação visual

Build e lint passando não provam que a tela está certa. **Um site que reage ao
ponteiro não se verifica com um screenshot parado**: o Playwright move o mouse de
verdade (`page.mouse.move` em passos, `waitForTimeout(16)`), rola com
`page.mouse.wheel` (as entradas são por viewport) e passa o mouse nas linhas.

Instale o Playwright fora do projeto, num diretório temporário. Para a malha em
WebGL, lance o Chromium com `--use-gl=angle --ignore-gpu-blocklist`. Capture: hero
em repouso e com gesto (a malha precisa acender onde o mouse passou), a página
inteira depois de rolar, uma linha de trabalho em hover e aberta, o contato, `/en`,
**os quatro temas** (inclusive um quadro no meio da troca, para ver o losango), o
Konami, os sete cliques no quadrado, uma URL qualquer (404), uma viewport de celular
e `reducedMotion: "reduce"`. **Os dois últimos são os caminhos onde o hero troca de
comportamento** — foi o de movimento reduzido que pegou o nome fora de escala, e o
celular que pegou o nome pequeno demais em duas linhas e o "EN" fora da tela.

Navegue **duas vezes** na mesma aba (`/` → `/` ou `/` → `/en`) e escute
`pageerror`: o erro de hidratação do script do `<head>` só aparecia na segunda
navegação, e de forma intermitente.

Na captura de página inteira, elementos `fixed` (header, placa da troca de
língua) são desenhados relativos à primeira viewport e aparecem no meio da
página. É artefato da captura, não da página — confira no viewport normal.

Ao subir `next start` para testar, confira se não há um servidor antigo na mesma
porta: ele serve o build anterior contra o `.next` novo e devolve 500 nos chunks.

### Configurações

- `experimental.globalNotFound` no `next.config.ts`: é o que liga a 404 global (ver
  "Easter eggs").

- Path alias `@/*` para a raiz
- `cn()` em `lib/utils.ts` para mesclar classes
- `metadataBase` vem de `VERCEL_PROJECT_PRODUCTION_URL` no build (`lib/metadata.ts`);
  fixar um domínio já quebrou o card social uma vez
- `engines.node >= 20.9` no `package.json`: a Vercel do projeto vinha de 2023 com
  Node antigo no painel, e o campo tem precedência sobre ele
