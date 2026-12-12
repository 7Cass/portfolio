"use client"

import { useEffect, useRef } from "react"

/**
 * O cursor do XP desenhado pela página, só na faixa da borda de baixo e da
 * direita.
 *
 * Um cursor de site que passaria da borda da janela vira o do sistema no
 * Chrome (contra site que imita a interface do navegador) — medido: vale até
 * para uma seta de 16 px. A seta tem 20 de altura e a barra de tarefas, 30:
 * apontar na metade de baixo dela já passaria da borda.
 *
 * Ali, cada `--cursor-*` vira um cursor transparente de 1 px com o nome
 * dentro (o navegador aceita), e este componente lê qual cursor o elemento sob
 * o mouse pediu e desenha o PNG 2x dele no lugar. Fora da faixa, nada muda:
 * cursor de verdade, sem atraso.
 */
const KINDS = ["arrow", "hand", "busy", "nwse"] as const
type Kind = (typeof KINDS)[number]

/** Faixa da borda, em px de CSS: onde o maior cursor (21 × 23, a ampulheta) passaria dela. */
const EDGE_BOTTOM = 24
const EDGE_RIGHT = 22

const ghost = (kind: Kind) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1' id='xp-${kind}'/%3E") 0 0, none`

interface Art {
  src: string
  w: number
  h: number
  x: number
  y: number
}

/** O PNG 2x e o ponto quente de cada cursor, lidos das variáveis do CSS. */
function readArt(): Partial<Record<Kind, Art>> {
  const style = getComputedStyle(document.documentElement)
  const out: Partial<Record<Kind, Art>> = {}
  for (const kind of KINDS) {
    const value = style.getPropertyValue(`--cursor-${kind}`)
    const urls = [...value.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1])
    const spot = /\)\s*(\d+)\s+(\d+)\s*,\s*[\w-]+\s*$/.exec(value)
    if (urls.length < 2 || !spot) continue
    // Largura e altura do PNG 1x, direto do cabeçalho (IHDR), sem esperar decodificar.
    const head = atob(urls[0].slice(urls[0].indexOf(",") + 1, urls[0].indexOf(",") + 33))
    const int = (at: number) => ((head.charCodeAt(at) << 24) | (head.charCodeAt(at + 1) << 16) | (head.charCodeAt(at + 2) << 8) | head.charCodeAt(at + 3)) >>> 0
    out[kind] = { src: urls[1], w: int(16), h: int(20), x: Number(spot[1]), y: Number(spot[2]) }
  }
  return out
}

export function SoftCursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    const node = ref.current
    if (!node) return
    let art: Partial<Record<Kind, Art>> | null = null
    let inside = false
    let shown: Kind | null = null
    let last: { x: number; y: number; target: EventTarget | null } | null = null

    const enter = () => {
      inside = true
      for (const kind of KINDS) root.style.setProperty(`--cursor-${kind}`, ghost(kind))
    }
    const leave = () => {
      inside = false
      for (const kind of KINDS) root.style.removeProperty(`--cursor-${kind}`)
      hide()
    }
    const hide = () => {
      shown = null
      node.style.display = "none"
    }

    // Desenha no próprio evento, sem esperar o quadro seguinte: na troca entre o
    // cursor de verdade e o desenhado não fica um quadro sem nenhum.
    const draw = () => {
      if (!last || !inside) return
      const el = last.target instanceof Element ? last.target : null
      const cursor = el ? getComputedStyle(el).cursor : ""
      const kind = /id='xp-(\w+)'|id%3D'xp-(\w+)'/.exec(cursor)
      const name = (kind?.[1] ?? kind?.[2]) as Kind | undefined
      const a = name ? art?.[name] : undefined
      if (!name || !a) return hide()
      if (shown !== name) {
        shown = name
        node.style.backgroundImage = `url("${a.src}")`
        node.style.width = `${a.w}px`
        node.style.height = `${a.h}px`
      }
      node.style.display = "block"
      node.style.transform = `translate(${last.x - a.x}px, ${last.y - a.y}px)`
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      const near = event.clientY > window.innerHeight - EDGE_BOTTOM || event.clientX > window.innerWidth - EDGE_RIGHT
      if (near !== inside) {
        if (near) {
          art ??= readArt()
          enter()
        } else leave()
      }
      if (!near) return
      last = { x: event.clientX, y: event.clientY, target: event.target }
      draw()
    }
    // O mouse saiu da página ou entrou num iframe (um jogo): lá o cursor é de lá.
    const onOut = (event: PointerEvent) => {
      const to = event.relatedTarget
      if (!to || (to instanceof Element && to.tagName === "IFRAME")) hide()
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    document.addEventListener("pointerout", onOut, { passive: true })
    window.addEventListener("blur", hide)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerout", onOut)
      window.removeEventListener("blur", hide)
      leave()
    }
  }, [])

  return <div ref={ref} className="xp-soft-cursor" aria-hidden="true" />
}
