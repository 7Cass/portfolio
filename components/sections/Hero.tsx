"use client"

import { motion } from "framer-motion"
import { fast, transition } from "@/lib/motion"
import { Magnetic } from "@/components/ui/Magnetic"
import { RevealText } from "@/components/ui/RevealText"
import { FieldLayer } from "@/components/three/FieldLayer"

export function Hero() {
  return (
    <section className="relative isolate grain min-h-[100svh] overflow-hidden">
      {/* Uma nevoa so, larga e muito rala, ancorada fora do eixo. Ela existe
          para o primeiro quadro: antes de qualquer gesto o campo e um
          reticulado parado, e sem um centro de luz a secao seria um
          retangulo preto uniforme. Quem faz a luz depois disso e a onda —
          esta camada e o piso. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            "radial-gradient(46% 48% at 68% 46%, color-mix(in srgb, var(--field-glow) var(--field-veil), transparent) 0%, transparent 70%)",
            "radial-gradient(72% 62% at 78% 62%, color-mix(in srgb, var(--field-glow) var(--field-veil-soft), transparent) 0%, transparent 74%)",
          ].join(", "),
        }}
      />

      {/* A superficie que responde ao ponteiro. Mora aqui dentro, e nao
          atras da pagina: e peca de abertura e dura uma tela. */}
      <FieldLayer />

      {/* As cortinas. Todas terminam em `bg/0` e nunca em `transparent`:
          `transparent` e preto com alfa zero, entao no tema claro o meio do
          degrade passa por cinza e o papel encardia. */}

      {/* A coluna do texto, nao uma faixa no rodape: a copy esta toda a
          esquerda, e e so ela que precisa de chao. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[68%] bg-gradient-to-r from-bg via-bg/92 to-bg/0"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[20%] bg-gradient-to-t from-bg to-bg/0" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-bg to-bg/0" />
      {/* Vinheta: so as quinas voltam para o fundo. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 86% at 64% 50%, rgb(0 0 0 / 0) 0%, rgb(0 0 0 / 0) 48%, var(--color-bg) 94%)",
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[92rem] flex-col justify-center gap-8 px-6 pt-24 pb-16 md:px-10 lg:px-16">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...fast, delay: 0.1 }}
          className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-micro uppercase tracking-[0.24em] text-fg-muted"
        >
          <span className="flex items-center gap-2">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping bg-accent-line opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 bg-accent-line" />
            </span>
            Disponível para projetos
          </span>
        </motion.div>

        <div>
          {/* Tres linhas explicitas em vez de deixar o texto quebrar sozinho:
              a composicao fica identica em qualquer largura de tela. */}
          <h1 className="text-display font-medium leading-[0.85] tracking-[-0.045em]">
            <span className="block">
              <RevealText immediate>Eu construo o que</RevealText>
            </span>
            <span className="block">
              <RevealText immediate delay={0.16}>
                sua operação
              </RevealText>
            </span>
            {/* O realce fica so em "na mao": .emph pinta uma marca violeta atras
                do texto no tema claro, e a linha inteira viraria um bloco. */}
            <span className="block">
              <RevealText immediate delay={0.32}>
                ainda faz
              </RevealText>{" "}
              <RevealText className="emph" immediate delay={0.44}>
                na mão.
              </RevealText>
            </span>
          </h1>

          {/* Coluna unica: titulo, texto e botoes na mesma margem esquerda.
              A versao anterior jogava o paragrafo para a coluna 7 e abria um
              vao morto no meio. Agora o campo 3D fica com a metade direita. */}
          <div className="mt-10 md:mt-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: 0.7 }}
              className="max-w-[40rem]"
            >
              {/* Tres frases curtas em vez de duas longas com lista interna:
                  a versao anterior enfileirava tres sintomas com virgula e
                  emendava num "transformo isso em produto: desenho, construo
                  e coloco no ar", que e onde a leitura em voz alta travava.
                  text-pretty evita a viuva no fim. */}
              <p className="border-t border-line pt-6 text-lead leading-[1.55] text-pretty text-fg-muted">
                Planilha preenchida toda semana. Processo que só uma pessoa
                sabe tocar. Eu desenho, construo e coloco no ar o produto que
                aposenta isso — com IA só onde ela paga o próprio custo.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Magnetic>
                  <a
                    href="#contato"
                    data-cursor="Falar"
                    className="group inline-flex items-center gap-3 rounded-full bg-accent px-7 py-4 text-sm font-medium text-accent-ink"
                  >
                    Começar um projeto
                    <span className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
                      →
                    </span>
                  </a>
                </Magnetic>

                <Magnetic strength={0.22}>
                  <a
                    href="#trajetoria"
                    data-cursor="Ver"
                    className="inline-flex items-center rounded-full border border-line-strong px-7 py-4 text-sm font-medium text-fg hover:border-accent-line hover:text-accent-text"
                  >
                    Onde já rodou
                  </a>
                </Magnetic>
              </div>
            </motion.div>
          </div>
        </div>

      </div>
    </section>
  )
}
