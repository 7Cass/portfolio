"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react"

type Theme = "light" | "dark"

interface ThemeContextType {
  theme: Theme
  isDark: boolean
  /** `origin` em % da viewport: de onde o circulo da transicao abre. */
  toggleTheme: (origin?: { x: number; y: number }) => void
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const THEME_EVENT = "themechange"

// A fonte da verdade e a classe no <html>, que o ThemeScript ja aplicou
// antes da hidratacao. Assim nao existe um segundo estado para dessincronizar.
function subscribe(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(THEME_EVENT, onChange)
    window.removeEventListener("storage", onChange)
  }
}

function getSnapshot(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light"
}

function getServerSnapshot(): Theme {
  return "light"
}

function commit(theme: Theme) {
  const root = document.documentElement
  root.classList.remove("light", "dark")
  root.classList.add(theme)

  try {
    localStorage.setItem("theme", theme)
  } catch {
    // localStorage indisponivel (modo privativo): o tema vale so nesta sessao.
  }

  window.dispatchEvent(new Event(THEME_EVENT))
}

interface Origin {
  x: number
  y: number
}

/**
 * Troca com View Transitions quando o browser tem: o tema novo abre num
 * circulo a partir do ponto de origem. Onde nao tem — ou com movimento
 * reduzido — cai para a troca seca, que e o comportamento de antes.
 */
function applyTheme(theme: Theme, origin?: Origin) {
  const root = document.documentElement
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  if (reduced || !document.startViewTransition) {
    commit(theme)
    return
  }

  root.style.setProperty("--theme-x", `${origin?.x ?? 50}%`)
  root.style.setProperty("--theme-y", `${origin?.y ?? 50}%`)
  document.startViewTransition(() => commit(theme))
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  // Rede de seguranca: se o script inline do <head> nao rodou — extensao que
  // reescreve tags de script, CSP restritiva, bloqueador — o <html> fica sem
  // classe de tema. O CSS entao cai no escuro (que e o padrao dos tokens)
  // enquanto getSnapshot le "light", e a interface passa a discordar da tela.
  // Isto reconcilia uma vez e nao faz nada no caminho normal.
  useEffect(() => {
    const root = document.documentElement
    if (root.classList.contains("light") || root.classList.contains("dark")) {
      return
    }

    let stored: string | null = null
    try {
      stored = localStorage.getItem("theme")
    } catch {
      // Sem localStorage: cai na preferencia do sistema.
    }

    commit(
      stored === "light" || stored === "dark"
        ? stored
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
    )
  }, [])

  const setTheme = useCallback((newTheme: Theme) => {
    applyTheme(newTheme)
  }, [])

  const toggleTheme = useCallback((origin?: { x: number; y: number }) => {
    applyTheme(getSnapshot() === "light" ? "dark" : "light", origin)
  }, [])

  const value: ThemeContextType = {
    theme,
    isDark: theme === "dark",
    toggleTheme,
    setTheme,
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}
