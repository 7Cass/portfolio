import { copy } from "@/data/site"
import { ogImage, ogSize } from "@/lib/og"

export const alt = copy.pt.meta.title
export const size = ogSize
export const contentType = "image/png"

export default function OpengraphImage() {
  return ogImage("pt")
}
