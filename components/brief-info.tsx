"use client"

import { motion, useInView, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState } from "react"

const HIGHLIGHTS = [
  {
    value: "20+",
    title: "Successfully Launched Projects",
    detail: "From enterprise-level systems to agile startup MVPs.",
  },
  {
    value: "Strategic",
    title: "Project Leadership",
    detail:
      "Managing cross-functional collaboration to keep technical constraints and design vision in harmony.",
  },
  {
    value: "Diverse",
    title: "Industry Insights",
    detail: "Tailoring solutions for corporations, startups, and SMEs across various sectors.",
  },
] as const

const EASE: [number, number, number, number] = [0.16, 1, 0.32, 1]
const HEADING_HOVER_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 20,
  mass: 0.78,
}
const COPY_SPRING = {
  type: "spring" as const,
  stiffness: 44,
  damping: 16,
  mass: 0.52,
}
const PHASE_2_MS = 340
const PHASE_3_MS = 320
const PHASE_4_MS = 320

export function BriefInfo({ sectionRef }: { sectionRef?: React.Ref<HTMLElement | null> }) {
  const inViewRef = useRef<HTMLElement>(null)
  const isInView = useInView(inViewRef, { once: true, amount: 0.15 })
  const reduceMotion = useReducedMotion()
  const [headingHovered, setHeadingHovered] = useState(false)
  const [phase1, setPhase1] = useState(false)
  const [phase2, setPhase2] = useState(false)
  const [phase3, setPhase3] = useState(false)
  const [phase4, setPhase4] = useState(false)

  useEffect(() => {
    if (!isInView) return
    if (reduceMotion) {
      setPhase1(true)
      setPhase2(true)
      setPhase3(true)
      setPhase4(true)
      return
    }
    setPhase1(true)
    const t2 = window.setTimeout(() => setPhase2(true), PHASE_2_MS)
    const t3 = window.setTimeout(() => setPhase3(true), PHASE_2_MS + PHASE_3_MS)
    const t4 = window.setTimeout(
      () => setPhase4(true),
      PHASE_2_MS + PHASE_3_MS + PHASE_4_MS,
    )
    return () => {
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.clearTimeout(t4)
    }
  }, [isInView, reduceMotion])

  return (
    <section
      ref={(node) => {
        if (typeof sectionRef === "function") sectionRef(node)
        else if (sectionRef && "current" in sectionRef) sectionRef.current = node
        inViewRef.current = node
      }}
      id="brief-info"
      data-brief-snap=""
      className="relative flex min-h-screen items-center scroll-mt-24 bg-[#030303] px-6 py-16 md:px-8 md:py-20 lg:px-[60px] lg:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-35 [background-image:linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:88px_88px]"
      />

      <div className="relative mx-auto w-full max-w-[1400px] -translate-y-[50px]">
        <div className="grid grid-cols-1 items-start gap-8 md:gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <motion.div
              className="relative inline-block cursor-default overflow-hidden p-2"
              onHoverStart={() => setHeadingHovered(true)}
              onHoverEnd={() => setHeadingHovered(false)}
              initial={reduceMotion ? false : { opacity: 0, y: "105%" }}
              animate={
                reduceMotion
                  ? { opacity: 1, y: 0 }
                  : phase1
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: "105%" }
              }
              transition={
                reduceMotion
                  ? { duration: 0.2 }
                  : {
                      y: COPY_SPRING,
                      opacity: { duration: 0.18, ease: EASE },
                    }
              }
            >
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-0 origin-left bg-white will-change-transform"
                initial={false}
                animate={{ scaleX: headingHovered ? 1 : 0 }}
                transition={HEADING_HOVER_SPRING}
                style={{ transformOrigin: "left center" }}
              />
              <motion.h2
                className="relative z-10 text-[clamp(2rem,6vw,3rem)] font-medium leading-[1.2] tracking-tight text-white"
                initial={false}
                animate={{ color: headingHovered ? "#030303" : "#ffffff" }}
                transition={{ duration: 0.34, ease: EASE }}
              >
                About Me
              </motion.h2>
            </motion.div>
          </div>

          <motion.div
            className="lg:col-span-8 lg:pt-1"
            initial={reduceMotion ? false : { opacity: 0, y: "105%" }}
            animate={
              reduceMotion
                ? { opacity: 1, y: 0 }
                : phase1
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: "105%" }
            }
            transition={
              reduceMotion
                ? { duration: 0.2 }
                : {
                    y: COPY_SPRING,
                    opacity: { duration: 0.18, ease: EASE },
                  }
            }
          >
            <p className="max-w-4xl text-[clamp(1rem,2vw,1.24rem)] leading-[1.88] tracking-[0.015em] text-white/74">
              Bridging high-level strategy with pixel-perfect execution. My background in UI/UX
              and Project Management ensures that every design decision is logical and every
              project is built to launch.
            </p>
          </motion.div>
        </div>

        <div className="mt-8 h-px w-full bg-white/10 md:mt-10" aria-hidden />

        <div className="mt-10 grid grid-cols-1 gap-8 md:mt-12 md:gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="hidden lg:block lg:col-span-4" aria-hidden />

          <div className="grid grid-cols-1 gap-7 md:gap-8 lg:col-span-8">
            {HIGHLIGHTS.map((item, idx) => (
              <motion.article
                key={item.title}
                className="relative cursor-pointer pl-5 md:pl-6"
                initial={reduceMotion ? false : { opacity: 0, y: "105%" }}
                animate={
                  reduceMotion
                    ? { opacity: 1, y: 0 }
                    : idx === 0
                      ? phase2
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: "105%" }
                      : idx === 1
                        ? phase3
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: "105%" }
                        : phase4
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: "105%" }
                }
                transition={{ duration: 0.52, delay: 0.14 + idx * 0.07, ease: EASE }}
                whileHover={{ x: 9, opacity: 1 }}
                style={{ opacity: 0.6 }}
              >
                <motion.span
                  aria-hidden
                  className="absolute left-0 top-0 h-full w-px bg-orange-300/65"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  whileHover={{
                    opacity: 1,
                    width: 2,
                    backgroundColor: "rgba(253, 186, 116, 0.95)",
                  }}
                />
                <p className="mt-1 text-[clamp(1.9rem,3.7vw,2.16rem)] font-medium leading-[1.24] tracking-[0.01em] text-white">
                  <span className="text-white/96">{item.value}</span>{" "}
                  <span className="font-semibold text-white">{item.title}</span>
                </p>
                <p className="mt-2 text-[clamp(0.95rem,1.85vw,1.08rem)] leading-[1.78] tracking-[0.012em] text-white/62">
                  {item.detail}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
