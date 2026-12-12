import { copy } from "@/data/site"
import { ogImage, ogSize } from "@/lib/og"

export const alt = copy.en.meta.title
export const size = ogSize
export const contentType = "image/png"

export default function OpengraphImage() {
  return ogImage("en")
}
