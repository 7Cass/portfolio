"use client"

import { motion, useInView, useAnimation, Variants } from "framer-motion"
import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

interface ScrollRevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: "up" | "down" | "left" | "right" | "none"
  distance?: number
  threshold?: number
  once?: boolean
}

export function ScrollReveal({
  children,
  className,
  delay = 0,
  direction = "up",
  distance = 60,
  threshold = 0.1,
  once = true,
}: ScrollRevealProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once, amount: threshold })
  const controls = useAnimation()

  useEffect(() => {
    if (isInView) {
      controls.start("visible")
    } else if (!once) {
      controls.start("hidden")
    }
  }, [isInView, controls, once])

  const getVariants = (): Variants => {
    const ease = [0.25, 0.4, 0.25, 1] as const

    switch (direction) {
      case "up":
        return {
          hidden: { y: distance, opacity: 0, transition: { duration: 0.6, ease } },
          visible: { y: 0, opacity: 1, transition: { duration: 0.6, delay, ease } },
        }
      case "down":
        return {
          hidden: { y: -distance, opacity: 0, transition: { duration: 0.6, ease } },
          visible: { y: 0, opacity: 1, transition: { duration: 0.6, delay, ease } },
        }
      case "left":
        return {
          hidden: { x: distance, opacity: 0, transition: { duration: 0.6, ease } },
          visible: { x: 0, opacity: 1, transition: { duration: 0.6, delay, ease } },
        }
      case "right":
        return {
          hidden: { x: -distance, opacity: 0, transition: { duration: 0.6, ease } },
          visible: { x: 0, opacity: 1, transition: { duration: 0.6, delay, ease } },
        }
      case "none":
        return {
          hidden: { opacity: 0, transition: { duration: 0.6, ease } },
          visible: { opacity: 1, transition: { duration: 0.6, delay, ease } },
        }
    }
  }

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={controls}
      variants={getVariants()}
      className={cn("", className)}
    >
      {children}
    </motion.div>
  )
}
