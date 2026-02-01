"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import { ThemeToggle } from "./ThemeToggle"

const navTransition = {
  duration: 0.4,
  ease: [1, 1, 1, 1] as const,
}

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navItems = [
    { label: "Serviços", href: "#services" },
    { label: "Trajetória", href: "#experience" },
    { label: "Projetos", href: "#projects" },
    { label: "Contato", href: "#contact" },
  ]

  return (
    <motion.nav className="fixed top-0 left-0 right-0 z-50 pt-4">
      {/* Container único com todas as propriedades visuais */}
      <motion.div
        layout
        animate={{
          backgroundColor: isScrolled
            ? "hsl(var(--card) / 0.85)"
            : "hsl(var(--card) / 0.95)",
          boxShadow: isScrolled
            ? "0 12px 40px rgba(0, 0, 0, 0.12), 0 4px 12px rgba(0, 0, 0, 0.08)"
            : "none",
          y: isScrolled ? 2 : 0,
        }}
        transition={navTransition}
        className={`mx-auto h-20 border backdrop-blur-md transition-all duration-400 ${isScrolled
          ? "max-w-[900px] rounded-2xl border-border/70"
          : "max-w-[900px] rounded-2xl border-border/50"
          }`}
        style={{
          backdropFilter: isScrolled ? "blur(20px)" : "blur(8px)",
          transition: "backdrop-filter 0.4s ease-out",
        }}
      >
        <div className="px-6 md:px-12 h-full flex items-center justify-between">
          {/* Logo */}
          <motion.a
            href="#"
            layout="position"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ ...navTransition, delay: 0.2 }}
            className="font-semibold text-foreground text-lg"
          >
            JP
          </motion.a>

          {/* Navigation Links */}
          <motion.ul layout="position" className="hidden lg:flex items-center gap-7">
            {navItems.map((item, index) => (
              <li key={item.label}>
                <motion.a
                  href={item.href}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...navTransition, delay: index * 0.08 + 0.2 }}
                  className="relative group text-sm text-secondary hover:text-primary transition-colors px-2"
                >
                  {item.label}
                  <motion.span
                    className="absolute -bottom-1 left-0 h-[1px] bg-primary"
                    initial={{ width: 0 }}
                    whileHover={{ width: "100%" }}
                    transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] as const }}
                  />
                </motion.a>
              </li>
            ))}
          </motion.ul>

          {/* Mobile Navigation - simplified */}
          <motion.ul layout="position" className="flex lg:hidden items-center gap-4 md:gap-6">
            {navItems.slice(0, 3).map((item, index) => (
              <li key={item.label}>
                <motion.a
                  href={item.href}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...navTransition, delay: index * 0.08 + 0.2 }}
                  className="relative group text-xs md:text-sm text-secondary hover:text-primary transition-colors px-1 md:px-2"
                >
                  {item.label}
                </motion.a>
              </li>
            ))}
          </motion.ul>

          {/* Right side actions */}
          <motion.div layout="position" className="flex items-center gap-4">
            <ThemeToggle />

            <motion.a
              href="mailto:jaaopbr@gmail.com"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...navTransition, delay: 0.5 }}
              className="hidden md:block border border-border rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-0.5 transition-all px-5 py-2.5 text-sm"
            >
              Vamos conversar
            </motion.a>
          </motion.div>
        </div>
      </motion.div>
    </motion.nav>
  )
}
