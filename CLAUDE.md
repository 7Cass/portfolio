# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão Geral

Portfolio pessoal de João Pedro Arruda, desenvolvedor Fullstack. Next.js 16 (App Router),
React 19, TypeScript e Tailwind CSS v4 — sem biblioteca de animação, sem fonte baixada.

O site é **um desktop no estilo do Windows XP** (tema Luna), o "JP XP": boot, tela de
boas-vindas, área de trabalho com ícones, janelas que arrastam, barra de tarefas, menu
Iniciar. O conteúdo do portfólio são os apps. Em **português e inglês** (`/` e `/en`),
com **quatro esquemas de cor** (Azul, Verde-oliva, Prateado e Clássico, o escondido).

**Fiel ao XP, com desenho próprio.** Na rodada de fidelidade (dez/2026) o dono autorizou
a bandeira de quatro cores no lugar da marca antiga (o quadrado laranja) e um papel de
parede no espírito da foto da época. O limite: a bandeira é desenhada aqui
(`lib/flag.ts`), o papel de parede é **pintado por código** (`scripts/wallpaper/paint.html`
gera `public/wallpaper.jpg`) — não é a foto —, os ícones são SVG próprios, o sistema
continua se chamando JP XP (nada da palavra "Windows") e não há sons da Microsoft. Os
jogos do XP (Pinball, Campo Minado, Paciência) entram por iframe, hospedados por
terceiros, nunca copiados para cá; as versões próprias (Deploy Pinball, Caça-Bugs,
Klondike) têm regras clássicas e arte daqui — não recrie o visual de um jogo existente.

**Pouco texto é regra, não gosto.** O dono pediu um site de bater o olho. Quase todo
texto é nome de janela, ícone ou botão; antes de acrescentar uma frase, veja se ela
pode ser um gesto (abrir, arrastar, clicar no relógio).

As versões anteriores do site estão nos branches `v1`, `v2` e `redesign/kinetic` — e
aparecem na Lixeira.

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

**Todo o texto vive em `data/site.ts`, nas duas línguas**: projetos, trajetória, versões
antigas (Lixeira) e a copy (`copy.pt` / `copy.en`, tipadas pelo mesmo `Copy`). Os
componentes não têm copy própria: leem `copy[locale]`.

Os projetos foram escritos a partir dos READMEs dos repositórios públicos do GitHub
(7Cass). Se um repositório mudar, o texto não muda sozinho.

**Duas raízes, uma por língua.** `app/(pt)/layout.tsx` e `app/(en)/layout.tsx` são root
layouts separados porque o `lang` do `<html>` precisa estar certo no HTML servido. Os
dois montam `components/Shell.tsx`; a página é `components/Home.tsx` → `xp/Desktop`.

Trocar de língua (o "PT"/"EN" na bandeja, ou o menu Iniciar) é navegação de verdade —
mas as janelas abertas vão junto: `Desktop` guarda a lista no `sessionStorage`
(`SESSION_KEY`) e a página nova restaura. O script do `<head>` marca `restoring` para a
janela padrão não piscar antes.

### O desktop (`components/xp/`)

- `Desktop.tsx` — fases (`boot → welcome → desktop`, e `standby`, `off`, `bsod`), a lista
  de janelas (reducer de `wm.tsx`), o balão da bandeja, o diálogo de desligar. Expõe
  `useDesktop()` (`open`, `dispatch`, `notify`, `setPhase`, `showTurnOff`).
- `wm.tsx` — o gerenciador de janelas puro. Id da janela = app (+ argumento, para
  projeto): abrir o que já está aberto traz para a frente. **O foco é derivado** (maior
  `z` não minimizado), não guardado à parte.
- `Window.tsx` — moldura, arrastar, redimensionar, minimizar/maximizar/fechar, e o menu
  de sistema (ícone da barra de título, clique direito no título; dois cliques no ícone
  fecham). `dialog` no registro deixa só o X (Executar, caixa de erro).
  - Menus soltos (sistema, barra de tarefas) vão por `DesktopPortal` para dentro da
    `.xp-desktop`, não da janela: a janela corta o que vaza.
  - Arrastar escreve `left`/`top` direto no estilo e só manda para o estado no fim.
  - Minimizar **não desmonta** (o prompt e o e-mail guardam o que tinham); a janela fica
    `visibility: hidden`.
  - `x`/`y` nulos = centrada por CSS, igual no servidor e no cliente (sem pulo de
    hidratação). Só vira número quando a pessoa arrasta ou quando o app abre pelo clique.
  - Abaixo de 640px toda janela é maximizada pelo CSS e nada arrasta.
- `apps/` — um app por arquivo, registrados em `apps/registry.tsx` (título, ícone,
  tamanho, componente):
  - **Sobre mim** = Propriedades do Sistema (abre sozinho; é o "olá").
  - **Meus Projetos** = Explorer; selecionar mostra os detalhes no painel azul,
    abrir leva a **projeto** = navegador de época com a página do projeto (links reais
    abrem em aba nova; não há iframe — o GitHub não deixa).
  - **Trajetória** = Gerenciador de Tarefas (o cargo atual "em execução"; finalizar nega;
    "Nova tarefa..." abre o e-mail).
  - **Contato** = "Nova mensagem"; Enviar monta um `mailto:`.
  - **Prompt de comando** — `ajuda`, `sobre`, `projetos`, `contato`, `tema <nome>`,
    `cls`, `sair`; `format c:` dá tela azul.
  - **Propriedades de Vídeo** — os esquemas de cor (clique direito na área de trabalho
    → Propriedades).
  - **Lixeira** — as versões antigas, cada uma um link para o branch.
  - **Os jogos do XP por iframe** (`Embedded.tsx`): Pinball (`pinball`, a versão
    WebAssembly de `pinball.alula.me`; o endereço antigo no GitHub Pages redireciona
    para `http://` e o navegador bloqueia num site `https`), Campo Minado (`mines`, o do
    98.js) e Paciência (`solitaire`, o Klondike do `0xe1f.github.io`). Nada desses
    jogos mora aqui; o iframe só existe com a janela aberta (o jogo só baixa quando
    alguém abre). O Pinball é recortado (`crop`) para esconder a moldura da página de
    lá e escala no celular; os outros ocupam a janela. Clique num iframe não chega como
    `pointerdown`: com a janela atrás, uma película transparente cobre o jogo e o
    primeiro clique a traz para a frente. Sem rede, a janela fica em branco. Com o foco
    dentro do iframe, os atalhos do site (Ctrl+Esc) não chegam: é do iframe.
  - **Caça-Bugs** (`bughunt`) — o campo minado próprio, com tema de dev (bugs, marca de
    breakpoint). `bughunt/engine.ts` é o jogo sem React (primeiro clique nunca perde;
    acorde no número aberto). A janela acerta o tamanho pelo tabuleiro; no celular a
    casa é do tamanho que couber. Nível, marcas e recordes no `localStorage`
    (`xp-bughunt-*`).
  - **Klondike** (`klondike`) — a paciência própria, baralho desenhado em
    `klondike/cards.tsx` (verso com a bandeira). `klondike/engine.ts` é o jogo sem
    React (estado imutável; desfazer é a pilha dos anteriores; pontuação padrão do
    Klondike). Arrastar, dois cliques sobe para a fundação, clique direito sobe tudo.
  - **Deploy Pinball** (`deploy`) — a mesa própria, que funciona offline:
    `apps/pinball/engine.ts` é o jogo inteiro sem React (física em passos
    de 1/480 s, regras, desenho); `font.ts` é a fonte 5×7 do painel de pontos (fonte de
    sistema a 7px vira borrão). Pausa quando a janela perde o foco; o teclado vale para
    a janela toda (clicar no título não tira os flippers da mão). Recorde no
    `localStorage` (`xp-pinball-best`).
  - **MSN Messenger** (`Messenger.tsx`, `msn`) — a lista de contatos (o João, sempre
    Online) e a **conversa** (`chat`). É roteiro: `copy.msn.replies` diz que palavras
    disparam cada resposta (a primeira que casa vence; `projet*` casa o começo da
    palavra; a ordem é a prioridade) e, sem nenhuma, vem uma reserva que manda para o
    e-mail. O botão E-mail monta um `mailto:` com a conversa. Emoticons próprios em
    `msn/emoticons.tsx` (`:)` vira carinha), sons sintetizados em `msn/sound.ts`
    (obedecem ao volume). Chamar a atenção sacode a janela (`.is-nudged`).
  - O aviso do MSN que sobe do canto (`msn/Toast.tsx`, `toast()` do `useDesktop`):
    "acabou de entrar" uma vez por sessão (`xp-msn-signin`), e "diz:" quando chega
    mensagem com a conversa atrás. Nesse caso o botão da barra pisca em laranja
    (`flash()`): pisca até a janela subir acima do `z` que tinha quando pediu atenção.
  - **Currículo** (`WordPad.tsx`, `cv`) — o currículo no WordPad: o HTML do currículo
    num iframe do próprio site em `designMode` (dá para editar e formatar na tela, nada
    é salvo; na tela de toque fica só leitura). Salvar e Visualizar impressão entregam o
    PDF. Os arquivos (`public/cv/`) saem de `scripts/cv/build.mjs`, que lê o currículo
    de fora do repositório (`../Joao-Pedro-Arruda-Curriculo.html` e `-Resume.html`),
    **tira o telefone** e gera o PDF com o Playwright (ver o cabeçalho do script).
    Mudou o currículo, rode o script de novo.
  - **Executar** (Iniciar → Executar...) — `cmd`, `pinball`, `taskmgr`, `control`,
    `winver`, nome de projeto, URL; o resto abre a caixa de erro (`msg`, cujo argumento
    é o nome digitado).
- `Menu.tsx` — o menu do XP, com submenus (parar o mouse abre; → e ← no teclado). Serve
  ao clique direito, à barra de tarefas, ao menu de sistema e às cascatas do Iniciar.
- `Taskbar.tsx` / `StartMenu.tsx` — Iniciar (também Ctrl+Esc), um botão por janela
  (clicar na da frente minimiza; clique direito = menu de sistema), clique direito no
  vazio (cascata, mostrar a área de trabalho), bandeja com idioma, volume e relógio
  (`useSyncExternalStore`, nada no servidor). O Iniciar tem os fixados (categoria em
  negrito), os mais usados com ícone grande e as cascatas "Todos os programas"
  (Acessórios, Jogos, Projetos) e "Documentos recentes".
- **Som.** `sound.ts` é o volume do sistema: nível (começa em 60%, `xp-volume`) e mudo
  (`xp-muted`); o alto-falante da bandeja abre o controle do XP (régua e Mudo; soltar
  toca o "ding"). Todo som sai por `output()` — sistema, MSN e Pinball —, que não toca
  antes do primeiro gesto na página (o navegador seguraria o som e o soltaria atrasado).
  `chimes.ts` são os sons do sistema nos momentos do XP: entrar (o clique no usuário das
  boas-vindas, o único som de "ligar" que o navegador deixa), fazer logoff, desligar e
  reiniciar, a caixa de erro, o balão da bandeja, o "tec" ao abrir janela do Explorer e
  a tela azul. **Compostos aqui** e sintetizados com WebAudio (ré maior com nona, sinos,
  reverb gerado): nenhum arquivo, nenhuma melodia da Microsoft.
- `DesktopIcons.tsx` — um clique seleciona, dois abrem; Enter e toque abrem direto
  (`event.detail === 0` é teclado). Arrastar move (com Ctrl, soma à seleção); arrastar
  no vazio, com o botão esquerdo **ou o direito**, desenha o retângulo de seleção.
  - Até o primeiro arrasto a posição é CSS (grade em colunas, igual no servidor);
    depois vira `left`/`top`, guardada no `localStorage` (`xp-icons`). "Alinhar à
    grade" encaixa na casa livre mais perto. Abaixo de 640px é sempre a grade do CSS.
  - O menu de contexto do mouse abre no `pointerup`, não no `contextmenu`: o retângulo
    com o botão direito só se resolve ao soltar, e o Chrome dispara `contextmenu` no
    `pointerdown` num sistema e no `pointerup` em outro. O evento `contextmenu` só abre
    menu pelo teclado e pelo toque longo.
  - Selecionado, o ícone fica meio a meio com o azul de seleção do esquema: um filtro
    SVG (`xp-selected-icon`) montado pelo próprio `DesktopIcons`, com o `flood-color`
    lido do `--c-highlight` (troca sozinho com o esquema).
- **Cursores** — seta, mão, seta com ampulheta e a seta dupla de redimensionar,
  desenhados em pixel por `scripts/cursors/make.mjs` (a saída vai colada no topo de
  `app/xp.css`, no bloco `html`). Use `var(--cursor-arrow)` / `var(--cursor-hand)`,
  nunca `default` / `pointer`: o navegador mostraria o cursor do sistema. Botões e
  rótulos herdam (`cursor: inherit`), e no XP botão é seta — a mão é de link. São PNG
  1x e 2x num `image-set`, do tamanho exato do desenho.
  - **A faixa da borda (`SoftCursor.tsx`).** Cursor de site que passaria da borda da
    janela vira o do sistema no Chrome — medido até com uma seta de 16 px; não há CSS
    que evite. A barra de tarefas tem 30 px e a seta, 20: a metade de baixo da barra
    caía nisso. Nos 24 px de baixo e 22 da direita, cada `--cursor-*` vira um cursor
    transparente de 1 px com o nome dentro, e a página desenha (no próprio evento, sem
    esperar quadro) o PNG do cursor que o elemento pediu. Medido no navegador de verdade
    com `screencapture -C` (a captura do Playwright não mostra cursor). Com o ponteiro
    do macOS aumentado (Acessibilidade), o de verdade cresce e o desenhado não. Dentro de um iframe (os jogos) o
  cursor é o da página de lá. Abrir um programa que não estava aberto põe a ampulheta por 650 ms
  (`html.is-busy`, em `Desktop.open`).
- `screens/` — Boot, Welcome, TurnOffDialog, Off/Standby, Bsod. CSS em
  `app/xp-screens.css`. O hook `useAnyInput` (em `Off.tsx`) fecha telas no `click`, não no
  `pointerdown` (senão o clique cai no ícone de baixo), com um tempo de carência.
- `icons.tsx` — todos os ícones, SVG 48×48 originais. **Ids de gradiente por instância
  (`useId`)**: o Chrome para de pintar um gradiente cujo `<svg>` de origem está em
  `display: none`. A bandeira (`logo`) vem de `lib/flag.ts`, que o favicon e o card
  social também usam (e por isso não pode ser `"use client"`).
- `Wallpaper.tsx` — a imagem `public/wallpaper.jpg`. Para repintar, rode `window.paint()`
  de `scripts/wallpaper/paint.html` num Chrome/Playwright e salve a data URL (semente
  fixa: sai sempre igual).
- `Eggs.tsx` — Konami, título da aba, recado no console.

**As boas-vindas entram sozinhas** como Visitante 2,5 s depois do boot, se ninguém
clicar nem teclar (quem chega pelo link de um recrutador não precisa achar o botão);
qualquer clique ou tecla antes cancela. Depois de "Fazer logoff" elas esperam o clique,
como no XP. Sem gesto não há som de entrada (o navegador não deixa).

**O boot** é CSS puro até hidratar, para já correr no HTML do servidor. O script do
`<head>` (`headScript` em `lib/themes.ts`) marca `booted` no `<html>` quando a aba já
ligou (`sessionStorage`) ou com movimento reduzido, e `html.booted .xp-boot:not(.is-live)`
some antes de pintar. Reiniciar (menu ou ligar depois de desligar) monta o boot de novo
com `is-live`.

**O script do `<head>` mora em `lib/themes.ts`, que não é `"use client"`.** Uma
constante exportada de um módulo `"use client"` chega a um componente de servidor como
*referência de cliente*, não como valor: o script inline virava código inválido e a
segunda navegação hidratava com o `<head>` fora do lugar (erro #418).

### Cor e esquemas (`app/xp.css`, `lib/themes.ts`, `lib/theme.ts`)

Mesma ideia de antes: cores por **papel**, não por valor. O `:root` de `app/xp.css` é o
Azul; Verde-oliva, Prateado e Clássico são blocos `[data-theme]` que trocam as mesmas
variáveis. O esquema é só o atributo `data-theme` do `<html>` (Azul = sem atributo), e
`useTheme()` lê o atributo — não há estado de React paralelo.

Os valores vêm do Luna medido (gradientes linha a linha da barra de título, barra de
tarefas, menu Iniciar). **Onde o original não passa contraste, ele foi ajustado** — e o
comentário no CSS diz qual era o valor real:

- o meio dos botões da barra e da bandeja (Azul) foi escurecido até o branco passar 4.5;
- no Verde-oliva o título e o nome do menu Iniciar são tinta escura (o original é branco
  a 2:1), como o próprio XP faz no Prateado;
- o azul do meio da tela de boas-vindas é um tom abaixo do original.

**Cada superfície com texto tem um token sólido `--c-*`** (o `-mid` é a cor do meio do
gradiente, onde o rótulo assenta), e `npm run check:contrast` mede cada par em todos os
esquemas (o que um esquema não declara herda do Azul). Mudou uma cor ou criou um
esquema, rode o script. `SWATCH` (`lib/themes.ts`) repete a cor da barra para o
`theme-color` e as amostras.

O Clássico é o escondido: Konami (↑ ↑ ↓ ↓ ← → ← → B A) ou `tema classico` no prompt. O
destrave fica no `localStorage`.

`lib/og.tsx` (o card social, um por língua: `app/(pt)/opengraph-image.tsx` e
`app/(en)/en/opengraph-image.tsx`) e `app/icon.tsx` repetem as cores do Azul à mão (next/og não
lê variável de CSS) e desenham a bandeira com `flagSvg()` de `lib/flag.ts`. **Não carregue
fonte por `fetch`** neles: o build quebraria offline.

### Tipografia

Sem `next/font`: Tahoma (UI), Trebuchet MS (títulos de janela), Franklin Gothic
(o "iniciar", nomes de usuário) e Lucida Console (prompt, tela azul) — fontes de sistema,
com pilhas de fallback em `app/xp.css`. Tailwind só para utilitários pontuais
(`sr-only`, `shrink-0`, `truncate`); o visual é CSS com classes `xp-*`.

**Cuidado com nome de classe**: `xp.css` e `xp-screens.css` dividem o mesmo espaço. Já
colidiram `.xp-balloon` (bandeja × dica de senha) e `.xp-tasks` (barra × Gerenciador).

### Movimento

CSS só: abrir janela (escala curta), minimizar, menu Iniciar subindo, balão, boot. A
regra de movimento reduzido em `globals.css` corta tudo, e o boot nem aparece.

### Acessibilidade

- Cada janela é um `role="dialog"` não modal com o título como `<h2>`; o diálogo de
  desligar é modal, prende o Tab e devolve o foco.
- Há um `<h1>` (sr-only) com nome e papel; "Pular para a área de trabalho" é o
  primeiro foco.
- A barra de menu (Arquivo, Editar...) é cenário: `aria-hidden`, não são botões.
- Ícones, arquivos e itens de menu são `<button>`; o selecionado é `aria-pressed`.
- O menu Iniciar é `role="menu"` com setas.

### Verificação visual

Build e lint passando não provam que a tela está certa. Instale o Playwright fora do
projeto (num diretório temporário) e dirija o site de verdade: clique duplo nos ícones,
arraste uma janela pela barra de título (`page.mouse` em passos), abra o menu Iniciar e
"Todos os programas", digite no prompt.

Capture: o boot e as boas-vindas numa aba nova (sem `sessionStorage`), a área de
trabalho com o balão, cada app, **os quatro esquemas** (`localStorage` `xp-theme` e
`xp-theme-unlocked`), o Konami, desligar → ligar, `format c:`, uma URL qualquer (404),
`/en`, a troca de língua com janelas abertas (elas têm de voltar), uma viewport de
celular e `reducedMotion: "reduce"`. Para pular o boot nas outras capturas, ponha
`xp-booted` e `xp-balloon` no `sessionStorage` com `addInitScript`.

Navegue **duas vezes** na mesma aba (`/` → `/` → `/en`) e escute `pageerror`: o erro de
hidratação do script do `<head>` só aparecia na segunda navegação.

Ao subir `next start` para testar, confira se não há um servidor antigo na mesma porta.

Klondike e Caça-Bugs: os motores também rodam no Node (copie para `.mts`). Para ver a
vitória do Klondike no navegador sem jogar, troque o `Math.random` por uma sequência
que monta um baralho escolhido (o embaralhar é Fisher-Yates: para cada `i`, o sorteio
`(j + 0.5) / (i + 1)` leva a carta da posição `j` para `i`). Em `next dev` o React roda
o efeito de montagem duas vezes: mande a sequência em dobro. No Mac, Ctrl+A no
Playwright vai para o começo da linha: use `ControlOrMeta+a`.

Pinball: o motor é TypeScript puro e roda no Node (copie para `.mts`; sem propriedade
de parâmetro no construtor, que o Node não aceita). O teste que pega mesa mal desenhada:
**sem tocar nos flippers, toda bola tem de acabar no ralo** — se ela para em algum lugar
(já parou na ponta da guia da pista interna), é um vale na geometria.

### Configurações

- `experimental.globalNotFound` no `next.config.ts`: liga a 404 global
  (`app/global-not-found.tsx` + `components/NotFound.tsx`, uma caixa de erro em cada
  língua sobre o papel de parede — o site tem duas raízes, não há layout comum).
- Path alias `@/*` para a raiz; `cn()` em `lib/utils.ts`.
- `metadataBase` vem de `VERCEL_PROJECT_PRODUCTION_URL` no build (`lib/metadata.ts`);
  fixar um domínio já quebrou o card social uma vez.
- `engines.node >= 20.9` no `package.json`: a Vercel do projeto vinha de 2023 com Node
  antigo no painel, e o campo tem precedência sobre ele.
