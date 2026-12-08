import { Shell } from "@/components/Shell"
import { metadataFor } from "@/lib/metadata"

export const metadata = metadataFor("pt")
export { viewport } from "@/lib/metadata"

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="pt">{children}</Shell>
}
