"use client"

import { motion } from "framer-motion"
import { useSyncExternalStore } from "react"
import { site } from "@/data/site"
import { fadeUp, stagger, transition, viewport } from "@/lib/motion"
import { Magnetic } from "@/components/ui/Magnetic"
import { Mark } from "@/components/ui/Mark"
import { SectionIntro } from "@/components/ui/SectionIntro"

const socials = [
  { label: "GitHub", href: site.github },
  { label: "LinkedIn", href: site.linkedin },
]

const noop = () => () => {}

/**
 * O ano do rodapé. A página é estática: `new Date()` direto no render saía
 * congelado no ano do build e, na virada, o cliente hidratava com outro
 * número — erro de hidratação. O servidor entrega vazio e o cliente
 * preenche, como o relógio do header.
 */
function useYear() {
  return useSyncExternalStore(
    noop,
    () => new Date().getFullYear(),
    () => null
  )
}

/**
 * O e-mail é o único gesto grande. Saíram a ficha de disponibilidade, o botão
 * de copiar com preenchimento de destaque e o rodapé com a lista de tecnologias — as
 * três diziam menos do que ocupavam.
 */
export function Contact() {
  const year = useYear()

  return (
    <section id="contato" className="relative isolate scroll-mt-20 grain">
      <div className="mx-auto w-full max-w-[92rem] px-6 py-24 md:px-10 md:py-32 lg:px-16">
        <SectionIntro index="02" label="Contato" title="Me conta o que precisa existir." />

        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          transition={transition}
          className="mt-12 max-w-[52ch] text-lead leading-[1.55] text-pretty text-fg-muted md:mt-16"
        >
          Manda o que precisa existir, para quem e quando. Respondo em{" "}
          {site.reply} — inclusive quando a resposta é que não sou a pessoa
          certa.
        </motion.p>

        <Magnetic strength={0.12}>
          <motion.a
            href={`mailto:${site.email}`}
            data-cursor="Escrever"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            transition={transition}
            className="group mt-10 inline-block text-[clamp(1.6rem,5vw,4.5rem)] font-medium leading-none tracking-[-0.04em] break-words md:mt-14"
          >
            <span className="relative inline-block pb-2">
              {site.email}
              <motion.span
                aria-hidden="true"
                variants={{
                  hidden: { scaleX: 0 },
                  visible: { scaleX: 1 },
                }}
                transition={{ duration: 1, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent-line"
              />
            </span>
          </motion.a>
        </Magnetic>

        <motion.div
          variants={stagger(0.06, 0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-line pt-6 font-mono text-micro uppercase tracking-[0.18em] text-fg-faint md:mt-24"
        >
          {socials.map((social) => (
            <motion.a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Abrir"
              variants={fadeUp}
              className="transition-colors hover:text-accent-text"
            >
              {social.label} <span aria-hidden="true">↗</span>
            </motion.a>
          ))}

          <motion.span variants={fadeUp} className="tnum ml-auto">
            © {year}
          </motion.span>
        </motion.div>

        {/* Ponto final da pagina. A marca monta e a ultima coisa que sobra na
            tela e a disponibilidade — que antes so aparecia no hero. */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.6 }}
          className="mt-28 flex flex-col items-center gap-6 md:mt-40"
        >
          {/* A marca fecha a pagina rodando a onda: aqui ela so aparece no
              fim da leitura, entao o loop nao vira ruido de fundo como
              viraria no header, que e fixo. */}
          <motion.span
            variants={{
              hidden: { opacity: 0, scale: 0.82 },
              visible: { opacity: 1, scale: 1 },
            }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="block h-10 w-10 text-fg-faint"
          >
            <Mark wave />
          </motion.span>

          <motion.span
            variants={fadeUp}
            transition={{ ...transition, delay: 0.25 }}
            className="flex items-center gap-2.5 font-mono text-micro uppercase tracking-[0.24em] text-fg-muted"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping bg-accent-line opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 bg-accent-line" />
            </span>
            Disponível para projetos
          </motion.span>
        </motion.div>
      </div>
    </section>
  )
}
