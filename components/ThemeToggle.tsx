"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useTheme } from "./ThemeProvider"
import { EASE } from "@/lib/motion"

/** Traçado, não emoji: emoji renderiza colorido e destoa do resto da UI. */
function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className="h-4 w-4"
    >
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.4v2.2M12 19.4v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.4 12h2.2M19.4 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      <path d="M20.5 13.4A8.6 8.6 0 1 1 10.6 3.5a6.9 6.9 0 0 0 9.9 9.9z" />
    </svg>
  )
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={(event) => {
        // O circulo abre do proprio botao, nao do centro da tela.
        const box = event.currentTarget.getBoundingClientRect()
        toggleTheme({
          x: ((box.left + box.width / 2) / window.innerWidth) * 100,
          y: ((box.top + box.height / 2) / window.innerHeight) * 100,
        })
      }}
      aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
      // Sem a borda de controle: a circunferencia de 40px era o objeto mais
      // pesado da barra e o unico contorno fechado dela. O alvo de toque
      // continua sendo o botao inteiro; o que sai e o traco.
      className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full text-fg-muted hover:bg-surface hover:text-fg"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          aria-hidden="true"
        >
          {theme === "dark" ? <MoonIcon /> : <SunIcon />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
