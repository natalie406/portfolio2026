"use client"

import { useMemo, useRef, useState } from "react"
import { SitePreloader } from "@/components/site-preloader"
import { MeshBackground } from "@/components/mesh-background"
import { GlassNavbar } from "@/components/glass-navbar"
import HeroSection from "@/components/hero-section"
import { BriefInfo } from "@/components/brief-info"
import { CapabilitiesSection } from "@/components/Capabilities"
import { HeroExitScrollRoot } from "@/components/hero-exit-progress"
import { SelectedWorks } from "@/components/selected-works"
import { ContactSection } from "@/components/contact-section"
import { SectionSnapScroll } from "@/components/section-snap-scroll"
import { FloatingActionGroup } from "@/components/floating-action-group"

export function HomeContent() {
  const [heroMotionReady, setHeroMotionReady] = useState(false)
  const heroRef = useRef<HTMLElement>(null)
  const briefRef = useRef<HTMLElement>(null)
  const capabilitiesRef = useRef<HTMLElement>(null)
  const capabilitiesSnapRef = useRef<HTMLDivElement>(null)
  const strategicCardRef = useRef<HTMLElement | null>(null)
  const worksRef = useRef<HTMLDivElement>(null)
  const contactRef = useRef<HTMLDivElement>(null)

  const sectionRefs = useMemo(
    () =>
      [heroRef, briefRef, capabilitiesSnapRef, worksRef, contactRef] as const,
    []
  )

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#1A1A1A]">
      <SitePreloader onComplete={() => setHeroMotionReady(true)} />

      <MeshBackground />

      <GlassNavbar />

      <SectionSnapScroll sectionRefs={sectionRefs} />

      <HeroExitScrollRoot heroRef={heroRef}>
        <HeroSection ref={heroRef} heroMotionReady={heroMotionReady} />
      </HeroExitScrollRoot>

      <BriefInfo sectionRef={briefRef} />

      <CapabilitiesSection
        ref={capabilitiesRef}
        snapAnchorRef={capabilitiesSnapRef}
        strategicCardRef={strategicCardRef}
      />

      <div ref={worksRef}>
        <SelectedWorks />
      </div>

      <div ref={contactRef}>
        <ContactSection />
      </div>

      <FloatingActionGroup />
    </main>
  )
}
