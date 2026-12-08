"use client"

import dynamic from "next/dynamic"

/**
 * `dynamic` com `ssr: false` so vale em Client Component, e a page e server.
 * Este wrapper existe so para isolar essa fronteira.
 */
const LensCanvas = dynamic(() => import("./LensCanvas"), { ssr: false })

export function LensLayer() {
  return <LensCanvas />
}
