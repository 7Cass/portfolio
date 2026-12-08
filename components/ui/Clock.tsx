"use client"

import { useSyncExternalStore } from "react"
import { profile } from "@/data/site"

const FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: profile.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
})

/**
 * Hora de São Paulo, atualizada a cada 15s.
 *
 * O servidor entrega vazio: ele renderiza no fuso dele, e a diferença viraria
 * erro de hidratação. `useSyncExternalStore` com snapshot de servidor nulo
 * resolve isso sem estado nem efeito.
 */
let cached = ""
function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000)
  return () => window.clearInterval(id)
}
function snapshot() {
  const next = FORMAT.format(new Date())
  if (next !== cached) cached = next
  return cached
}

export function Clock({ label, className }: { label: (h: string, m: string) => string; className?: string }) {
  const time = useSyncExternalStore(subscribe, snapshot, () => "")
  if (!time) return <span className={className} aria-hidden="true">--:--</span>

  const [hour, minute] = time.split(":")
  return (
    <span className={className}>
      <span className="sr-only">{label(hour, minute)}</span>
      <span aria-hidden="true" className="tabular-nums">
        {hour}
        <span className="animate-[blink_1.4s_steps(1,end)_infinite]">:</span>
        {minute}
      </span>
    </span>
  )
}
