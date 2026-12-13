"use client"

import { useEffect, useRef, useState } from "react"
import { copy, type Copy } from "@/data/site"
import { useDesktop, type Win } from "../wm"

/**
 * Os jogos do XP de verdade, por iframe: versões web feitas por terceiros e
 * hospedadas por eles. Nada desses jogos mora neste repositório.
 *
 * - Pinball: a versão em WebAssembly feita a partir da descompilação do jogo.
 *   A página de lá desenha uma moldura em volta de um canvas fixo de
 *   600 × 440; o iframe é recortado (`crop`) para só o canvas aparecer, e
 *   escala para caber quando a janela é menor.
 * - Campo Minado: o do 98.js (projeto aberto que recria o Windows 98; o do
 *   XP era o mesmo jogo cinza). A página ocupa a janela toda.
 * - Paciência: o Klondike do 0xe1f, com o baralho da época. Ocupa a janela.
 *
 * Clicar dentro de um iframe não chega aqui como `pointerdown`. Com a janela
 * atrás, uma película transparente cobre o jogo: o primeiro clique traz a
 * janela para a frente (o `pointerdown` da moldura faz isso) e a película
 * some. O `blur` da página cobre o resto (foco que foi para o iframe pelo
 * teclado).
 *
 * O iframe só existe com a janela aberta: o jogo só é baixado quando alguém
 * abre.
 */
interface Game {
  src: string
  title: (t: Copy) => string
  /** O pedaço da página de lá que aparece: tamanho fixo, a partir de (x, y). */
  crop?: { w: number; h: number; x: number; y: number }
}

export const GAMES = {
  pinball: {
    // O endereço antigo (alula.github.io/SpaceCadetPinball) agora redireciona para
    // http://, que o navegador bloqueia dentro de um site https (conteúdo misto).
    src: "https://pinball.alula.me/",
    title: (t) => t.apps.spaceCadet,
    crop: { w: 600, h: 440, x: 10, y: 30 },
  },
  mines: { src: "https://98.js.org/programs/minesweeper/", title: (t) => t.apps.mines },
  solitaire: { src: "https://0xe1f.github.io/solitaire/", title: (t) => t.apps.solitaire },
} satisfies Record<string, Game>

function Embedded({ win, game }: { win: Win; game: Game }) {
  const { locale, focused, dispatch } = useDesktop()
  const frame = useRef<HTMLIFrameElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const active = focused === win.id && !win.min
  const crop = game.crop

  useEffect(() => {
    const node = box.current
    if (!node || !crop) return
    const fit = () => setScale(Math.min(1, node.clientWidth / crop.w, node.clientHeight / crop.h))
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(node)
    return () => observer.disconnect()
  }, [crop])

  // Janela na frente: o teclado vai para o jogo.
  useEffect(() => {
    if (active) frame.current?.focus()
  }, [active])

  useEffect(() => {
    const onBlur = () => {
      window.setTimeout(() => {
        if (document.activeElement === frame.current) dispatch({ type: "focus", id: win.id })
      })
    }
    window.addEventListener("blur", onBlur)
    return () => window.removeEventListener("blur", onBlur)
  }, [dispatch, win.id])

  const iframe = (
    <iframe
      ref={frame}
      src={game.src}
      title={game.title(copy[locale])}
      allow="autoplay; fullscreen; gamepad"
      style={
        crop
          ? { left: -crop.x, top: -crop.y, width: crop.w + crop.x * 2, height: crop.h + crop.y + 10 }
          : { inset: 0, width: "100%", height: "100%" }
      }
    />
  )
  const shield = !active && <div className="xp-embed-shield" aria-hidden="true" />

  return (
    <div ref={box} className={crop ? "xp-embed is-cropped" : "xp-embed"}>
      {crop ? (
        <div
          className="xp-embed-clip"
          style={{ width: crop.w, height: crop.h, transform: scale < 1 ? `scale(${scale})` : undefined }}
        >
          {iframe}
          {shield}
        </div>
      ) : (
        <>
          {iframe}
          {shield}
        </>
      )}
    </div>
  )
}

export const SpaceCadet = ({ win }: { win: Win }) => <Embedded win={win} game={GAMES.pinball} />
export const Minesweeper = ({ win }: { win: Win }) => <Embedded win={win} game={GAMES.mines} />
export const Solitaire = ({ win }: { win: Win }) => <Embedded win={win} game={GAMES.solitaire} />
