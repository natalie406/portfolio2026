"use client"

import React from "react"
import { AnimatePresence, motion } from "framer-motion"

export type NormalizedPointer = { x: number; y: number }

export type VisualExcellenceCrosshairProps = {
  /** 卡片座標系內 0–1；離開卡片時為 null */
  pointer: NormalizedPointer | null
  className?: string
}

/**
 * Visual Excellence：十字線（DOM + CSS 漸層，避免 SVG axis-aligned line 在 WebKit 上不畫）。
 */
export function VisualExcellenceCrosshair({ pointer, className }: VisualExcellenceCrosshairProps) {
  const active = pointer != null
  const px = active ? pointer.x * 100 : 50
  const py = active ? pointer.y * 100 : 50

  /** 幼線 + 淺灰（tail neutral ~ gray-300–400） */
  const hGrad =
    "linear-gradient(90deg, transparent 0%, rgba(209,213,219,0.2) 14%, rgba(229,231,235,0.72) 50%, rgba(209,213,219,0.2) 86%, transparent 100%)"
  const vGrad =
    "linear-gradient(180deg, transparent 0%, rgba(209,213,219,0.2) 14%, rgba(229,231,235,0.72) 50%, rgba(209,213,219,0.2) 86%, transparent 100%)"

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-[8] overflow-hidden rounded-[inherit] ${className ?? ""}`}
      aria-hidden
    >
      <AnimatePresence>
        {active ? (
          <motion.div
            key="reticle"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="absolute left-0 right-0 will-change-[top]"
              style={{
                top: `${py}%`,
                height: 0.5,
                transform: "translateY(-50%)",
                backgroundImage: hGrad,
                boxShadow: "0 0 3px rgba(156,163,175,0.12)",
              }}
            />
            <div
              className="absolute top-0 bottom-0 will-change-[left]"
              style={{
                left: `${px}%`,
                width: 0.5,
                transform: "translateX(-50%)",
                backgroundImage: vGrad,
                boxShadow: "0 0 3px rgba(156,163,175,0.12)",
              }}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
