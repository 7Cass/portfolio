import { Shell } from "@/components/Shell"
import { metadataFor } from "@/lib/metadata"

export const metadata = metadataFor("en")
export { viewport } from "@/lib/metadata"

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell locale="en">{children}</Shell>
}
