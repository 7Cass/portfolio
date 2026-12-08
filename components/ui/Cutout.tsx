"use client"

import { motion, useMotionTemplate, useMotionValue } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { lensFocus } from "@/lib/lens"
import { useFinePointer } from "@/lib/pointer"
import { cn } from "@/lib/utils"

interface CutoutProps {
  /** Classes da laje: cor de fundo e o que mais ela precisar. */
  className?: string
}

/**
 * A laje que o cursor perfura.
 *
 * O reticulado da lente mora numa camada fixa atras da pagina, entao qualquer
 * secao com fundo proprio o esconde. Em vez de rebaixar o fundo — que era o
 * que dava a leitura de secao e ja custou um contraste de 1.04:1 uma vez —
 * a laje ganha um furo no mesmo ponto e do mesmo tamanho da abertura da lente.
 * O gesto passa a ser literal: o cursor atravessa o papel.
 *
 * Precisa ser irmao do conteudo, com o conteudo em `relative z-10`: um filho
 * absoluto pinta acima do texto estatico do pai.
 */
export function Cutout({ className }: CutoutProps) {
  const fine = useFinePointer()
  const host = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  const x = useMotionValue(-9999)
  const y = useMotionValue(-9999)
  const r = useMotionValue(0)

  // A laje rola com a pagina e a lente e medida contra a janela. O retangulo
  // muda a cada frame de rolagem, entao ele e lido no mesmo passo — nao vale
  // guardar em estado.
  useEffect(() => {
    if (!fine || !near) return

    let frame = 0
    const tick = () => {
      const box = host.current?.getBoundingClientRect()
      if (box) {
        x.set(lensFocus.x - box.left)
        y.set(lensFocus.y - box.top)
        r.set(lensFocus.radius)
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [fine, near, x, y, r])

  useEffect(() => {
    const node = host.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "20% 0px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // O buraco e o negativo da abertura: transparente no centro, opaco fora.
  // As paradas repetem a queda do shader para o furo ter a mesma borda.
  const mask = useMotionTemplate`radial-gradient(circle ${r}px at ${x}px ${y}px, transparent 0%, transparent 78%, #000 100%)`

  // Sempre o MESMO no, com ou sem ponteiro fino — so a mascara entra e sai.
  //
  // Antes havia dois returns, um <div> simples e um motion.div, e o `ref`
  // pulava de um para o outro quando `fine` resolvia. O IntersectionObserver
  // e montado uma vez e ficava observando o no antigo, ja descartado: como
  // `fine` so vira true depois da montagem e a Trajetoria nasce fora da tela,
  // a unica leitura que o observer chegou a fazer foi `false`, e `near`
  // congelava ali. O loop de rAF nunca rodava, o raio ficava em 0 e o furo
  // nunca abria. A laje so parecia funcionar porque estava em 80% de opacidade
  // e deixava o reticulado entrever por baixo — o que escondeu o bug.
  return (
    <motion.div
      ref={host}
      aria-hidden="true"
      // Sem ponteiro fino a mascara sai de cena explicitamente: deixar o
      // ultimo valor congelaria um furo parado no meio da secao.
      style={
        fine
          ? { WebkitMaskImage: mask, maskImage: mask }
          : { WebkitMaskImage: "none", maskImage: "none" }
      }
      className={cn("absolute inset-0 z-0", className)}
    />
  )
}
