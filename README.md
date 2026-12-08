# Portfolio — João Pedro Arruda

Portfolio pessoal. Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4,
Framer Motion e Lenis. Em português (`/`) e inglês (`/en`).

Tipografia cinética sobre papel: o nome no hero é uma fonte variável (Anybody) cujas
letras incham na direção do cursor — alargam e engordam perto da mão, comprimem
longe dela, e a linha mantém o comprimento. Sem mouse, um foco virtual passeia pelo
nome sozinho.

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
| `npm run check:contrast` | Valida os contratos de contraste das cores |

## Onde mexer

- **Conteúdo** (projetos, trajetória, serviços e todos os textos, nas duas
  línguas): `data/site.ts`
- **Cores, tamanhos de texto, curvas**: `app/globals.css`, bloco `@theme`. Rode
  `npm run check:contrast` depois de mudar qualquer cor.
- **Fontes**: `components/Shell.tsx`
- **Seções**: `components/sections/`
- **Peças cinéticas** (nome que reage ao cursor, manifesto que se desdobra, faixa
  que acompanha a rolagem): `components/kinetic/`

Decisões de design e de implementação estão no `CLAUDE.md`.
