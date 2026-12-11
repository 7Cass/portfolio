"use client"

import { useSyncExternalStore } from "react"
import { SECRET, SWATCH, THEME_KEY, THEMES, UNLOCK_KEY, isTheme, type Theme } from "./themes"

export { SECRET, SWATCH, THEMES, type Theme }

/**
 * Esquemas de cor: só um atributo no <html>.
 *
 * As cores moram em `app/xp.css` (o `:root` é o Azul; os outros são blocos
 * `[data-theme]`). Este arquivo só decide QUAL esquema, guarda a escolha e
 * faz a troca. A fonte da verdade é o próprio atributo — as Propriedades de
 * Vídeo, o prompt e o meta `theme-color` leem dele —, então não há estado de
 * React que possa discordar da tela.
 *
 * A troca é instantânea, como era no XP: sem transição.
 */

export function currentTheme(): Theme {
  const value = document.documentElement.dataset.theme
  return isTheme(value) ? value : "blue"
}

/** O meta `theme-color` nasce com o Azul; o script do <head> não o alcança. */
export function syncBrowserBar() {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", SWATCH[currentTheme()].bar)
}

export function setTheme(theme: Theme) {
  if (theme === SECRET && !isUnlocked()) return
  const root = document.documentElement
  if (theme === "blue") delete root.dataset.theme
  else root.dataset.theme = theme
  syncBrowserBar()
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Sem storage o esquema vale só para esta visita.
  }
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

/** Esquema atual. No servidor é `null`: o script do <head> pode ter escolhido outro. */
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
