import { Cursor } from "@/components/Cursor"
import { Nav } from "@/components/Nav"
import { Contact } from "@/components/sections/Contact"
import { Hero } from "@/components/sections/Hero"
import { Journey } from "@/components/sections/Journey"
// O reticulado atras do texto, recortado pelo cursor. O campo cheio ficou
// so no hero, dentro da propria secao.
import { LensLayer } from "@/components/three/LensLayer"

export default function Home() {
  return (
    <>
      <LensLayer />
      <Cursor />
      <Nav />

      <main id="topo" className="relative z-10">
        <Hero />
        <Journey />
        <Contact />
      </main>
    </>
  )
}
