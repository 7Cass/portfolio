"use client"

import { useEffect } from "react"
import { copy } from "@/data/site"
import { Icon } from "../../icons"
import { useDesktop, type Toast } from "../../wm"
import { withEmoticons } from "./emoticons"
import { play } from "./sound"

/**
 * O aviso do MSN que sobe do canto da tela, acima da bandeja ("João Pedro
 * acabou de entrar.", "João Pedro diz: ..."). Clicar faz o que o aviso
 * promete; some sozinho.
 */
export function MsnToast({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const { locale } = useDesktop()
  const t = copy[locale]

  useEffect(() => {
    play(toast.sound)
    const id = window.setTimeout(onClose, 7000)
    return () => window.clearTimeout(id)
  }, [toast, onClose])

  return (
    <div className="xp-msn-toast" role="status">
      <div className="xp-msn-toast-head">
        <Icon name="msn" size={14} />
        <span>{t.msn.title}</span>
        <button type="button" className="xp-msn-toast-close" aria-label={t.balloon.close} onClick={onClose} />
      </div>
      <button
        type="button"
        className="xp-msn-toast-body"
        onClick={() => {
          toast.onClick?.()
          onClose()
        }}
      >
        <Icon name="avatarOwner" size={36} className="xp-msn-toast-pic" />
        <span>
          <strong>{toast.title}</strong> {withEmoticons(toast.body)}
        </span>
      </button>
    </div>
  )
}
