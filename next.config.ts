import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: {
    // O site tem duas raízes (uma por língua), então não existe um layout
    // único para envolver uma `not-found` comum. A 404 global é uma página
    // inteira por conta própria: `app/global-not-found.tsx`.
    globalNotFound: true,
  },
}

export default nextConfig
