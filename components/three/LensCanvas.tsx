"use client"

import { Canvas } from "@react-three/fiber"
import { motion, useScroll, useTransform } from "framer-motion"
import { useEffect, useMemo, useRef, useState } from "react"
import { useTheme } from "@/components/ThemeProvider"
import { apertureFor } from "@/lib/lens"
import { trackPointer, useFinePointer, usePointerState } from "@/lib/pointer"
import { Lattice } from "./Lattice"

/**
 * A lente: o reticulado que existe atras da pagina inteira, mas so aparece
 * dentro do furo que o cursor abre.
 *
 * A superficie do hero e peca de abertura — ela se mostra sozinha. Daqui para
 * baixo o texto e que manda, e um fundo animado permanente competiria com ele
 * a leitura toda. Entao o 3D deixa de ser cenario e vira gesto: so existe
 * enquanto a mao esta em cima, e some quando ela sai.
 */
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

function readToken(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
  return value || fallback
}

export default function LensCanvas() {
  const { theme } = useTheme()
  const fine = useFinePointer()
  const pointer = usePointerState()

  const [ready, setReady] = useState(false)
  const [awake, setAwake] = useState(false)
  const [past, setPast] = useState(false)
  const [fold, setFold] = useState(1080)

  const drift = useRef(0)

  useEffect(() => setReady(supportsWebGL()), [])

  // Um unico rastreio para a pagina toda; o cursor pede o mesmo.
  useEffect(() => {
    if (!fine) return
    return trackPointer()
  }, [fine])

  useEffect(() => {
    const sync = () => setFold(window.innerHeight)
    sync()
    window.addEventListener("resize", sync)
    return () => window.removeEventListener("resize", sync)
  }, [])

  useEffect(() => {
    const sync = () => setAwake(document.visibilityState === "visible")
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => document.removeEventListener("visibilitychange", sync)
  }, [])

  // A lente entra quando o hero sai. Os dois campos nunca dividem a tela: um
  // fundo cheio somado a um furo seria ruido, nao profundidade.
  const { scrollY, scrollYProgress } = useScroll()
  const opacity = useTransform(scrollY, [fold * 0.62, fold * 0.98], [0, 1])

  useEffect(() => scrollY.on("change", (v) => setPast(v > fold * 0.55)), [scrollY, fold])
  useEffect(() => scrollYProgress.on("change", (v) => {
    drift.current = v
  }), [scrollYProgress])

  const palette = useMemo(
    () => ({
      base: readToken("--lens-base", "#8fa6c4"),
      accent: readToken("--lens-accent", "#7fb6ff"),
    }),
    // Os tokens mudam junto com a classe de tema no <html>.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  )

  if (!fine || !ready) return null

  return (
    <motion.div
      style={{ opacity }}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    >
      <Canvas
        frameloop={past && awake ? "always" : "never"}
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 5.4], fov: 38 }}
        style={{ pointerEvents: "none" }}
      >
        <Lattice
          base={palette.base}
          accent={palette.accent}
          radius={apertureFor(pointer)}
          drift={drift}
          animate
        />
      </Canvas>
    </motion.div>
  )
}
