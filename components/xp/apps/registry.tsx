"use client"

import { projects, type Copy } from "@/data/site"
import type { IconName } from "../icons"
import type { AppId, Geometry, Win } from "../wm"
import { About } from "./About"
import { Cmd } from "./Cmd"
import { Contact } from "./Contact"
import { Display } from "./Display"
import { Journey } from "./Journey"
import { ProjectPage } from "./ProjectPage"
import { Projects } from "./Projects"
import { Pinball } from "./Pinball"
import { Recycle } from "./Recycle"
import { Minesweeper, Solitaire, SpaceCadet } from "./Embedded"
import { BugHunt } from "./BugHunt"
import { Klondike } from "./Klondike"
import { Msg, Run } from "./Run"
import { Chat, Contacts } from "./Messenger"
import { WordPad } from "./WordPad"

export interface AppDef {
  title: (t: Copy, arg?: string) => string
  icon: IconName
  size: Geometry
  resizable?: boolean
  /** Onde nasce: no meio (padrão), no canto de baixo (perto do Iniciar) ou à direita. */
  place?: "corner" | "right"
  /** Caixa de diálogo: só o botão de fechar na barra de título. */
  dialog?: boolean
  Component: (props: { win: Win }) => React.ReactNode
}

/** Cada app: o nome na barra de título, o ícone, o tamanho de nascença e o conteúdo. */
export const APPS: Record<AppId, AppDef> = {
  about: { title: (t) => t.apps.about, icon: "computer", size: { w: 440, h: 470 }, resizable: false, Component: About },
  projects: { title: (t) => t.apps.projects, icon: "folderOpen", size: { w: 720, h: 470 }, Component: Projects },
  project: {
    title: (_t, arg) => projects.find((p) => p.slug === arg)?.name ?? "",
    icon: "globe",
    size: { w: 640, h: 480 },
    Component: ProjectPage,
  },
  journey: { title: (t) => t.journey.title, icon: "taskmgr", size: { w: 460, h: 420 }, Component: Journey },
  contact: { title: (t) => t.contact.title, icon: "mail", size: { w: 560, h: 440 }, Component: Contact },
  cmd: { title: (t) => t.apps.cmd, icon: "cmd", size: { w: 600, h: 360 }, Component: Cmd },
  display: { title: (t) => t.apps.display, icon: "display", size: { w: 400, h: 470 }, resizable: false, Component: Display },
  recycle: { title: (t) => t.apps.recycle, icon: "recycleFull", size: { w: 560, h: 380 }, Component: Recycle },
  // O jogo é um canvas fixo de 600 × 440; a moldura soma 6 de largura e 32 de altura.
  pinball: {
    title: (t) => t.apps.spaceCadet,
    icon: "pinball",
    size: { w: 606, h: 472 },
    resizable: false,
    Component: SpaceCadet,
  },
  deploy: { title: (t) => t.apps.deploy, icon: "pinball", size: { w: 392, h: 720 }, Component: Pinball },
  run: { title: (t) => t.run.title, icon: "run", size: { w: 400, h: 178 }, resizable: false, dialog: true, place: "corner", Component: Run },
  msg: { title: (_t, arg) => arg ?? "", icon: "error", size: { w: 420, h: 138 }, resizable: false, dialog: true, Component: Msg },
  msn: { title: (t) => t.msn.title, icon: "msn", size: { w: 296, h: 520 }, place: "right", Component: Contacts },
  chat: { title: (t) => t.msn.chat, icon: "msn", size: { w: 560, h: 470 }, Component: Chat },
  // Os originais por iframe: a página de lá ocupa a janela (ver `Embedded.tsx`).
  mines: { title: (t) => t.apps.mines, icon: "mines", size: { w: 306, h: 384 }, Component: Minesweeper },
  solitaire: { title: (t) => t.apps.solitaire, icon: "solitaire", size: { w: 626, h: 474 }, Component: Solitaire },
  // Os próprios: o Caça-Bugs acerta o tamanho da janela pelo tabuleiro.
  bughunt: { title: (t) => t.apps.bughunt, icon: "bughunt", size: { w: 400, h: 500 }, resizable: false, Component: BugHunt },
  klondike: { title: (t) => t.apps.klondike, icon: "klondike", size: { w: 640, h: 500 }, Component: Klondike },
  cv: { title: (t) => `${t.wordpad.document} - ${t.wordpad.name}`, icon: "wordpad", size: { w: 760, h: 600 }, Component: WordPad },
}
