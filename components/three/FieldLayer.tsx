"use client"

import dynamic from "next/dynamic"

/**
 * `dynamic` com `ssr: false` só vale em Client Component, e a page é server.
 * Este wrapper existe só para isolar essa fronteira.
 */
const FieldCanvas = dynamic(() => import("./FieldCanvas"), { ssr: false })

export function FieldLayer() {
  return <FieldCanvas />
}
