"use client"

import { Canvas } from "@react-three/fiber"
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion"
import { useEffect, useMemo, useRef, useState } from "react"
import { useTheme } from "@/components/ThemeProvider"
import {
  getPointerState,
  subscribePointerMove,
  subscribePointerState,
  trackPointer,
  useFinePointer,
} from "@/lib/pointer"
import { Field } from "./Field"

function readToken(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
  return value || fallback
}

/** Lado da celula em pixels de CSS. No mobile a celula abre: menos
 *  instancias numa GPU pior, e um passo pequeno numa tela estreita vira
 *  poeira em vez de malha. */
const CELL = 46
const CELL_MOBILE = 38

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas")
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    )
  } catch {
    return false
  }
}

/**
 * A superficie do hero. Vive dentro da secao, nao atras da pagina inteira:
 * como fundo permanente ela disputaria a leitura de tres secoes de texto e o
 * ponteiro nunca saberia se esta mexendo na malha ou na copy. Da Trajetoria
 * para baixo quem responde ao cursor e a lente (`LensCanvas`).
 *
 * Este arquivo concentra as protecoes — WebGL, `prefers-reduced-motion`,
 * celula maior no mobile, `IntersectionObserver` e aba em segundo plano — e
 * a leitura do ponteiro. O desenho inteiro esta em `Field`.
 */
export default function FieldCanvas() {
  const { theme } = useTheme()
  const fine = useFinePointer()
  const host = useRef<HTMLDivElement>(null)

  /** Uma leitura so, mutavel, lida uma vez por frame. Virar estado de React
   *  daria um re-render por movimento do mouse. */
  const pointer = useRef({ x: 0, y: 0, inside: false, pressed: false })

  const [ready, setReady] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const [awake, setAwake] = useState(true)
  const [reduced, setReduced] = useState(false)
  const [cell, setCell] = useState(CELL)

  useEffect(() => {
    setReady(supportsWebGL())

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sizeQuery = window.matchMedia("(max-width: 768px)")

    const sync = () => {
      setReduced(motionQuery.matches)
      setCell(sizeQuery.matches ? CELL_MOBILE : CELL)
    }

    sync()
    motionQuery.addEventListener("change", sync)
    sizeQuery.addEventListener("change", sync)
    return () => {
      motionQuery.removeEventListener("change", sync)
      sizeQuery.removeEventListener("change", sync)
    }
  }, [])

  // O halo que acompanha a mao. Motion value e nao estado: ele escreve
  // transform a cada movimento.
  const glowX = useMotionValue(-400)
  const glowY = useMotionValue(-400)
  const haloX = useSpring(glowX, { stiffness: 140, damping: 22, mass: 0.6 })
  const haloY = useSpring(glowY, { stiffness: 140, damping: 22, mass: 0.6 })
  const haloOpacity = useMotionValue(0)

  // O canvas fica atras do texto com pointer-events: none, entao o r3f nunca
  // receberia o ponteiro. A posicao vem do rastreio compartilhado e e
  // convertida contra o retangulo da SECAO, nao contra a janela: o hero sobe
  // com a rolagem e a onda seguiria deslocada do cursor.
  useEffect(() => {
    const stop = trackPointer()

    const unsubscribeMove = subscribePointerMove((x, y) => {
      const box = host.current?.getBoundingClientRect()
      if (!box || box.width === 0 || box.height === 0) return
      pointer.current.x = ((x - box.left) / box.width) * 2 - 1
      pointer.current.y = -((y - box.top) / box.height) * 2 + 1
      glowX.set(x - box.left)
      glowY.set(y - box.top)
    })

    const unsubscribeState = subscribePointerState(() => {
      const state = getPointerState()
      pointer.current.inside = state.inside
      pointer.current.pressed = state.pressed
      haloOpacity.set(state.inside ? 1 : 0)
    })

    return () => {
      unsubscribeMove()
      unsubscribeState()
      stop()
    }
  }, [glowX, glowY, haloOpacity])

  // Duas razoes para parar o loop: a secao saiu da tela, ou a aba foi para o
  // segundo plano.
  useEffect(() => {
    const node = host.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { rootMargin: "10% 0px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const sync = () => setAwake(document.visibilityState === "visible")
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => document.removeEventListener("visibilitychange", sync)
  }, [])

  // Avanco do hero, nao da pagina. A malha precisa ter sumido quando a lente
  // entra (~0.62vh), senao as duas dividem a tela e a pagina fica com dois
  // fundos concorrentes.
  const { scrollYProgress } = useScroll({
    target: host,
    offset: ["start start", "end start"],
  })
  const eased = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 26,
    mass: 0.4,
  })
  const opacity = useTransform(eased, [0, 0.34, 0.6], [1, 0.72, 0])

  const palette = useMemo(
    () => ({
      base: readToken("--field-base", "#4c46c8"),
      accent: readToken("--field-accent", "#cfd0ff"),
    }),
    // Os tokens mudam junto com a classe de tema no <html>.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  )

  return (
    <motion.div
      ref={host}
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-0"
      aria-hidden="true"
    >
      {/* O halo. So no escuro e so em ponteiro fino: sobre papel ele nao soma
          com nada e vira uma mancha cinza, e no toque nao ha mao para
          seguir. Ele nao e enfeite — a crista do campo e violeta puro, e sem
          um halo em volta ela le como quadrado pintado em vez de luz. */}
      {theme === "dark" && fine && !reduced && (
        <motion.div
          style={{ x: haloX, y: haloY, opacity: haloOpacity }}
          className="absolute top-0 left-0"
        >
          <div
            className="h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(closest-side, color-mix(in srgb, var(--field-glow) 46%, transparent), transparent 72%)",
            }}
          />
        </motion.div>
      )}

      {/* Sem WebGL, ou com movimento reduzido, a superficie e uma textura
          parada em CSS — a mesma malha, sem uma linha de GPU.
          O caminho antigo mantinha o canvas vivo em `demand` e tinha dois
          problemas: ele congelava no PRIMEIRO desenho, feito quando o canvas
          ainda nao tinha o tamanho final (sobrava um punhado de ladrilhos
          gigantes no meio da tela), e uma troca de tema nao repintava nada,
          porque ninguem pedia quadro novo. Uma cena que nao anima nao
          precisa de um renderizador. */}
      {(!ready || reduced) && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in srgb, var(--field-base) 34%, transparent) 2.4px, transparent 2.6px)",
            backgroundSize: `${cell}px ${cell}px`,
          }}
        />
      )}

      {ready && !reduced && (
        <Canvas
          frameloop={onScreen && awake ? "always" : "never"}
          dpr={[1, 1.75]}
          gl={{ antialias: false, powerPreference: "high-performance" }}
          // De frente, sem angulo e sem horizonte: a malha e uma superficie
          // vista de cara, e qualquer inclinacao a transformaria em chao.
          camera={{ position: [0, 0, 8], fov: 46 }}
          style={{ pointerEvents: "none" }}
        >
          <Field
            pointer={pointer}
            base={palette.base}
            accent={palette.accent}
            additive={theme === "dark"}
            cell={cell}
          />
        </Canvas>
      )}
    </motion.div>
  )
}
