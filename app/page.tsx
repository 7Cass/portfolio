import { Navigation } from "@/components/Navigation"
import { Hero } from "@/components/Hero"
import { Services } from "@/components/Services"
// import { About } from "@/components/About"
import { Experience } from "@/components/Experience"
import { Projects } from "@/components/Projects"
// import { Process } from "@/components/Process"
import { Contact } from "@/components/Contact"

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navigation />
      <Hero />
      <Services />
      {/* <About /> */}
      <Experience />
      <Projects />
      {/* <Process /> */}
      <Contact />
    </main>
  )
}
