# Portfolio — João Pedro Arruda

Portfolio pessoal. Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4,
Framer Motion, Lenis e WebGL2. Em português (`/`) e inglês (`/en`).

Tipografia cinética sobre papel: o nome no hero é uma fonte variável (Anybody) cujas
letras incham na direção do cursor — alargam e engordam perto da mão, comprimem
longe dela, e a linha mantém o comprimento. Atrás dele, uma malha de ladrilhos em
WebGL ondula com o mesmo gesto. Sem mouse, o nome respira sozinho e um toque faz a
malha ondular.

Quatro temas — Papel, Tinta, Laranja e um escondido — trocados com um recorte em
losango que nasce do clique. E alguns segredos para quem procura.

## Rodando

```bash
npm install
npm run dev
```

http://localhost:3000 e http://localhost:3000/en

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm start` | Servidor de produção |
| `npm run lint` | ESLint |
| `npm run check:contrast` | Valida os contratos de contraste das cores, em todos os temas |

## Onde mexer

- **Conteúdo** (projetos, trajetória e todos os textos, nas duas línguas):
  `data/site.ts`. Pouco texto é regra: prefira um gesto a uma frase.
- **Cores e temas**: `app/globals.css` (`@theme` é o tema padrão; os outros são
  blocos `[data-theme]`). Rode `npm run check:contrast` depois de mudar qualquer
  cor. A lista de temas e o script do `<head>` estão em `lib/themes.ts`.
- **Tamanhos de texto, curvas**: `app/globals.css`, bloco `@theme`.
- **Fontes**: `components/Shell.tsx`
- **Seções**: `components/sections/`
- **Peças cinéticas** (nome que reage ao cursor, manifesto que se desdobra, faixa
  que acompanha a rolagem): `components/kinetic/`
- **Malha do hero** (WebGL2, carregada sob demanda): `components/field/`
- **Easter eggs**: `components/eggs/` e `app/global-not-found.tsx`

Decisões de design e de implementação estão no `CLAUDE.md`.
