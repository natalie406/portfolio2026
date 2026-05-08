"use client"

import React, { forwardRef, useCallback, useEffect, useRef, useState } from "react"
import { motion, useInView, useReducedMotion } from "framer-motion"

import { ConceptParticleArchitecture } from "@/components/concept-particle-architecture"
import { VisualExcellenceDefaultGrid } from "@/components/visual-excellence-default-grid"
import { VisualExcellenceCrosshair } from "@/components/visual-excellence-crosshair"
import type { NormalizedPointer } from "@/components/visual-excellence-crosshair"
import { AdaptiveEvolutionNetwork } from "@/components/adaptive-evolution-network"

/** 卡片外框（略亮於區內細規線） */
const CARD_FRAME_RGBA = "rgba(255,255,255,0.17)"

/** Hero headline-style entrance — matches hero-section copy spring / opacity ease */
const CAP_COPY_SPRING = {
  type: "spring" as const,
  stiffness: 44,
  damping: 16,
  mass: 0.52,
}
const CAP_COPY_EASE: [number, number, number, number] = [0.16, 1, 0.32, 1]
/** Phase gaps after snap-in (ms): heading → three titles → descriptions */
const CAP_PHASE_TITLE_MS = 380
const CAP_PHASE_DESC_MS = 460

/** My Capabilities hover: white panel wipes L→R with slight spring bounce */
const HEADING_HOVER_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 20,
  mass: 0.78,
}

const GrainFilter = () => (
  <svg
    className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0"
    aria-hidden="true"
  >
    <filter id="grainy">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix type="saturation" values="0" />
    </filter>
  </svg>
)

function CapabilitiesHeadingBlock({
  revealActive,
  reduceMotion,
}: {
  revealActive: boolean
  reduceMotion: boolean
}) {
  const [headingHovered, setHeadingHovered] = useState(false)

  const hoverPanelTransition = reduceMotion
    ? { duration: 0.18, ease: CAP_COPY_EASE }
    : HEADING_HOVER_SPRING

  return (
    <div
      data-capabilities-heading-snap=""
      className="bg-transparent text-left shadow-none outline-none ring-0 [-webkit-tap-highlight-color:transparent]"
    >
      <div className="inline-block overflow-hidden align-bottom">
        <motion.div
          className="inline-block will-change-transform"
          initial={reduceMotion ? false : { opacity: 0, y: "105%" }}
          animate={
            reduceMotion
              ? { opacity: 1, y: 0 }
              : revealActive
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: "105%" }
          }
          transition={
            reduceMotion
              ? { duration: 0.2 }
              : {
                  y: CAP_COPY_SPRING,
                  opacity: { duration: 0.18, ease: CAP_COPY_EASE },
                }
          }
        >
          <motion.div
            className="relative inline-block cursor-default overflow-hidden p-2 [-webkit-tap-highlight-color:transparent]"
            onHoverStart={() => setHeadingHovered(true)}
            onHoverEnd={() => setHeadingHovered(false)}
          >
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-0 origin-left bg-white will-change-transform"
              initial={false}
              animate={{
                scaleX: headingHovered ? 1 : 0,
              }}
              transition={hoverPanelTransition}
              style={{ transformOrigin: "left center" }}
            />
            <motion.h2
              className="relative z-10 bg-transparent text-left text-[clamp(2rem,6vw,3rem)] font-medium leading-[1.2] tracking-tight outline-none ring-0"
              initial={false}
              animate={{
                color: headingHovered ? "#030303" : "#ffffff",
              }}
              transition={
                reduceMotion
                  ? { duration: 0.18, ease: CAP_COPY_EASE }
                  : { duration: 0.34, ease: CAP_COPY_EASE }
              }
            >
              My Capabilities
            </motion.h2>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}

type CapabilitiesSectionProps = {
  strategicCardRef?: React.Ref<HTMLElement | null>
  snapAnchorRef?: React.Ref<HTMLDivElement | null>
}

type CapabilityCopy = {
  id: number
  title: string
  lines: readonly [string, string, string]
  columnVariant?: "visual-excellence"
}

const CAPABILITIES: CapabilityCopy[] = [
  {
    id: 1,
    title: "Concept to Reality",
    lines: [
      "Transforming raw ideas and complex pain points into",
      "logical, scalable directions—systems thinking meets",
      "a refined aesthetic lens from vision through launch.",
    ],
  },
  {
    id: 2,
    title: "Visual Excellence",
    lines: [
      "Distilling intricate systems into calm, human\u2011centered",
      "interfaces—balancing clarity, density, and depth across",
      "every layer without sacrificing craft or narrative polish.",
    ],
    columnVariant: "visual-excellence",
  },
  {
    id: 3,
    title: "Adaptive Evolution",
    lines: [
      "Designing adaptive platforms that scale with data—using iteration loops to compound clarity and long-term relevance.",
      "",
      "",
    ],
  },
]

export const CapabilitiesSection = forwardRef<HTMLElement, CapabilitiesSectionProps>(
  function CapabilitiesSection({ strategicCardRef, snapAnchorRef }, ref) {
    const [hoveredCard, setHoveredCard] = useState<number | null>(null)
    const [vePointer, setVePointer] = useState<NormalizedPointer | null>(null)
    const capabilitiesRevealRootRef = useRef<HTMLDivElement>(null)
    const stagingInView = useInView(capabilitiesRevealRootRef, { once: true, amount: 0.06 })

    const [headingReveal, setHeadingReveal] = useState(false)
    const [titlesReveal, setTitlesReveal] = useState(false)
    const [descReveal, setDescReveal] = useState(false)

    const reduceMotion = useReducedMotion()

    useEffect(() => {
      if (!stagingInView) return
      if (reduceMotion) {
        setHeadingReveal(true)
        setTitlesReveal(true)
        setDescReveal(true)
        return
      }
      setHeadingReveal(true)
      const t1 = window.setTimeout(() => setTitlesReveal(true), CAP_PHASE_TITLE_MS)
      const t2 = window.setTimeout(
        () => setDescReveal(true),
        CAP_PHASE_TITLE_MS + CAP_PHASE_DESC_MS,
      )
      return () => {
        window.clearTimeout(t1)
        window.clearTimeout(t2)
      }
    }, [stagingInView, reduceMotion])

    function pinHoveredCard(cardId: number) {
      setHoveredCard(cardId)
    }

    function clearHoveredCardIfLeaving(cardId: number) {
      setHoveredCard((h) => (h === cardId ? null : h))
    }

    return (
      <section
        ref={ref}
        id="capabilities"
        className="relative z-10 scroll-mt-24 bg-[#030303]"
      >
        <div className="relative w-full">
          <GrainFilter />
          <div
            ref={snapAnchorRef}
            data-capabilities-snap=""
            className="relative flex w-full flex-col bg-[#030303] pb-16 md:pb-24"
          >
            <div ref={capabilitiesRevealRootRef} className="flex w-full flex-col">
              <div className="w-full shrink-0 px-6 pb-5 pt-8 md:px-8 md:pb-6 md:pt-10 lg:px-[60px] lg:pb-[30px] lg:pt-[45px]">
                <CapabilitiesHeadingBlock revealActive={headingReveal} reduceMotion={!!reduceMotion} />
              </div>

              <div className="mt-4 flex w-full flex-shrink-0 flex-col gap-0 md:mt-5 md:min-h-[calc(68vh-25px)] md:flex-row md:items-stretch">
                {CAPABILITIES.map((cap, index) => (
                  <CapabilityColumn
                    key={cap.id}
                    ref={index === 0 ? strategicCardRef : undefined}
                    cap={cap}
                    columnIndex={index}
                    hoveredCard={hoveredCard}
                    titlesReveal={titlesReveal}
                    descReveal={descReveal}
                    reduceMotion={!!reduceMotion}
                    onHoverIntent={() => pinHoveredCard(cap.id)}
                    onHoverLeaveIntent={() => clearHoveredCardIfLeaving(cap.id)}
                    onPointerNormalized={
                      cap.columnVariant === "visual-excellence" ? setVePointer : undefined
                    }
                  >
                    {cap.id === 1 ? (
                      <ConceptParticleArchitecture isHovered={hoveredCard === 1} />
                    ) : cap.id === 2 ? (
                      <>
                        <VisualExcellenceDefaultGrid isHovered={hoveredCard === 2} />
                        <VisualExcellenceCrosshair
                          pointer={hoveredCard === 2 ? vePointer : null}
                        />
                      </>
                    ) : (
                      <AdaptiveEvolutionNetwork isHovered={hoveredCard === 3} />
                    )}
                  </CapabilityColumn>
                ))}
              </div>
            </div>
          </div>

          <style>{`
        [data-capabilities-column="visual-excellence"]:hover {
          cursor: crosshair;
        }
      `}</style>
        </div>
      </section>
    )
  },
)

CapabilitiesSection.displayName = "CapabilitiesSection"

type CapabilityColumnProps = {
  cap: CapabilityCopy
  columnIndex: number
  hoveredCard: number | null
  titlesReveal: boolean
  descReveal: boolean
  reduceMotion: boolean
  onHoverIntent: () => void
  onHoverLeaveIntent: () => void
  children: React.ReactNode
  onPointerNormalized?: (p: { x: number; y: number } | null) => void
}

const CapabilityColumn = forwardRef<HTMLElement, CapabilityColumnProps>(
  function CapabilityColumn(
    {
      cap,
      columnIndex,
      hoveredCard,
      titlesReveal,
      descReveal,
      reduceMotion,
      onHoverIntent,
      onHoverLeaveIntent,
      children,
      onPointerNormalized,
    },
    ref,
  ) {
    const id = cap.id
    const columnHovered = hoveredCard === id

    const titleStaggerS = columnIndex * 0.052
    const descStaggerS = columnIndex * 0.045

    const emitNormalized = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        if (!onPointerNormalized) return
        const rect = e.currentTarget.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0) return
        onPointerNormalized({
          x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
          y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
        })
      },
      [onPointerNormalized],
    )

    const handlePointerEnter = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        onHoverIntent()
        emitNormalized(e)
      },
      [onHoverIntent, emitNormalized],
    )

    const handlePointerMove = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        emitNormalized(e)
      },
      [emitNormalized],
    )

    const handlePointerLeave = useCallback(
      (e: React.PointerEvent<HTMLDivElement>) => {
        const root = e.currentTarget
        const rel = e.relatedTarget
        if (rel instanceof Node && root.contains(rel)) return
        onPointerNormalized?.(null)
        onHoverLeaveIntent()
      },
      [onHoverLeaveIntent, onPointerNormalized],
    )

    return (
      <article
        ref={ref}
        data-capabilities-card=""
        {...(cap.columnVariant
          ? ({ "data-capabilities-column": cap.columnVariant } as const)
          : {})}
        aria-label={cap.title}
        onPointerEnter={handlePointerEnter}
        onPointerMove={onPointerNormalized ? handlePointerMove : undefined}
        onPointerLeave={handlePointerLeave}
        className="group relative flex min-h-[min(375px,calc(60svh-25px))] w-full min-w-0 flex-1 cursor-pointer flex-col overflow-visible rounded-none border-[0.5px] border-solid shadow-none transition-[border-color,background-color] duration-300 ease-out md:min-h-[calc(68vh-25px)]"
        style={{
          borderColor: columnHovered
            ? "rgba(251, 146, 60, 0.42)"
            : CARD_FRAME_RGBA,
          backgroundColor: columnHovered ? "#171717" : "#030303",
        }}
      >
        {/* overflow-visible + 橫向略超出欄寬：hover 立方體光暈唔會俾 flex 欄裁切 */}
        <div
          className={`pointer-events-none absolute bottom-0 z-0 overflow-visible ${
            cap.id === 1
              ? "inset-x-0 top-[20px] md:top-[20px]"
              : "-inset-x-[13%] top-[10px]"
          }`}
        >
          <div
            className={`pointer-events-none absolute inset-0 origin-top will-change-transform ${
              cap.id === 1 ? "scale-100 md:scale-100" : "scale-[0.85]"
            }`}
            aria-hidden
          >
            {children}
          </div>
        </div>

        <div className="relative z-10 flex min-h-0 flex-1 flex-col px-6 pb-12 pt-14 text-left md:h-full md:px-8 md:pb-16 md:pt-20 lg:px-[60px] lg:pb-20 lg:pt-[calc(5rem+10px)]">
          {/* 固定高度：三欄圖形區一致 */}
          <div
            className="pointer-events-none h-[clamp(10.5rem,22vmin,15rem)] w-full shrink-0 bg-transparent md:h-[clamp(11.25rem,24vmin,16rem)]"
            aria-hidden
          />

          <div className="overflow-hidden pt-16 md:pt-24 lg:pt-[106px]">
            <div className="inline-block max-w-[95%] overflow-hidden align-bottom">
              <motion.div
                className="inline-block will-change-transform"
                initial={reduceMotion ? false : { opacity: 0, y: "105%" }}
                animate={
                  reduceMotion
                    ? { opacity: 1, y: 0 }
                    : titlesReveal
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: "105%" }
                }
                transition={
                  reduceMotion
                    ? { duration: 0.2 }
                    : {
                        y: { ...CAP_COPY_SPRING, delay: titleStaggerS },
                        opacity: {
                          duration: 0.18,
                          delay: titleStaggerS,
                          ease: CAP_COPY_EASE,
                        },
                      }
                }
              >
                <motion.h3
                  className="max-w-[95%] text-left font-medium uppercase tracking-[0.02em] text-white text-[clamp(1.75rem,3.8vw,3rem)] leading-[1.2] sm:tracking-[0.025em] md:text-[clamp(1.85rem,3.2vw,3.25rem)]"
                  animate={{
                    x: columnHovered && !reduceMotion ? 5 : 0,
                  }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  {cap.title}
                </motion.h3>
              </motion.div>
            </div>
          </div>

          <div className="overflow-hidden pt-5">
            <div className="overflow-hidden pb-0">
              <motion.div
                className="w-full max-w-none will-change-transform"
                initial={reduceMotion ? false : { opacity: 0, y: "105%" }}
                animate={
                  reduceMotion
                    ? { opacity: 1, y: 0, x: 0 }
                    : descReveal
                      ? {
                          opacity: 1,
                          y: 0,
                          x: columnHovered ? 5 : 0,
                        }
                      : { opacity: 0, y: "105%", x: 0 }
                }
                transition={
                  reduceMotion
                    ? { duration: 0.2 }
                    : {
                        y: { ...CAP_COPY_SPRING, delay: descStaggerS },
                        opacity: {
                          duration: 0.18,
                          delay: descStaggerS,
                          ease: CAP_COPY_EASE,
                        },
                        x: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                      }
                }
              >
                <p className="min-h-[calc(1.75em*3)] w-full max-w-none hyphens-none text-pretty text-left text-[17px] font-normal leading-[1.75] tracking-normal text-white/55 md:text-[18px]">
                  {cap.lines.filter((line) => line.trim()).join(" ")}
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </article>
    )
  },
)

CapabilityColumn.displayName = "CapabilityColumn"
