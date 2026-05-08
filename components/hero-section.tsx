"use client"

import type { RefObject } from "react"
import React, { forwardRef, useEffect, useRef, useState } from "react"
import { motion, useReducedMotion, useTransform } from "framer-motion"
import {
  HeroFlowingCycleBackdrop,
  HeroFlowingCyclePhaseWords,
  HeroFlowingCycleProvider,
} from "@/components/hero-flowing-cycle"
import { HeroNatalieWongHover } from "@/components/hero-natalie-wong-hover"
import { useHeroExitProgress } from "@/components/hero-exit-progress"

/** Avoid scroll-linked opacity / motion mismatches during SSR hydration (`useScroll` updates post-layout). */
function useHydrated() {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    setHydrated(true)
  }, [])
  return hydrated
}

/** Logic grid cell size (px) — CSS grid + glow / intersection math */
const HERO_LOGIC_GRID_PX = 52
/** Mobile: make grid less dense */
const HERO_LOGIC_GRID_PX_MOBILE = 72

/** ~300×300px highlight (logical space, before bulge). */
const HERO_GRID_GLOW_RX = 150
const HERO_GRID_GLOW_RY = 150
/** Radial bulge — 愈大曲率愈強；過強時須搭配更細 {@link HERO_GRID_LINE_STEP}，否則折線「節點」更明顯。 */
const HERO_GRID_BULGE_R = 280
const HERO_GRID_BULGE_K = 0.06
/** Polyline step (px)；愈細愈不易看出 fisheye 弦線近似（效能稍增）。 */
const HERO_GRID_LINE_STEP = 2
/** Pointer follow: low when close (slight ease), high when far (no “mouse ran away” lag). */
const HERO_GRID_POINTER_LERP_NEAR = 0.56
const HERO_GRID_POINTER_LERP_FAR = 0.96
const HERO_GRID_POINTER_SNAP_PX = 3
/** Above snap, blend up to LERP_FAR over this px gap (smoothstep). */
const HERO_GRID_POINTER_LERP_SPAN_PX = 48
/** Quantize glow for batched strokes — 愈多桶沿線愈少色階「斷點」。 */
const HERO_GRID_COLOR_BUCKETS = 128

type Pt = { x: number; y: number }

function smoothstep01(t: number) {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

/** 0..1 elliptical falloff from cursor (logical coords). */
function ellipticalGlowWeight(p: Pt, m: Pt | null, rx: number, ry: number): number {
  if (!m) return 0
  const nx = (p.x - m.x) / rx
  const ny = (p.y - m.y) / ry
  const d = Math.hypot(nx, ny)
  if (d >= 1) return 0
  return smoothstep01(1 - d)
}

/** Subtle smooth radial bulge (gentle fisheye). */
function bulgeWarp(p: Pt, m: Pt | null, R: number, k: number): Pt {
  if (!m) return p
  const dx = p.x - m.x
  const dy = p.y - m.y
  const d = Math.hypot(dx, dy)
  if (d < 1e-4 || d > R) return p
  const u = d / R
  const envelope = smoothstep01(1 - u) ** 1.35
  const s = 1 + k * envelope
  return { x: m.x + dx * s, y: m.y + dy * s }
}

function strokeForWeight(w: number, glowMix: number) {
  const wa = w * glowMix
  const r = Math.round(255)
  const g = Math.round(255 - 10 * wa)
  const b = Math.round(255 - 22 * wa)
  const a = 0.035 + 0.42 * wa
  return `rgba(${r},${g},${b},${a})`
}

function quantizeWeight(w: number) {
  const n = HERO_GRID_COLOR_BUCKETS
  return Math.round(w * n) / n
}

/** 沿軸取樣：step 細分 + 強制 cell 邊界，縱橫 warp 後在邏輯交點對齊同一頂點（減少 fisheye 節點錯位／階梯感）。 */
function axisBreakpoints(len: number, step: number, cell: number): number[] {
  const s = new Set<number>()
  for (let v = 0; v <= len; v += step) s.add(v)
  s.add(len)
  for (let v = 0; v <= len + cell; v += cell) s.add(Math.min(v, len))
  return [...s].sort((a, b) => a - b)
}

/**
 * Single canvas: base grid + glow + subtle smooth bulge; batched strokes + smoothed pointer.
 */
function HeroInteractiveGridLayer({ containerRef }: { containerRef: RefObject<HTMLDivElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef<Pt | null>(null)
  const smoothRef = useRef<Pt>({ x: 0, y: 0 })
  const smoothInitRef = useRef(false)
  const insideRef = useRef(false)
  const glowMixRef = useRef(0)
  const rafLoopRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const root = containerRef.current
    if (!canvas || !root) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const cell =
      typeof window !== "undefined" && window.innerWidth < 768
        ? HERO_LOGIC_GRID_PX_MOBILE
        : HERO_LOGIC_GRID_PX

    const resize = () => {
      const w = root.clientWidth
      const h = root.clientHeight
      const dpr = Math.min(window.devicePixelRatio ?? 1, 2)
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const paint = () => {
      const w = root.clientWidth
      const h = root.clientHeight
      if (w < 1 || h < 1) return

      const target = insideRef.current ? 1 : 0
      glowMixRef.current += (target - glowMixRef.current) * 0.24

      const rawM = pointerRef.current
      const gx = glowMixRef.current

      let M: Pt | null = null
      let pointerChasing = false
      if (insideRef.current && rawM) {
        if (!smoothInitRef.current) {
          smoothRef.current = { x: rawM.x, y: rawM.y }
          smoothInitRef.current = true
        }
        const sx = smoothRef.current.x
        const sy = smoothRef.current.y
        const dx = rawM.x - sx
        const dy = rawM.y - sy
        const dist = Math.hypot(dx, dy)
        let k: number
        if (dist <= HERO_GRID_POINTER_SNAP_PX) {
          k = 1
        } else {
          const t = Math.min(1, (dist - HERO_GRID_POINTER_SNAP_PX) / HERO_GRID_POINTER_LERP_SPAN_PX)
          const u = t * t * (3 - 2 * t)
          k = HERO_GRID_POINTER_LERP_NEAR + (HERO_GRID_POINTER_LERP_FAR - HERO_GRID_POINTER_LERP_NEAR) * u
        }
        smoothRef.current.x += dx * k
        smoothRef.current.y += dy * k
        M = smoothRef.current
        pointerChasing = Math.hypot(rawM.x - smoothRef.current.x, rawM.y - smoothRef.current.y) > 0.35
      } else {
        smoothInitRef.current = false
        M = rawM
      }

      const dpr = canvas.width / Math.max(1, w)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      ctx.fillStyle = "#000000"
      ctx.fillRect(0, 0, w, h)

      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.lineWidth = 1

      const step = HERO_GRID_LINE_STEP
      const bulgeK = HERO_GRID_BULGE_K * gx

      const warp = (lx: number, ly: number): Pt =>
        bulgeWarp({ x: lx, y: ly }, M, HERO_GRID_BULGE_R, bulgeK)

      const ys = axisBreakpoints(h, step, cell)
      const xs = axisBreakpoints(w, step, cell)

      let curStyle = ""
      for (let col = 0; col <= Math.ceil(w / cell); col++) {
        const lx = col * cell
        curStyle = ""
        for (let i = 0; i < ys.length - 1; i++) {
          const ly = ys[i]
          const ly1 = ys[i + 1]
          if (ly1 <= ly) continue
          const p0 = warp(lx, ly)
          const p1 = warp(lx, ly1)
          const wSeg =
            (ellipticalGlowWeight({ x: lx, y: ly }, M, HERO_GRID_GLOW_RX, HERO_GRID_GLOW_RY) +
              ellipticalGlowWeight({ x: lx, y: ly1 }, M, HERO_GRID_GLOW_RX, HERO_GRID_GLOW_RY)) *
            0.5
          const style = strokeForWeight(quantizeWeight(wSeg), gx)
          if (style !== curStyle) {
            if (curStyle) ctx.stroke()
            ctx.strokeStyle = style
            ctx.beginPath()
            ctx.moveTo(p0.x, p0.y)
            curStyle = style
          }
          ctx.lineTo(p1.x, p1.y)
        }
        if (curStyle) ctx.stroke()
      }

      for (let row = 0; row <= Math.ceil(h / cell); row++) {
        const ly = row * cell
        curStyle = ""
        for (let i = 0; i < xs.length - 1; i++) {
          const lx = xs[i]
          const lx1 = xs[i + 1]
          if (lx1 <= lx) continue
          const p0 = warp(lx, ly)
          const p1 = warp(lx1, ly)
          const wSeg =
            (ellipticalGlowWeight({ x: lx, y: ly }, M, HERO_GRID_GLOW_RX, HERO_GRID_GLOW_RY) +
              ellipticalGlowWeight({ x: lx1, y: ly }, M, HERO_GRID_GLOW_RX, HERO_GRID_GLOW_RY)) *
            0.5
          const style = strokeForWeight(quantizeWeight(wSeg), gx)
          if (style !== curStyle) {
            if (curStyle) ctx.stroke()
            ctx.strokeStyle = style
            ctx.beginPath()
            ctx.moveTo(p0.x, p0.y)
            curStyle = style
          }
          ctx.lineTo(p1.x, p1.y)
        }
        if (curStyle) ctx.stroke()
      }

      const glowSettled =
        Math.abs(glowMixRef.current - target) < 0.018 && (target > 0.98 || glowMixRef.current < 0.035)
      const settle = glowSettled && !pointerChasing
      if (!settle) {
        rafLoopRef.current = requestAnimationFrame(paint)
      } else {
        rafLoopRef.current = 0
      }
    }

    const schedule = () => {
      if (rafLoopRef.current === 0) {
        rafLoopRef.current = requestAnimationFrame(paint)
      }
    }

    const onMove = (e: MouseEvent) => {
      const r = root.getBoundingClientRect()
      const inside =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      insideRef.current = inside
      if (inside) {
        pointerRef.current = { x: e.clientX - r.left, y: e.clientY - r.top }
      }
      schedule()
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      schedule()
    })
    ro.observe(root)
    window.addEventListener("mousemove", onMove, { passive: true })

    schedule()

    return () => {
      ro.disconnect()
      window.removeEventListener("mousemove", onMove)
      if (rafLoopRef.current) cancelAnimationFrame(rafLoopRef.current)
      rafLoopRef.current = 0
    }
  }, [containerRef])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      aria-hidden
    />
  )
}

/** Compressed hero-exit timeline (scroll 0→1 ≈ section height − 100vh; shorter section = fewer wheel ticks). */
const EXIT_COPY_FADE: readonly [number, number, number] = [0.03, 0.14, 0.28]
const EXIT_PHASE_FADE: readonly [number, number] = [0.08, 0.24]
const EXIT_LOOP_DIM: readonly [number, number] = [0.1, 0.28]

function clampScrollProgress01(raw: number): number {
  if (!Number.isFinite(raw)) return 0
  return Math.min(1, Math.max(0, raw))
}

function lerpThrough(p: number, x0: number, x1: number, y0: number, y1: number): number {
  if (x1 === x0) return y1
  return y0 + ((p - x0) / (x1 - x0)) * (y1 - y0)
}

/** Bounded piecewise maps — avoids sparse `useTransform` extrapolation when progress overshoots or replays (e.g. scroll back to hero). */
function exitCopyOpacityFromProgress(raw: number): number {
  const p = clampScrollProgress01(raw)
  const [x1, x2, x3] = EXIT_COPY_FADE
  if (p <= x1) return 1
  if (p <= x2) return lerpThrough(p, x1, x2, 1, 0.45)
  if (p <= x3) return lerpThrough(p, x2, x3, 0.45, 0)
  return 0
}

function exitPhaseOpacityFromProgress(raw: number): number {
  const p = clampScrollProgress01(raw)
  const [x1, x2] = EXIT_PHASE_FADE
  if (p <= x1) return 1
  if (p <= x2) return lerpThrough(p, x1, x2, 1, 0)
  return 0
}

function exitLoopVibrancyFromProgress(raw: number): number {
  const p = clampScrollProgress01(raw)
  const [x1, x2] = EXIT_LOOP_DIM
  if (p <= x1) return 1
  if (p <= x2) return lerpThrough(p, x1, x2, 1, 0.26)
  return 0.26
}

function scrollHintOpacityFromProgress(raw: number): number {
  const p = clampScrollProgress01(raw)
  const hi = 0.07
  if (p <= hi) return lerpThrough(p, 0, hi, 1, 0)
  return 0
}

/** Studio Namma-style headline: slow spring + word-by-word mask reveal */
const HEADLINE_SPRING_STUDIO = {
  type: "spring" as const,
  stiffness: 44,
  damping: 16,
  mass: 0.52,
}

const WORD_STAGGER_S = 0.038
const WORD_DELAY_CHILDREN_S = 0.03

/** Layered with headline slide after preloader — soft ease-out, no pop-in flash */
const HERO_COPY_ENTRANCE_EASE: [number, number, number, number] = [0.16, 1, 0.32, 1]
const HERO_COPY_ENTRANCE_DURATION_S = 0.26

/** Bottom copy — starts right after the last headline word begins (sequenced after H1, not in parallel). */
const FOOTER_LINE_STAGGER_S = 0.036
/** Small gap after last headline stagger so body copy reads as following the title. */
const FOOTER_AFTER_HEADLINE_GAP_S = 0.055

const HEADLINE_LINES = [
  ["A", "FULL-CYCLE"],
  ["PRODUCT", "DESIGNER"],
  ["DRIVEN", "BY", "LOGIC"],
  ["AND", "AESTHETICS."],
] as const

const HEADLINE_WORD_COUNT = HEADLINE_LINES.reduce((n, line) => n + line.length, 0)
const FOOTER_START_AFTER_HEADLINE_S =
  WORD_DELAY_CHILDREN_S +
  Math.max(0, HEADLINE_WORD_COUNT - 1) * WORD_STAGGER_S +
  FOOTER_AFTER_HEADLINE_GAP_S

function HeroMaskedWords({
  lines,
  reduceMotion,
  motionActive,
  wordClassName,
  lineGapClassName,
}: {
  lines: readonly (readonly string[])[]
  reduceMotion: boolean
  motionActive: boolean
  wordClassName: string
  /** Uniform vertical rhythm between headline rows */
  lineGapClassName: string
}) {
  let wordIndex = 0
  return (
    <div className={`flex flex-col ${lineGapClassName}`}>
      {lines.map((lineWords, lineIdx) => (
        <div key={lineIdx} className="flex flex-wrap items-baseline gap-x-[0.35em]">
          {lineWords.map((word, wi) => {
            const i = wordIndex++
            const delay = WORD_DELAY_CHILDREN_S + i * WORD_STAGGER_S
            return (
              <div
                key={`${lineIdx}-${wi}-${word}`}
                className="inline-block overflow-hidden align-bottom"
                style={{ verticalAlign: "baseline" }}
              >
                <motion.span
                  className={`inline-block will-change-transform ${wordClassName}`}
                  initial={
                    reduceMotion
                      ? { opacity: motionActive ? 1 : 0, y: 0 }
                      : motionActive
                        ? { y: 0, opacity: 1 }
                        : { y: "105%", opacity: 0 }
                  }
                  animate={
                    reduceMotion
                      ? motionActive
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 0 }
                      : motionActive
                        ? { y: 0, opacity: 1 }
                        : { y: "105%", opacity: 0 }
                  }
                  transition={
                    reduceMotion
                      ? { duration: 0.22, delay }
                      : {
                          y: { ...HEADLINE_SPRING_STUDIO, delay },
                          opacity: {
                            duration: 0.18,
                            delay,
                            ease: HERO_COPY_ENTRANCE_EASE,
                          },
                        }
                  }
                >
                  {word}
                </motion.span>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function HeroFooterLines({
  reduceMotion,
  motionActive,
  startDelay,
  className,
  lines,
}: {
  reduceMotion: boolean
  motionActive: boolean
  startDelay: number
  className: string
  lines: readonly string[]
}) {
  return (
    <div className="flex flex-col gap-2">
      {lines.map((line, i) => (
        <div key={i} className="overflow-hidden py-px">
          <motion.p
            className={`m-0 inline-block will-change-transform ${className}`}
            initial={
              reduceMotion
                ? { opacity: motionActive ? 1 : 0, y: 0 }
                : motionActive
                  ? { y: 0, opacity: 1 }
                  : { y: 14, opacity: 0 }
            }
            animate={
              reduceMotion
                ? motionActive
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 0 }
                : motionActive
                  ? { y: 0, opacity: 1 }
                  : { y: 14, opacity: 0 }
            }
            transition={
              reduceMotion
                ? {
                    duration: 0.22,
                    delay: startDelay + i * FOOTER_LINE_STAGGER_S,
                  }
                : {
                    y: {
                      ...HEADLINE_SPRING_STUDIO,
                      delay: startDelay + i * FOOTER_LINE_STAGGER_S,
                    },
                    opacity: {
                      duration: 0.24,
                      delay: startDelay + i * FOOTER_LINE_STAGGER_S,
                      ease: HERO_COPY_ENTRANCE_EASE,
                    },
                  }
            }
          >
            {line}
          </motion.p>
        </div>
      ))}
    </div>
  )
}

export interface HeroSectionProps {
  /** When false, hero copy animations stay at initial until preloader calls `onComplete`. Default true. */
  heroMotionReady?: boolean
}

const HeroSection = forwardRef<HTMLElement, HeroSectionProps>(function HeroSection(
  { heroMotionReady = true },
  ref
) {
  const heroStickyRef = useRef<HTMLDivElement>(null)
  const hydrated = useHydrated()
  const prefersReducedMotion = useReducedMotion()

  const progress = useHeroExitProgress()
  const scrollHintOpacity = useTransform(progress, scrollHintOpacityFromProgress)
  const copyOpacity = useTransform(progress, exitCopyOpacityFromProgress)
  const phaseOpacity = useTransform(progress, exitPhaseOpacityFromProgress)
  const loopVibrancy = useTransform(progress, exitLoopVibrancyFromProgress)

  const reduceMotion = Boolean(prefersReducedMotion)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  const loopVibrancyMobile = useTransform(loopVibrancy, (v) => v * 0.3)
  const headlineWordClass =
    "text-[clamp(2.03rem,6.82vw,5.12rem)] font-semibold uppercase leading-none tracking-[0.02em] [text-shadow:0_1px_3px_rgba(0,0,0,0.88),0_2px_48px_rgba(0,0,0,0.72),0_1px_18px_rgba(0,0,0,0.55)] sm:tracking-[0.025em] md:text-[clamp(1.85rem,6.2vw,4.65rem)]"

  return (
    <section
      ref={ref}
      id="hero"
      className="relative isolate z-0 h-screen w-full scroll-mt-24 bg-[#030303] md:h-[135vh]"
    >
      <HeroFlowingCycleProvider>
        <div
          ref={heroStickyRef}
          className="sticky top-0 h-screen w-full overflow-visible transform-gpu will-change-transform"
        >
          <div className="absolute inset-0 z-0 bg-[#030303]" aria-hidden />

          {/* Single canvas: base grid + hover glow + bulge/jitter (one stroke per line). */}
          <motion.div
            suppressHydrationWarning
            className="pointer-events-none absolute inset-0 z-10 h-full min-h-screen w-full overflow-visible will-change-[opacity] translate-y-[5vh] scale-[1.16] md:translate-y-0 md:scale-100"
            style={{ opacity: hydrated ? (isMobile ? loopVibrancyMobile : loopVibrancy) : 1 }}
          >
            <HeroInteractiveGridLayer containerRef={heroStickyRef} />
            <HeroFlowingCycleBackdrop containerRef={heroStickyRef} />
          </motion.div>

          <div className="pointer-events-none absolute inset-0 z-[120] isolate">
            <motion.div
              suppressHydrationWarning
              style={
                hydrated && heroMotionReady
                  ? { opacity: phaseOpacity }
                  : { opacity: 1 }
              }
              className="pointer-events-none absolute right-6 top-[calc(5.25rem+30px)] z-[205] block will-change-[opacity] md:right-[5vw] lg:right-[5vw]"
            >
              <motion.div
                className="pointer-events-none"
                initial={{ opacity: heroMotionReady ? 1 : 0 }}
                animate={{ opacity: heroMotionReady ? 1 : 0 }}
                transition={{
                  duration: reduceMotion ? 0 : HERO_COPY_ENTRANCE_DURATION_S,
                  ease: HERO_COPY_ENTRANCE_EASE,
                }}
              >
                <div className="pointer-events-auto">
                  <HeroFlowingCyclePhaseWords />
                </div>
              </motion.div>
            </motion.div>

            <motion.div
              suppressHydrationWarning
              style={
                hydrated && heroMotionReady
                  ? { opacity: copyOpacity }
                  : { opacity: 1 }
              }
              className="pointer-events-auto absolute inset-0 z-[140] flex min-h-screen w-full flex-col justify-start px-6 pb-[10vh] pt-[calc(10vh+5.25rem)] text-left text-white will-change-[opacity] md:justify-between md:px-[5vw]"
            >
              <header className="relative z-[260] mt-[calc(30vh-70px)] flex max-w-[min(46rem,94vw)] flex-col gap-6 md:mt-0 md:gap-8 lg:max-w-[min(54rem,96vw)]">
                <div className="inline-block overflow-hidden align-bottom">
                  <motion.p
                    className="inline-block will-change-transform text-[clamp(1.125rem,2.6vw,1.85rem)] font-light leading-snug tracking-normal text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.82),0_2px_18px_rgba(0,0,0,0.48)]"
                    initial={
                      reduceMotion
                        ? { opacity: heroMotionReady ? 1 : 0, y: 0 }
                        : heroMotionReady
                          ? { y: 0, opacity: 1 }
                          : { y: "105%", opacity: 0 }
                    }
                    animate={
                      reduceMotion
                        ? heroMotionReady
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: 0 }
                        : heroMotionReady
                          ? { y: 0, opacity: 1 }
                          : { y: "105%", opacity: 0 }
                    }
                    transition={
                      reduceMotion
                        ? { duration: 0.22, delay: 0 }
                        : {
                            y: { ...HEADLINE_SPRING_STUDIO, delay: 0 },
                            opacity: {
                              duration: 0.18,
                              delay: 0,
                              ease: HERO_COPY_ENTRANCE_EASE,
                            },
                          }
                    }
                  >
                    Hi, I am <HeroNatalieWongHover reduceMotion={reduceMotion} />.
                  </motion.p>
                </div>

                <h1 className="m-0">
                  <HeroMaskedWords
                    lines={HEADLINE_LINES}
                    reduceMotion={reduceMotion}
                    motionActive={heroMotionReady}
                    wordClassName={headlineWordClass}
                    lineGapClassName="gap-[0.45em] md:gap-[0.48em]"
                  />
                </h1>
              </header>

              <footer className="mt-[100px] max-w-[min(36rem,92vw)] shrink-0 pb-[max(1rem,env(safe-area-inset-bottom))] md:mt-0 lg:max-w-[min(42rem,94vw)]">
                <HeroFooterLines
                  reduceMotion={reduceMotion}
                  motionActive={heroMotionReady}
                  startDelay={FOOTER_START_AFTER_HEADLINE_S}
                  className="text-[clamp(1rem,2vw,1.35rem)] font-light leading-[1.22] tracking-[0.02em] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.82),0_2px_16px_rgba(0,0,0,0.45)] md:leading-[1.35]"
                  lines={[
                    "From strategic analysis to high-fidelity delivery,",
                    "I manage the entire lifecycle to keep every detail on track.",
                  ]}
                />
              </footer>
            </motion.div>

            <motion.div
              suppressHydrationWarning
              initial={{ opacity: heroMotionReady ? 1 : 0 }}
              animate={{ opacity: heroMotionReady ? 1 : 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.28,
                ease: HERO_COPY_ENTRANCE_EASE,
              }}
              className="pointer-events-none absolute bottom-10 left-1/2 z-[220] -translate-x-1/2 text-center md:bottom-12"
            >
              <motion.div
                suppressHydrationWarning
                style={
                  hydrated && heroMotionReady
                    ? { opacity: scrollHintOpacity }
                    : { opacity: 1 }
                }
              >
                <p className="text-[10px] font-normal uppercase tracking-[0.35em] text-white/45">
                  Scroll
                </p>
                <div className="relative mx-auto mt-2 h-11 w-px overflow-visible" aria-hidden>
                  <motion.div
                    suppressHydrationWarning
                    className="absolute inset-x-0 bottom-0 top-0 w-full rounded-full bg-gradient-to-b from-orange-400/95 via-white/55 to-transparent shadow-[0_0_12px_rgba(255,140,70,0.25)]"
                    initial={{ scaleY: 0.72 }}
                    animate={
                      hydrated && heroMotionReady
                        ? {
                            scaleY: [0.58, 1, 0.66, 0.92, 0.58],
                          }
                        : { scaleY: 0.72 }
                    }
                    transition={{
                      duration: 2.85,
                      repeat: hydrated && heroMotionReady ? Infinity : 0,
                      ease: [0.45, 0, 0.55, 1],
                    }}
                    style={{ transformOrigin: "bottom center" }}
                  />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </HeroFlowingCycleProvider>
    </section>
  )
})

HeroSection.displayName = "HeroSection"

export default HeroSection
