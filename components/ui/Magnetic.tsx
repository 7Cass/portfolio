"use client"

import { motion, useMotionValue, useSpring } from "framer-motion"
import { useRef } from "react"
import { useFinePointer } from "@/lib/pointer"

/** Puxa o filho na direção do cursor. Só em mouse, sem movimento reduzido. */
export function Magnetic({
  children,
  className,
  strength = 0.3,
}: {
  children: React.ReactNode
  className?: string
  strength?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const enabled = useFinePointer()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 240, damping: 18, mass: 0.4 })
  const springY = useSpring(y, { stiffness: 240, damping: 18, mass: 0.4 })

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x: springX, y: springY }}
      onPointerMove={(event) => {
        if (!enabled || !ref.current) return
        const box = ref.current.getBoundingClientRect()
        x.set((event.clientX - (box.left + box.width / 2)) * strength)
        y.set((event.clientY - (box.top + box.height / 2)) * strength)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}
