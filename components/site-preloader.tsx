"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"

const PRELOADER_BG = "#1A1A1A"
/** Logo 填充完成後才進入 burst → reveal（秒級銜接方塊下降） */
const LOAD_DURATION_MS = 1500

/** Strips use tween (not spring): spring `onAnimationComplete` waits out long settling tails, so hero copy stayed locked after bars looked gone. */
const REVEAL_STRIP_DURATION_S = 0.54
const REVEAL_STRIP_STAGGER_S = 0.055
/** Fallback if completion callback never runs */
const REVEAL_FALLBACK_MS = Math.ceil(
  (4 * REVEAL_STRIP_STAGGER_S + REVEAL_STRIP_DURATION_S + 0.28) * 1000
)

function NatwLogoFill({ progressPct }: { progressPct: number }) {
  const clip = Math.max(0, Math.min(100, progressPct))
  return (
    <div
      className="relative w-[min(160px,39vw)]"
      style={{ aspectRatio: "508 / 253" }}
    >
      <img
        src="/natwlogo.svg"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-contain opacity-[0.38] grayscale"
        draggable={false}
        aria-hidden
      />
      <div
        className="absolute inset-0"
        style={{
          clipPath: `inset(0 ${100 - clip}% 0 0)`,
          WebkitClipPath: `inset(0 ${100 - clip}% 0 0)`,
        }}
      >
        <img
          src="/natwlogo.svg"
          alt=""
          className="pointer-events-none h-full w-full object-contain brightness-0 invert"
          draggable={false}
          aria-hidden
        />
      </div>
    </div>
  )
}

/** One paint after unmount — scroll compensation + scrollbar-gutter usually removes need for double-rAF. */
function scheduleAfterPreloaderPaint(cb: () => void) {
  requestAnimationFrame(cb)
}

export type SitePreloaderProps = {
  /** Fires once when preloader finishes (or immediately when reduced-motion skip). */
  onComplete?: () => void
}

export function SitePreloader({ onComplete }: SitePreloaderProps) {
  const prefersReducedMotion = useReducedMotion()
  const skip = prefersReducedMotion === true
  const [mounted, setMounted] = useState(true)
  const [phase, setPhase] = useState<"load" | "burst" | "reveal">("load")
  const [progress, setProgress] = useState(0)
  const loadRaf = useRef(0)
  const finishedRevealRef = useRef(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const finalizePreloader = () => {
    if (finishedRevealRef.current) return
    finishedRevealRef.current = true
    setMounted(false)
    scheduleAfterPreloaderPaint(() => {
      onCompleteRef.current?.()
    })
  }

  const skipNotifiedRef = useRef(false)
  useEffect(() => {
    if (!skip) return
    if (skipNotifiedRef.current) return
    skipNotifiedRef.current = true
    scheduleAfterPreloaderPaint(() => {
      onCompleteRef.current?.()
    })
  }, [skip])

  useEffect(() => {
    if (skip || !mounted) return
    const html = document.documentElement
    const prevOverscroll = html.style.overscrollBehavior
    html.style.overscrollBehavior = "none"

    const blockScroll = (e: Event) => {
      e.preventDefault()
    }
    const opts: AddEventListenerOptions = { passive: false }

    /** Lock scroll without overflow:hidden (keeps scrollbar rail visible). */
    window.addEventListener("wheel", blockScroll, opts)
    window.addEventListener("touchmove", blockScroll, opts)

    const blockKeyScroll = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "PageDown" ||
        e.key === "PageUp" ||
        e.key === "Home" ||
        e.key === "End"
      ) {
        e.preventDefault()
      }
    }
    window.addEventListener("keydown", blockKeyScroll, opts)

    return () => {
      html.style.overscrollBehavior = prevOverscroll
      window.removeEventListener("wheel", blockScroll, opts)
      window.removeEventListener("touchmove", blockScroll, opts)
      window.removeEventListener("keydown", blockKeyScroll, opts)
    }
  }, [skip, mounted])

  useEffect(() => {
    if (!mounted || skip || phase !== "load") return
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / LOAD_DURATION_MS)
      const eased = 1 - Math.pow(1 - t, 2.65)
      setProgress(eased * 100)
      if (t < 1) {
        loadRaf.current = requestAnimationFrame(tick)
      } else {
        setPhase("burst")
      }
    }
    loadRaf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(loadRaf.current)
  }, [mounted, skip, phase])

  useEffect(() => {
    if (skip || phase !== "reveal") return
    const id = window.setTimeout(() => {
      finalizePreloader()
    }, REVEAL_FALLBACK_MS)
    return () => window.clearTimeout(id)
  }, [skip, phase])

  if (skip) return null

  if (!mounted) return null

  const revealActive = phase === "reveal"

  return (
    <div
      className="fixed inset-0 z-[10050] flex flex-col overflow-hidden"
      style={{
        /* reveal 時根層必須透明，否則方塊滑落後仍只看到同色底，結尾卸載會像「只有 fade」 */
        backgroundColor: revealActive ? "transparent" : PRELOADER_BG,
      }}
      aria-busy={!revealActive}
      role="presentation"
      aria-live="polite"
    >
      <span className="sr-only">Loading studio experience</span>

      {phase === "load" ? (
        <div className="flex flex-1 items-center justify-center">
          <NatwLogoFill progressPct={progress} />
        </div>
      ) : null}

      {phase === "burst" ? (
        <div className="flex flex-1 items-center justify-center">
          <motion.div
            initial={{
              scale: 1,
              opacity: 1,
              filter: "brightness(1)",
            }}
            animate={{
              scale: [1, 1.072, 1.035],
              opacity: [1, 1, 0],
              filter: [
                "brightness(1)",
                "brightness(2.45)",
                "brightness(1.2)",
              ],
            }}
            transition={{
              duration: 0.62,
              times: [0, 0.32, 1],
              ease: [0.42, 0, 0.58, 1],
            }}
            onAnimationComplete={() => setPhase("reveal")}
          >
            <NatwLogoFill progressPct={100} />
          </motion.div>
        </div>
      ) : null}

      {phase === "reveal" ? (
        <div className="absolute inset-0 z-[1] flex h-[100vh] w-full flex-row overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.div
              key={i}
              initial={{ y: 0 }}
              animate={{ y: "110%" }}
              transition={{
                duration: REVEAL_STRIP_DURATION_S,
                delay: i * REVEAL_STRIP_STAGGER_S,
                ease: [0.32, 0, 0.24, 1],
              }}
              className="h-[100vh] w-[20vw] shrink-0"
              style={{ backgroundColor: PRELOADER_BG }}
              onAnimationComplete={
                i === 4 ? () => finalizePreloader() : undefined
              }
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
