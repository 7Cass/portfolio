"use client"

import { useSyncExternalStore } from "react"
import { SECRET, SWATCH, THEME_KEY, THEMES, UNLOCK_KEY, isTheme, type Theme } from "./themes"

export { SECRET, SWATCH, THEMES, type Theme }

/**
 * Temas: só um atributo no <html>.
 *
 * As cores moram em `app/globals.css` (`@theme` é o Papel; os outros são
 * blocos `[data-theme]`). Este arquivo só decide QUAL tema, guarda a escolha
 * e faz a troca. A fonte da verdade é o próprio atributo — o seletor, o campo
 * do hero e o meta `theme-color` leem dele —, então não há estado de React
 * que possa discordar da tela.
 */

export function currentTheme(): Theme {
  const value = document.documentElement.dataset.theme
  return isTheme(value) ? value : "paper"
}

/** O meta `theme-color` nasce com o Papel; o script do <head> não o alcança. */
export function syncBrowserBar() {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", SWATCH[currentTheme()].paper)
}

function write(theme: Theme) {
  const root = document.documentElement
  if (theme === "paper") delete root.dataset.theme
  else root.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", SWATCH[theme].paper)
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Sem storage o tema vale só para esta visita.
  }
}

/**
 * Troca o tema. Com View Transitions, a página nova entra recortada num
 * losango que cresce a partir de `origin` (o ponto do clique); sem a API, ou
 * com movimento reduzido, a troca é instantânea — que é o que a preferência
 * pede.
 */
export function setTheme(theme: Theme, origin?: { x: number; y: number }) {
  if (theme === currentTheme()) return

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (reduced || typeof document.startViewTransition !== "function") {
    write(theme)
    return
  }

  const x = origin?.x ?? window.innerWidth / 2
  const y = origin?.y ?? window.innerHeight / 2
  // O losango precisa cobrir o canto mais distante: num losango a distância
  // que conta é a de Manhattan, não o raio.
  const reach = Math.max(
    x + y,
    window.innerWidth - x + y,
    x + window.innerHeight - y,
    window.innerWidth - x + window.innerHeight - y
  )
  const diamond = (r: number) =>
    `polygon(${x}px ${y - r}px, ${x + r}px ${y}px, ${x}px ${y + r}px, ${x - r}px ${y}px)`

  const transition = document.startViewTransition(() => write(theme))
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [diamond(0), diamond(reach)] },
        {
          duration: 900,
          easing: "cubic-bezier(0.85, 0, 0.15, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      )
    })
    .catch(() => {
      // Transição abortada (outra começou por cima): o tema já foi escrito.
    })
}

export function isUnlocked() {
  try {
    return localStorage.getItem(UNLOCK_KEY) === "1"
  } catch {
    return false
  }
}

export function unlockSecret() {
  try {
    localStorage.setItem(UNLOCK_KEY, "1")
  } catch {
    // Destravado só nesta visita.
  }
  emitUnlock()
}

/* --- Estado para o React: o atributo do <html> e o destrave. --- */

function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
  return () => observer.disconnect()
}

/** Tema atual. No servidor é `null`: o script do <head> pode ter escolhido outro. */
export function useTheme() {
  return useSyncExternalStore(subscribeTheme, currentTheme, () => null)
}

const unlockListeners = new Set<() => void>()
function emitUnlock() {
  for (const listener of unlockListeners) listener()
}
function subscribeUnlock(onChange: () => void) {
  unlockListeners.add(onChange)
  return () => {
    unlockListeners.delete(onChange)
  }
}

export function useUnlocked() {
  return useSyncExternalStore(subscribeUnlock, isUnlocked, () => false)
}
