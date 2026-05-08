"use client"

import React, { useEffect, useLayoutEffect, useRef } from "react"
import { useReducedMotion } from "framer-motion"

export type VisualExcellenceDefaultGridProps = {
  /** 預設誇張分佈；hover 平滑回到設計基準並顯示虛線外框 */
  isHovered: boolean
  className?: string
}

const VB = 100

/** 回歸位置（viewBox 0–100）— 設計基準（子元件一律繪於此座標） */
export const VISUAL_EXCELLENCE_SHAPE_HOME = {
  square: { x: 12.5, y: 12.5, w: 37.5, h: 37.5 },
  circle: { cx: 75, cy: 31.25, r: 18.75 },
  pill: { x: 12.5, y: 62.5, w: 75, h: 25 },
  triangle: {
    points: "75,20.25 65.474,36.75 84.526,36.75",
    cx: 75,
    cy: 31.25,
  },
} as const

const { square: sq, circle: ci, pill: pl, triangle: tri } = VISUAL_EXCELLENCE_SHAPE_HOME

/** HOME 錨點（縮放／旋轉中心） */
const sqCx = sq.x + sq.w / 2
const sqCy = sq.y + sq.h / 2
const plCx = pl.x + pl.w / 2
const plCy = pl.y + pl.h / 2

/** settle=0 時錨點在世界座標中的位置、旋轉角（deg）、縮放；hover 時皆 lerped 回 HOME */
const SPREAD_SQUARE = { bx: 86, by: 18, rotDeg: 12, scale: 2 }
const SPREAD_CIRCLE = { bx: 50, by: 50, rotDeg: 0, scale: 1.5 }
const SPREAD_PILL = { bx: 24, by: 30, rotDeg: -14, scale: 1 }
const SPREAD_TRIANGLE = { bx: 92, by: 90, rotDeg: 0, scale: 3 }

const STROKE_ORANGE = "#fb923c"
const STROKE_WHITE = "rgba(255,255,255,0.9)"
const STROKE_YELLOW = "#fde047"
const STROKE_AMBER = "#fbbf24"

const DASH = "5 4"

function blend(spread: number, home: number, settle: number) {
  return spread + (home - spread) * settle
}

function tfAnchored(
  ax: number,
  ay: number,
  spread: { bx: number; by: number; rotDeg: number; scale: number },
  settle: number,
) {
  const s = Math.min(1, Math.max(0, settle))
  const bx = blend(spread.bx, ax, s)
  const by = blend(spread.by, ay, s)
  const rot = blend(spread.rotDeg, 0, s)
  const sc = blend(spread.scale, 1, s)
  return `translate(${bx} ${by}) rotate(${rot}) scale(${sc}) translate(${-ax} ${-ay})`
}

const strokeBase = {
  strokeWidth: 0.52,
  vectorEffect: "non-scaling-stroke" as const,
  fill: "none" as const,
}

type GroupRefs = {
  sq: SVGGElement | null
  ci: SVGGElement | null
  pl: SVGGElement | null
  tri: SVGGElement | null
}

function applyBlendedTransforms(refs: GroupRefs, settle: number) {
  const { sq: gSq, ci: gCi, pl: gPl, tri: gTri } = refs
  gSq?.setAttribute("transform", tfAnchored(sqCx, sqCy, SPREAD_SQUARE, settle))
  gCi?.setAttribute("transform", tfAnchored(ci.cx, ci.cy, SPREAD_CIRCLE, settle))
  gPl?.setAttribute("transform", tfAnchored(plCx, plCy, SPREAD_PILL, settle))
  gTri?.setAttribute("transform", tfAnchored(tri.cx, tri.cy, SPREAD_TRIANGLE, settle))
}

/**
 * Visual Excellence：預設誇張分佈（可裁切）；hover 平滑回歸 HOME。
 */
export function VisualExcellenceDefaultGrid({ isHovered, className }: VisualExcellenceDefaultGridProps) {
  const reduceMotion = useReducedMotion()
  const hoveredRef = useRef(isHovered)
  hoveredRef.current = isHovered

  /** 1 = HOME；0 = spread */
  const settleRef = useRef(isHovered ? 1 : 0)
  const lastNowRef = useRef<number | null>(null)

  const gSqRef = useRef<SVGGElement>(null)
  const gCiRef = useRef<SVGGElement>(null)
  const gPlRef = useRef<SVGGElement>(null)
  const gTriRef = useRef<SVGGElement>(null)

  const groupRefs = (): GroupRefs => ({
    sq: gSqRef.current,
    ci: gCiRef.current,
    pl: gPlRef.current,
    tri: gTriRef.current,
  })

  useLayoutEffect(() => {
    if (!reduceMotion) return
    const snap = isHovered ? 1 : 0
    settleRef.current = snap
    applyBlendedTransforms(groupRefs(), snap)
  }, [reduceMotion, isHovered])

  useLayoutEffect(() => {
    if (reduceMotion) return
    applyBlendedTransforms(groupRefs(), settleRef.current)
  }, [reduceMotion])

  useEffect(() => {
    if (reduceMotion) return

    let id = 0
    lastNowRef.current = null

    const tick = (now: number) => {
      const prev = lastNowRef.current
      lastNowRef.current = now
      const dtSec = prev == null ? 1 / 60 : Math.min(0.05, (now - prev) / 1000)

      const calm = hoveredRef.current
      const target = calm ? 1 : 0
      const lambda = calm ? 4.8 : 5.8
      settleRef.current += (target - settleRef.current) * (1 - Math.exp(-lambda * dtSec))
      if (Math.abs(settleRef.current - target) < 0.002) settleRef.current = target

      applyBlendedTransforms(groupRefs(), settleRef.current)

      id = requestAnimationFrame(tick)
    }

    id = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(id)
      lastNowRef.current = null
    }
  }, [reduceMotion])

  const prxHome = pl.h / 2

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 bottom-[40%] z-[7] overflow-hidden rounded-[inherit] ${className ?? ""}`}
      aria-hidden
    >
      <div
        className="absolute inset-[8%] flex translate-y-[15px] items-start justify-center"
        style={{ containerType: "size" }}
      >
        <div
          className="aspect-square max-h-full shrink-0"
          style={{ width: "min(100cqw, 100cqh)", maxWidth: "100%" }}
        >
          <div className="box-border h-full w-full overflow-hidden p-[5.5%]">
            <svg
              viewBox={`0 0 ${VB} ${VB}`}
              className="block h-full w-full overflow-hidden"
              preserveAspectRatio="xMidYMid meet"
            >
              <g ref={gSqRef}>
                <rect
                  x={sq.x}
                  y={sq.y}
                  width={sq.w}
                  height={sq.h}
                  stroke={STROKE_ORANGE}
                  strokeDasharray={isHovered ? DASH : undefined}
                  {...strokeBase}
                />
              </g>

              <g ref={gCiRef}>
                <circle
                  cx={ci.cx}
                  cy={ci.cy}
                  r={ci.r}
                  stroke={STROKE_WHITE}
                  strokeDasharray={isHovered ? DASH : undefined}
                  {...strokeBase}
                />
              </g>

              <g ref={gPlRef}>
                <rect
                  x={pl.x}
                  y={pl.y}
                  width={pl.w}
                  height={pl.h}
                  rx={prxHome}
                  ry={prxHome}
                  stroke={STROKE_YELLOW}
                  strokeDasharray={isHovered ? DASH : undefined}
                  {...strokeBase}
                />
              </g>

              <g ref={gTriRef}>
                <polygon
                  points={tri.points}
                  stroke={STROKE_AMBER}
                  strokeDasharray={isHovered ? DASH : undefined}
                  {...strokeBase}
                  strokeLinejoin="round"
                />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
