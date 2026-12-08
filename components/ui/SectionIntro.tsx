"use client"

import { RevealText } from "./RevealText"
import { SectionHead } from "./SectionHead"

interface SectionIntroProps {
  index: string
  label: string
  title: string
  className?: string
}

/**
 * Rótulo numerado e título. Antes havia uma coluna de ficha técnica à direita,
 * criada só para a metade direita da tela não ficar vazia — que é exatamente
 * o que ela deve poder ficar.
 */
export function SectionIntro({
  index,
  label,
  title,
  className,
}: SectionIntroProps) {
  return (
    <div className={className}>
      <SectionHead index={index} label={label} />

      {/* A medida vai na h2, nao no wrapper: `ch` mede pela fonte do proprio
          elemento, e no wrapper ela resolvia contra o texto de corpo. */}
      <h2 className="mt-7 max-w-[18ch] text-h2 font-medium leading-[0.92] tracking-[-0.035em] text-balance md:mt-9">
        <RevealText>{title}</RevealText>
      </h2>
    </div>
  )
}
