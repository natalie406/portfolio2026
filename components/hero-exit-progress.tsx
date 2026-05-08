"use client"

import { createContext, useContext, type ReactNode, type RefObject } from "react"
import { motionValue, useScroll, type MotionValue } from "framer-motion"

const HeroExitProgressCtx = createContext<MotionValue<number> | null>(null)

let fallbackProgress: MotionValue<number> | null = null
function getFallbackProgress(): MotionValue<number> {
  if (!fallbackProgress) fallbackProgress = motionValue(0)
  return fallbackProgress
}

/** Capabilities sheet — narrow progress band so one short scroll completes the rise (sync hero height ~135vh). */
export const HERO_EXIT_CARD_PROGRESS = [0.12, 0.19, 0.32] as const
export const HERO_EXIT_CARD_Y = ["52vh", "8vh", "0vh"] as const

/** Drive hero exit + capabilities slide from the hero `<section>` scroll span (same ref as `HeroSection`). */
export function HeroExitScrollRoot({
  heroRef,
  children,
}: {
  heroRef: RefObject<HTMLElement | null>
  children: ReactNode
}) {
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
    layoutEffect: true,
  })
  return (
    <HeroExitProgressCtx.Provider value={scrollYProgress}>{children}</HeroExitProgressCtx.Provider>
  )
}

/** Scroll-linked progress 0→1 over the hero section height (falls back to 0 if used outside provider). */
export function useHeroExitProgress(): MotionValue<number> {
  return useContext(HeroExitProgressCtx) ?? getFallbackProgress()
}
