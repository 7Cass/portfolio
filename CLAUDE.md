# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão Geral

Portfolio pessoal de João Pedro Arruda, desenvolvedor Fullstack Pleno. É uma aplicação Next.js 16 com App Router, TypeScript e Tailwind CSS v4.

## Comandos

- `npm run dev` - Inicia o servidor de desenvolvimento em http://localhost:3000
- `npm run build` - Cria o build de produção
- `npm start` - Inicia o servidor de produção
- `npm run lint` - Executa o ESLint

## Arquitetura

### Estrutura de Camadas

A aplicação segue uma estrutura de componentes em quatro níveis:

1. **Layout Wrappers** (app/layout.tsx):
   - `ThemeProvider` - Gerencia estado do tema (light/dark) com localStorage e preferências do sistema
   - `SmoothScroll` - Integra Lenis para scroll suave (duração 1.2s, easing customizado)
   - `ThemeScript` - Script inline para evitar flash de tema no carregamento

2. **Seções da Página** (app/page.tsx):
   - `Navigation` - Navegação fixa com backdrop blur dinâmico baseado no scroll
   - `Hero` - Seção principal com animações de entrada
   - `Services` - Seção de serviços oferecidos
   - `Experience` - Timeline de experiência profissional
   - `Projects` - Showcase de projetos com badges de tecnologias
   - `Contact` - Formulário de contato

3. **Componentes de UI**:
   - `ThemeToggle` - Botão para alternar entre temas
   - `Badge`, `ProjectTagBadge` - Badges para tags e tecnologias
   - `About`, `Process` - Componentes de conteúdo (atualmente comentados em app/page.tsx)

4. **Animações** (components/animations/):
   - `FadeIn` - Animação de fade com direção (up/down/left/right/none)
   - `ScrollReveal` - Animação ao entrar no viewport usando whileInView
   - `TextReveal` - Revelação de texto palavra por palavra com stagger

### Sistema de Tema

O tema é gerenciado pelo `ThemeProvider`:
- Usa `localStorage` para persistência
- Detecta preferência do sistema via `prefers-color-scheme`
- Classes CSS: `light` ou `dark` no `document.documentElement`
- Hook customizado: `useTheme()` retorna `{ theme, isDark, toggleTheme, setTheme }`

### Animações

Todas as animações usam Framer Motion com padrões consistentes:
- Easing padrão: `[0.25, 0.4, 0.25, 1]` (cubic-bezier suave)
- Scroll suave via Lenis com duração de 1.2s
- Componentes de animação aceitam props de delay, duration, direction, distance

### Configurações

- **Path alias**: `@/*` mapeia para a raiz do projeto (tsconfig.json)
- **Tailwind v4**: Usando @tailwindcss/postcss
- **Next.js 16**: App Router com React 19
- **Fontes**: Geist Sans e Geist Mono via next/font/google

### Conventiones

- Componentes com `"use client"` quando usam hooks ou interatividade
- Utilitário `cn()` em lib/utils.ts para mesclar classes Tailwind (clsx + tailwind-merge)
- Variáveis CSS customizadas para cores: `--card`, `--border`, `--primary`, `--accent`, etc.
- Classes `text-foreground` e `text-secondary` para tipografia
- Navegação por anchor links (#services, #experience, etc.)
