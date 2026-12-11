import { cn } from "@/lib/utils"

/**
 * O papel de parede: céu, cúmulos e o morro verde da época. É uma imagem
 * pintada por código (`scripts/wallpaper/paint.html` gera
 * `public/wallpaper.jpg`), não a foto original.
 *
 * Presa embaixo e cortando dos lados: no celular em pé aparece o miolo do
 * morro, numa tela larga a cena inteira.
 */
export function Wallpaper({ className }: { className?: string }) {
  return <div className={cn("xp-wallpaper-image", className)} aria-hidden="true" />
}
