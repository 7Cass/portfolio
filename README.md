# Portfolio — João Pedro Arruda

Portfolio pessoal. Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4,
Framer Motion e Three.js.

Dark-first, single-page. O fundo do hero é uma superfície de ladrilhos que
responde ao ponteiro: cada movimento escreve uma onda que atravessa a malha, e a
crista levanta o bloco e acende o violeta do site.

## Rodando

```bash
npm install
npm run dev
```

http://localhost:3000

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm start` | Servidor de produção |
| `npm run lint` | ESLint |
| `npm run check:contrast` | Valida os contratos de contraste dos dois temas |

## Onde mexer

- **Conteúdo** (trajetória, e-mail, perfis): `data/site.ts`
- **Cores, tipografia, espaçamento**: `app/globals.css` — todos os tokens ficam no
  bloco `@theme`, com o tema claro sobrescrevendo em `.light`
- **Cor de destaque**: `--color-accent` e família em `app/globals.css`. É um
  violeta só, em papéis diferentes: como preenchimento ele atravessa os dois temas
  sem mudar de valor; como texto e traço ele sobe no escuro e desce no claro. Veja
  a tabela de papéis no `CLAUDE.md` antes de mudar, e rode `npm run check:contrast`
  depois — dois contratos se empurram nesse valor.
- **Seções**: `components/sections/`
- **Cenas 3D** (superfície do hero, lente do cursor): `components/three/`

## Notas

- O `metadataBase` em `app/layout.tsx` aponta para um domínio placeholder — troque pelo
  domínio real antes de publicar, e adicione uma imagem de Open Graph.
- A página tem dois blocos além do hero: Trajetória e Contato. A lista de projetos
  foi removida — se voltar, ela é uma seção nova, não um tipo que ficou em `data/site.ts`.
