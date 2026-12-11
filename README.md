# Portfolio — João Pedro Arruda

Portfolio pessoal. Next.js 16 (App Router), React 19, TypeScript e Tailwind CSS v4. Em
português (`/`) e inglês (`/en`).

Um desktop no estilo do Windows XP — o "JP XP". Liga, pede para escolher o usuário, e
o portfólio está nas janelas: Sobre mim é a ficha do sistema, os projetos moram numa
pasta do Explorer, a trajetória é um Gerenciador de Tarefas e o contato é uma "Nova
mensagem". As janelas arrastam, minimizam e voltam pela barra de tarefas.

Quatro esquemas de cor — Azul, Verde-oliva, Prateado e um escondido — e alguns segredos
para quem procura (o prompt de comando é um bom lugar para começar), e um Pinball com
mesa própria. Ícones em SVG desenhados aqui; o papel de parede é pintado por código, no
espírito da foto da época (não é a foto); nada de som da Microsoft.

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
| `npm run check:contrast` | Valida os contratos de contraste das cores, em todos os esquemas |

## Onde mexer

- **Conteúdo** (projetos, trajetória, versões antigas e todos os textos, nas duas
  línguas): `data/site.ts`. Pouco texto é regra: prefira um gesto a uma frase.
- **Cores e esquemas**: `app/xp.css` (`:root` é o Azul; os outros são blocos
  `[data-theme]`). Rode `npm run check:contrast` depois de mudar qualquer cor. A lista
  de esquemas e o script do `<head>` estão em `lib/themes.ts`.
- **O desktop** (janelas, barra de tarefas, menu Iniciar, ícones): `components/xp/`
- **Os apps** (Sobre mim, Projetos, Trajetória, Contato, Prompt, Vídeo, Lixeira,
  MSN, Executar e os jogos: Pinball, Campo Minado e Paciência por iframe; Deploy
  Pinball, Caça-Bugs e Klondike próprios):
  `components/xp/apps/`, registrados em `apps/registry.tsx`
- **Boot, boas-vindas, desligar, tela azul**: `components/xp/screens/` e
  `app/xp-screens.css`
- **Ícones**: `components/xp/icons.tsx` (a bandeira em `lib/flag.ts`)
- **Papel de parede**: `scripts/wallpaper/paint.html` pinta `public/wallpaper.jpg`

Decisões de design e de implementação estão no `CLAUDE.md`.
