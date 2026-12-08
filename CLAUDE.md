# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão Geral

Portfolio pessoal de João Pedro Arruda, desenvolvedor Fullstack. Next.js 16 (App Router),
React 19, TypeScript, Tailwind CSS v4, Framer Motion e Lenis.

O site é **tipografia cinética sobre papel**: um tema claro só, tinta preta e um único
acento laranja. Não há imagem, cena 3D nem fundo animado — a peça é a letra, e ela
responde à mão. Single-page, em **português e inglês** (`/` e `/en`).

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
Serviços → Trajetória → Contato (com o rodapé dentro). Uma seção por arquivo em
`components/sections/`.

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

### Primitivas (`components/ui/`)

- `Roll` — rótulo que vira letra a letra no hover/foco do `group` em volta. Usado
  em todo link de texto.
- `SectionLabel` — `(01) Sobre ———`. A única forma de título pequeno do site.
- `Magnetic` — puxa o filho na direção do cursor (só mouse).
- `Clock` — hora de São Paulo, vazia no servidor (`useSyncExternalStore` com
  snapshot de servidor vazio), senão é erro de hidratação.

### Cor (`app/globals.css`)

Um tema só. Tokens em `@theme`:

| token | papel |
| --- | --- |
| `paper` | fundo. Papel quente, não branco |
| `paper-deep` | painel aberto de um projeto |
| `ink` / `ink-soft` / `ink-faint` | texto principal / corpo / etiqueta mono |
| `rule` / `rule-strong` | divisória decorativa / borda de controle |
| `signal` | o laranja. **Superfície, não texto**: contato, hover das linhas de trabalho, quadrados |
| `signal-text` | o mesmo matiz escurecido até passar 4.5 — laranja como texto pequeno |
| `signal-ink` | texto sobre o laranja (é a tinta) |

**O laranja aparece em pouco lugar, e é isso que faz ele funcionar:** o quadrado do
header, os separadores da faixa, o hover das linhas de trabalho, a palavra "mão"
no manifesto, e a seção de contato inteira — a única superfície colorida, no fim.

**Cada cor tem um contrato validado por `npm run check:contrast`**, medido contra a
superfície onde ela de fato aparece (papel, painel aberto, laranja). O script já
pegou a etiqueta "STACK" e a borda dos chips abaixo do piso dentro do painel
aberto — no papel elas passavam. Mudou uma cor, rode o script.

O `app/opengraph-image.tsx` repete as cores à mão (next/og não lê variável de CSS)
— se o `globals.css` mudar, mude lá também. **Não carregue fonte por `fetch`** no
card nem no ícone: a fonte só viria da rede no build, e o build quebraria offline.

### Movimento

Curvas e variants em `lib/motion.ts` (`EASE`, `fadeUp`, `maskUp`, `stagger`,
`viewport`).

- **Dois `opacity` nunca no mesmo nó.** Na lista de trabalhos quem anima a entrada é
  o `<li>` e quem recua no hover das vizinhas é o `<div>` de dentro.
- **Nunca `transform`/`opacity` em transição CSS global** — o Framer escreve os dois
  inline a cada frame.
- `MotionConfig reducedMotion="user"` (`components/Motion.tsx`) corta transform no
  Framer todo. O `TypeField` e a faixa param os loops; o Lenis não liga.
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

### Verificação visual

Build e lint passando não provam que a tela está certa. **Um site que reage ao
ponteiro não se verifica com um screenshot parado**: o Playwright move o mouse de
verdade (`page.mouse.move` em passos, `waitForTimeout(16)`), rola com
`page.mouse.wheel` (as entradas são por viewport) e passa o mouse nas linhas.

Instale o Playwright fora do projeto, num diretório temporário. Capture: hero em
repouso e com gesto, a página inteira depois de rolar, uma linha de trabalho em
hover e aberta, o contato, `/en`, uma viewport de celular e `reducedMotion:
"reduce"`. **Os dois últimos são os caminhos onde o hero troca de comportamento** —
foi o de movimento reduzido que pegou o nome fora de escala, e o celular que pegou
o nome pequeno demais em duas linhas.

Ao subir `next start` para testar, confira se não há um servidor antigo na mesma
porta: ele serve o build anterior contra o `.next` novo e devolve 500 nos chunks.

### Configurações

- Path alias `@/*` para a raiz
- `cn()` em `lib/utils.ts` para mesclar classes
- `metadataBase` vem de `VERCEL_PROJECT_PRODUCTION_URL` no build (`lib/metadata.ts`);
  fixar um domínio já quebrou o card social uma vez
- `engines.node >= 20.9` no `package.json`: a Vercel do projeto vinha de 2023 com
  Node antigo no painel, e o campo tem precedência sobre ele
