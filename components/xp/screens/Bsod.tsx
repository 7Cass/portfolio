"use client"

import { useEffect, useRef } from "react"
import { copy, type Locale } from "@/data/site"
import { useAnyInput } from "./Off"

/** O código técnico não tem língua: é igual nas duas. */
const STOP = "*** STOP: 0x0000007B (0xF78D2524, 0xC0000034, 0x00000000, 0x00000000)"

/**
 * A tela azul. As linhas do texto separadas por linha em branco, como na de
 * verdade, com o código do erro (a segunda) em maiúsculas e a linha STOP
 * antes do "pressione qualquer tecla". O cursor some.
 */
export function Bsod({ locale, onDismiss }: { locale: Locale; onDismiss: () => void }) {
  const [intro, code, advice, ...rest] = copy[locale].bsod.lines
  const ref = useRef<HTMLDivElement>(null)
  useAnyInput(onDismiss, { grace: 500 })

  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div ref={ref} className="xp-bsod" role="alert" tabIndex={-1}>
      <div className="xp-bsod-text">
        <p>{intro}</p>
        <p className="xp-bsod-code">{code.toUpperCase()}</p>
        <p>{advice}</p>
        <p>{STOP}</p>
        {rest.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  )
}
