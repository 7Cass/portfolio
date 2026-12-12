"use client"

import { createContext, useContext } from "react"
import type { Locale } from "@/data/site"

/**
 * O gerenciador de janelas: um reducer puro e um contexto.
 *
 * Uma janela é identificada pelo app e, quando o app abre coisas diferentes
 * (um projeto), pelo argumento: abrir de novo o que já está aberto só traz
 * para a frente. O foco é sempre a janela de maior `z` que não está
 * minimizada — não existe um "focado" guardado à parte que possa discordar
 * da pilha.
 *
 * `x`/`y` nulos querem dizer "centrada": a posição inicial é CSS
 * (`calc(50% - largura/2)`), igual no servidor e no cliente, e só vira
 * número quando a pessoa arrasta. Assim a janela que vem aberta não pula
 * depois da hidratação.
 */

export type AppId =
  | "about"
  | "projects"
  | "project"
  | "journey"
  | "contact"
  | "cmd"
  | "display"
  | "recycle"
  | "pinball"
  | "deploy"
  | "run"
  | "msg"
  | "cv"
  | "msn"
  | "chat"
  | "mines"
  | "solitaire"
  | "bughunt"
  | "klondike"

export interface Win {
  id: string
  app: AppId
  arg?: string
  x: number | null
  y: number | null
  w: number
  h: number
  z: number
  min: boolean
  max: boolean
}

export type Phase = "boot" | "welcome" | "desktop" | "standby" | "off" | "bsod"

export interface Geometry {
  w: number
  h: number
}

export type Action =
  | { type: "open"; app: AppId; arg?: string; size: Geometry; at?: { x: number; y: number } }
  | { type: "close"; id: string }
  | { type: "focus"; id: string }
  | { type: "minimize"; id: string }
  | { type: "toggleMax"; id: string }
  | { type: "move"; id: string; x: number; y: number }
  | { type: "resize"; id: string; w: number; h: number; x?: number; y?: number }
  | { type: "restore"; windows: Win[] }
  | { type: "closeAll" }
  | { type: "minimizeAll" }
  | { type: "cascade" }

export const winId = (app: AppId, arg?: string) => (arg ? `${app}:${arg}` : app)

const top = (windows: Win[]) => windows.reduce((max, w) => Math.max(max, w.z), 0)

export function focusedId(windows: Win[]): string | null {
  let best: Win | null = null
  for (const w of windows) if (!w.min && (!best || w.z > best.z)) best = w
  return best?.id ?? null
}

export function reduce(windows: Win[], action: Action): Win[] {
  switch (action.type) {
    case "open": {
      const id = winId(action.app, action.arg)
      const z = top(windows) + 1
      if (windows.some((w) => w.id === id)) {
        return windows.map((w) => (w.id === id ? { ...w, z, min: false } : w))
      }
      return [
        ...windows,
        {
          id,
          app: action.app,
          arg: action.arg,
          x: action.at?.x ?? null,
          y: action.at?.y ?? null,
          ...action.size,
          z,
          min: false,
          max: false,
        },
      ]
    }
    case "close":
      return windows.filter((w) => w.id !== action.id)
    case "focus": {
      const z = top(windows) + 1
      return windows.map((w) => (w.id === action.id ? { ...w, z, min: false } : w))
    }
    case "minimize":
      return windows.map((w) => (w.id === action.id ? { ...w, min: true } : w))
    case "toggleMax": {
      const z = top(windows) + 1
      return windows.map((w) => (w.id === action.id ? { ...w, max: !w.max, z, min: false } : w))
    }
    case "move":
      return windows.map((w) => (w.id === action.id ? { ...w, x: action.x, y: action.y } : w))
    case "resize":
      return windows.map((w) =>
        w.id === action.id
          ? { ...w, w: action.w, h: action.h, x: action.x ?? w.x, y: action.y ?? w.y }
          : w
      )
    case "restore":
      return action.windows
    case "closeAll":
      return []
    case "minimizeAll":
      return windows.map((w) => ({ ...w, min: true }))
    case "cascade": {
      // Na ordem da pilha: a de trás no canto, cada uma um degrau abaixo.
      const order = [...windows].filter((w) => !w.min).sort((a, b) => a.z - b.z)
      const step = new Map(order.map((w, i) => [w.id, i]))
      return windows.map((w) => {
        const i = step.get(w.id)
        return i === undefined ? w : { ...w, max: false, x: 12 + i * 26, y: 12 + i * 26 }
      })
    }
  }
}

/** O aviso do MSN que sobe do canto da tela. */
export interface Toast {
  /** Linha de cima, em negrito (o nome de quem entrou ou escreveu). */
  title: string
  body: string
  onClick?: () => void
  /** O som que toca junto: alguém entrou ou mensagem nova. */
  sound: "signin" | "message"
}

export interface Desktop {
  locale: Locale
  windows: Win[]
  focused: string | null
  phase: Phase
  open: (app: AppId, arg?: string) => void
  dispatch: (action: Action) => void
  setPhase: (phase: Phase) => void
  /** Um balão no canto da bandeja. `onClick` faz do balão um atalho. */
  notify: (title: string, body: string, onClick?: () => void) => void
  /** Abre um diálogo de sistema: desligar ou propriedades. */
  showTurnOff: () => void
  /** O aviso do MSN no canto, acima da bandeja. */
  toast: (toast: Toast) => void
  /**
   * Pisca o botão da janela na barra de tarefas (laranja, como no XP) até
   * ela vir para a frente.
   */
  flash: (win: Win) => void
  /** As janelas cujo botão está piscando. */
  attention: ReadonlySet<string>
}

export const DesktopContext = createContext<Desktop | null>(null)

export function useDesktop() {
  const value = useContext(DesktopContext)
  if (!value) throw new Error("useDesktop fora do <Desktop>")
  return value
}
