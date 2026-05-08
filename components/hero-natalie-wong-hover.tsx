"use client"

import Image from "next/image"
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

const ORANGE_REVEAL_EASE: [number, number, number, number] = [0.42, 0, 0.58, 1]

/** Matches hero intro `motion.p` text-shadow when name is not highlighted */
const INTRO_NAME_TEXT_SHADOW =
  "0 1px 2px rgba(0,0,0,0.82), 0 2px 18px rgba(0,0,0,0.48)"

const PIC_SIZE_PX = 112
const CURSOR_OFFSET_X = 28
const CURSOR_OFFSET_Y = -104

type HeroNatalieWongHoverProps = {
  /** Disable cursor-follow / spring avatar when user prefers reduced motion */
  reduceMotion?: boolean
}

export function HeroNatalieWongHover({ reduceMotion = false }: HeroNatalieWongHoverProps) {
  /** Orange fill + underline + contrast text */
  const [glowActive, setGlowActive] = useState(false)
  /** Floating avatar — pointer only */
  const [pointerInside, setPointerInside] = useState(false)
  const mountedRef = useRef(true)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const smoothX = useSpring(mouseX, {
    stiffness: reduceMotion ? 500 : 140,
    damping: reduceMotion ? 80 : 22,
    mass: reduceMotion ? 1 : 0.45,
  })
  const smoothY = useSpring(mouseY, {
    stiffness: reduceMotion ? 500 : 140,
    damping: reduceMotion ? 80 : 22,
    mass: reduceMotion ? 1 : 0.45,
  })
  const tilt = useMotionValue(0)

  useAnimationFrame(() => {
    if (!mountedRef.current) return
    if (!pointerInside || reduceMotion) {
      tilt.set(0)
      return
    }
    const dx = mouseX.get() - smoothX.get()
    const dy = mouseY.get() - smoothY.get()
    tilt.set(Math.max(-12, Math.min(12, dx * 0.12 - dy * 0.05)))
  })

  const [portalReady, setPortalReady] = useState(false)

  useEffect(() => {
    setPortalReady(true)
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (!pointerInside || reduceMotion) return
    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [pointerInside, reduceMotion, mouseX, mouseY])

  const picLeft = useTransform(smoothX, (x) => x + CURSOR_OFFSET_X - PIC_SIZE_PX / 2)
  const picTop = useTransform(smoothY, (y) => y + CURSOR_OFFSET_Y - PIC_SIZE_PX / 2)

  const syncPointerToSprings = (clientX: number, clientY: number) => {
    mouseX.set(clientX)
    mouseY.set(clientY)
    smoothX.jump(clientX)
    smoothY.jump(clientY)
  }

  return (
    <>
      <motion.span
        className="relative isolate inline cursor-pointer rounded-[4px] px-[0.22em] py-[0.30em] outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-orange-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        onPointerEnter={(e) => {
          syncPointerToSprings(e.clientX, e.clientY)
          setGlowActive(true)
          setPointerInside(true)
        }}
        onPointerLeave={() => {
          setPointerInside(false)
          setGlowActive(false)
        }}
        tabIndex={0}
        onFocus={() => setGlowActive(true)}
        onBlur={() => {
          setGlowActive(false)
          setPointerInside(false)
        }}
      >
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-[4px] bg-[#ff7a00]"
          initial={false}
          animate={{ scaleX: glowActive ? 1 : 0 }}
          transition={{ duration: 0.38, ease: ORANGE_REVEAL_EASE }}
          style={{ transformOrigin: "left center", zIndex: 0 }}
        />

        <motion.span
          className="relative z-[2] inline-block border-b border-transparent pb-[0.02em] align-baseline font-[inherit] leading-[inherit] [box-decoration-break:clone]"
          animate={{
            color: "#ffffff",
            textShadow: glowActive ? "none" : INTRO_NAME_TEXT_SHADOW,
            borderBottomColor: glowActive
              ? "rgba(255,255,255,0)"
              : "rgba(255,255,255,0.55)",
          }}
          transition={{ duration: 0.38, ease: ORANGE_REVEAL_EASE }}
        >
          Natalie Wong
        </motion.span>
      </motion.span>

      {portalReady
        ? createPortal(
            <AnimatePresence>
              {pointerInside && !reduceMotion ? (
                <motion.div
                  key="natalie-profile-float"
                  aria-hidden
                  className="pointer-events-none fixed z-[260] overflow-hidden rounded-full shadow-[0_14px_44px_rgba(0,0,0,0.55)] will-change-transform"
                  style={{
                    width: PIC_SIZE_PX,
                    height: PIC_SIZE_PX,
                    left: picLeft,
                    top: picTop,
                    rotateZ: tilt,
                  }}
                  initial={{ scale: 0.62, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.82, opacity: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 24,
                    mass: 0.55,
                  }}
                >
                  <Image
                    src="/natalie-wong-profile.png"
                    alt=""
                    width={PIC_SIZE_PX}
                    height={PIC_SIZE_PX}
                    className="h-full w-full object-cover"
                    priority={false}
                    draggable={false}
                  />
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  )
}
