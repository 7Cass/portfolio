import type { Metadata } from "next"
import { Shell } from "@/components/Shell"
import { NotFound } from "@/components/NotFound"
import { base } from "@/lib/metadata"

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: "404 — João Pedro Arruda",
  robots: { index: false },
}

/**
 * A 404 de qualquer endereço, nas duas línguas: ela não sabe de qual raiz a
 * pessoa veio, então fala as duas (a casca é a do português, que é a
 * `x-default` do site).
 */
export default function GlobalNotFound() {
  return (
    <Shell locale="pt">
      <NotFound />
    </Shell>
  )
}
