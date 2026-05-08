"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion"

const EASE_LUXE: [number, number, number, number] = [0.22, 1, 0.36, 1]
/** Hover 織網／狀態切換：對稱 ease-in-out */
const EASE_IN_OUT: [number, number, number, number] = [0.42, 0, 0.58, 1]

/** 輻條數 */
const SPOKES = 11
/** 捕絲總圈數（idle `IDLE_LAYERS` + hover 再織 `TOTAL_LAYERS - IDLE_LAYERS`） */
const TOTAL_LAYERS = 7
/** 預設顯示圈數 */
const IDLE_LAYERS = 4

const INNER_SPIRAL_COUNT = IDLE_LAYERS * SPOKES

/** 蛛網幾何中心（須與 buildOrbWeb(cx, cy) 一致） */
const WEB_CX = 50
const WEB_CY = 34
/** 整張蛛網視覺縮放（相對於中心） */
const WEB_SCALE = 1.1

/** idle 內圈捕絲：較亮中性灰 */
const STROKE_INNER_SPIRAL = "rgba(178, 180, 188, 0.58)"
/** idle 輻條：較亮中性灰 */
const STROKE_RADIAL_IDLE = "rgba(162, 164, 174, 0.48)"
/** hover 輻條（無 flow 或 reduced-motion 時後備） */
const STROKE_RADIAL_HOVER = "#fb923c"

/** Hover 漸變沿織網方向流的週期（秒）——較短則變色較快 */
const HOVER_FLOW_DURATION_S = 10

/** flowPhase 更新粒度（愈大愈順滑，渲染略增） */
const HOVER_FLOW_PHASE_STEPS = 288

/** idle 輻條線寬 */
const STROKE_RADIAL_IDLE_WIDTH = 0.148
/** hover 捕絲線寬（較幼） */
const STROKE_WEB_HOVER = 0.138
/** hover 輻條線寬 */
const STROKE_RADIAL_HOVER_WIDTH = 0.138
/** idle 內圈捕絲線寬 */
const STROKE_INNER_SPIRAL_WIDTH = 0.168

/** Match SVG numeric output between Node SSR and the browser (float drift). */
function svgRound(n: number): number {
  return Math.round(n * 1e6) / 1e6
}

/** idle 輻條外端沿向量伸縮係數（呼吸幅度，約 ±4.5%） */
const RADIAL_BREATHE_MIN = 0.955
const RADIAL_BREATHE_MAX = 1.045

/** idle 整張預設蛛網：viewBox 座標下的輕微平移浮動（與輻條呼吸疊加） */
const WEB_FLOAT_X = [0, 0.42, -0.32, 0.36, 0] as const
const WEB_FLOAT_Y = [0, -0.68, 0.36, -0.44, 0] as const
const WEB_FLOAT_DURATION = 7.4

/** 織網順序：深橙 → 橙 → 黃 → 淺黃 → 白（RGB） */
const WEAVE_RGB_STOPS: readonly [number, number, number][] = [
  [194, 65, 12], // #c2410c
  [251, 146, 60], // #fb923c
  [250, 204, 21], // #facc15
  [254, 240, 138], // #fef08a
  [255, 255, 255],
]

function rgbToCss(r: number, g: number, b: number): string {
  return `rgb(${r}, ${g}, ${b})`
}

/** t∈ℝ → fract ∈[0,1) */
function fract01(t: number): number {
  let x = t % 1
  if (x < 0) x += 1
  return x
}

/** 沿漸變色標 u∈[0,1] 線性取色 */
function sampleWeaveGradient(u: number): string {
  const stops = WEAVE_RGB_STOPS
  if (stops.length === 1) {
    const [r, g, b] = stops[0]!
    return rgbToCss(r, g, b)
  }
  const t = fract01(u)
  const span = stops.length - 1
  const pos = t * span
  const i = Math.min(Math.floor(pos), span - 1)
  const frac = pos - i
  const [r0, g0, b0] = stops[i]!
  const [r1, g1, b1] = stops[i + 1]!
  return rgbToCss(
    Math.round(r0 + (r1 - r0) * frac),
    Math.round(g0 + (g1 - g0) * frac),
    Math.round(b0 + (b1 - b0) * frac),
  )
}

/**
 * 沿織網順序 + phase 偏移在諸色標間流動（phase 緩增時整段漸變優雅平移）。
 */
function weaveStrokeColor(
  weaveIndex: number,
  totalSegments: number,
  phaseShift = 0,
): string {
  const stops = WEAVE_RGB_STOPS
  if (totalSegments <= 1 || stops.length === 1) {
    const [r, g, b] = stops[stops.length - 1]!
    return rgbToCss(r, g, b)
  }
  const base = weaveIndex / (totalSegments - 1)
  return sampleWeaveGradient(base + phaseShift)
}

/** Hover 輻條：角向位置與 flow 疊加，與捕絲同一套色標 */
function radialHoverStroke(spokeIndex: number, spokeCount: number, phase: number): string {
  if (spokeCount <= 1) return sampleWeaveGradient(phase)
  const along = spokeIndex / (spokeCount - 1)
  return sampleWeaveGradient(along * 0.52 + phase * 0.48)
}

export type AdaptiveEvolutionNetworkProps = {
  isHovered: boolean
  className?: string
}

type RadialSeg = { id: string; x0: number; y0: number; x1: number; y1: number }

type SpiralSeg = {
  id: string
  d: string
  layer: number
  weaveIndex: number
}

function det01(seed: number): number {
  let t = Math.sin(seed * 127.145823 + 91.732118) * 41851.94623
  t -= Math.floor(t)
  if (t < 0) t += 1
  return t
}

function buildOrbWeb(cx: number, cy: number): {
  radials: RadialSeg[]
  spirals: SpiralSeg[]
} {
  const hole = 3.85
  /** 畫滿 viewBox（超出部份由外層 slice 裁切），視覺更滿版 */
  const maxSpiralR = 36.8

  const spokeAngles: number[] = []
  {
    const sector = (2 * Math.PI) / SPOKES
    const deltas: number[] = []
    let rawSum = 0
    for (let i = 0; i < SPOKES; i++) {
      const wobble = (det01(i * 16.913 + 4.902) - 0.5) * 0.72 * sector
      const d = sector + wobble
      deltas.push(d)
      rawSum += d
    }
    const scale = (2 * Math.PI) / rawSum
    const hubTwist = (det01(71.414) - 0.5) * 0.24
    let a = -Math.PI / 2 + hubTwist
    for (let i = 0; i < SPOKES; i++) {
      spokeAngles.push(a)
      a += deltas[i]! * scale
    }
  }

  const ringMeanR: number[] = []
  {
    let r = hole + 0.42
    for (let k = 0; k < TOTAL_LAYERS; k++) {
      const smooth = Math.pow((k + 1) / TOTAL_LAYERS, 1.15) * 3.05
      const jitter = (det01(k * 8.311 + 1.204) - 0.5) * 0.34
      const gap = 0.42 + smooth + jitter
      r += gap
      ringMeanR.push(svgRound(Math.min(r, maxSpiralR)))
    }
  }

  const rGrid: number[][] = []
  for (let k = 0; k < TOTAL_LAYERS; k++) {
    const mean = ringMeanR[k]!
    const row: number[] = []
    for (let i = 0; i < SPOKES; i++) {
      const w =
        (det01(k * 47.11 + i * 19.073 + 11.388) - 0.5) * (1.05 + k * 0.06)
      row.push(svgRound(mean + w))
    }
    rGrid.push(row)
  }

  const tipBase = ringMeanR[TOTAL_LAYERS - 1]! + 1.05

  const pt = (theta: number, rad: number): [number, number] => [
    svgRound(cx + rad * Math.cos(theta)),
    svgRound(cy + rad * Math.sin(theta)),
  ]

  const radials: RadialSeg[] = []
  for (let i = 0; i < SPOKES; i++) {
    const th = spokeAngles[i]!
    const holeEnd = hole + (det01(i * 31.07 + 6.22) - 0.5) * 0.22
    const tip = tipBase + (det01(i * 23.401 + 88.17) - 0.5) * 1.45
    const [x0, y0] = pt(th, holeEnd)
    const [x1, y1] = pt(th, tip)
    radials.push({ id: `rad-${i}`, x0, y0, x1, y1 })
  }

  const spiralQuadOrganic = (spokeI: number, layerK: number): string => {
    const i2 = (spokeI + 1) % SPOKES
    let ta = spokeAngles[spokeI]!
    let tb = spokeAngles[i2]!
    if (tb <= ta) tb += 2 * Math.PI

    const ra = rGrid[layerK]![spokeI]!
    const rb = rGrid[layerK]![i2]!
    const [x0, y0] = pt(spokeAngles[spokeI]!, ra)
    const [x2, y2] = pt(spokeAngles[i2]!, rb)

    const midAng = ta + (tb - ta) * (0.42 + det01(layerK * 21.7 + spokeI * 9.31 + 50.12) * 0.16)
    const rChordMid = (ra + rb) / 2
    const bow =
      0.42 +
      layerK * 0.036 +
      (ra + rb) * 0.009 +
      det01(layerK * 13.02 + spokeI * 7.55 + 4.01) * 0.62

    const [xc, yc] = pt(midAng, rChordMid - bow)
    return `M ${svgRound(x0)} ${svgRound(y0)} Q ${svgRound(xc)} ${svgRound(yc)} ${svgRound(x2)} ${svgRound(y2)}`
  }

  const spirals: SpiralSeg[] = []
  let weaveIndex = 0
  for (let k = 0; k < TOTAL_LAYERS; k++) {
    for (let i = 0; i < SPOKES; i++) {
      spirals.push({
        id: `sp-${k}-${i}`,
        d: spiralQuadOrganic(i, k),
        layer: k,
        weaveIndex: weaveIndex++,
      })
    }
  }

  return { radials, spirals }
}

type RadialSpokesProps = {
  radials: RadialSeg[]
  isHovered: boolean
  reduceMotion: boolean | null
  /** 0–1，hover 且允許動效時驅動輻條／織線同色標流動 */
  flowPhase?: number
}

/** Default：輻條外端輕微伸縮；hover / reduce motion 為靜態全長 */
function RadialSpokes({ radials, isHovered, reduceMotion, flowPhase = 0 }: RadialSpokesProps) {
  const breathe = !isHovered && !reduceMotion

  return (
    <g>
      {radials.map((r, i) => {
        const stroke =
          isHovered && !reduceMotion
            ? radialHoverStroke(i, SPOKES, flowPhase)
            : isHovered
              ? STROKE_RADIAL_HOVER
              : STROKE_RADIAL_IDLE
        const sw = isHovered ? STROKE_RADIAL_HOVER_WIDTH : STROKE_RADIAL_IDLE_WIDTH
        const common = {
          fill: "none" as const,
          stroke,
          strokeWidth: sw,
          strokeLinecap: "round" as const,
          vectorEffect: "nonScalingStroke" as const,
        }
        const dx = r.x1 - r.x0
        const dy = r.y1 - r.y0

        const xShort = svgRound(r.x0 + dx * RADIAL_BREATHE_MIN)
        const yShort = svgRound(r.y0 + dy * RADIAL_BREATHE_MIN)
        const xLong = svgRound(r.x0 + dx * RADIAL_BREATHE_MAX)
        const yLong = svgRound(r.y0 + dy * RADIAL_BREATHE_MAX)

        return (
          <motion.line
            key={r.id}
            x1={svgRound(r.x0)}
            y1={svgRound(r.y0)}
            x2={svgRound(r.x1)}
            y2={svgRound(r.y1)}
            initial={false}
            animate={
              breathe
                ? {
                    x2: [xShort, xLong, xShort],
                    y2: [yShort, yLong, yShort],
                  }
                : { x2: svgRound(r.x1), y2: svgRound(r.y1) }
            }
            transition={
              breathe
                ? {
                    duration: 2.55 + (i % 6) * 0.13,
                    repeat: Infinity,
                    ease: EASE_LUXE,
                    delay: i * 0.068 + (i % 4) * 0.05,
                  }
                : { duration: 0.22, ease: EASE_IN_OUT }
            }
            {...common}
          />
        )
      })}
    </g>
  )
}

/**
 * Adaptive Evolution：上半區 slice 填滿；hover 捕絲沿織網順序為深橙→橙→黃→淺黃→白的漸變。
 */
export function AdaptiveEvolutionNetwork({ isHovered, className }: AdaptiveEvolutionNetworkProps) {
  const { radials, spirals } = useMemo(() => buildOrbWeb(WEB_CX, WEB_CY), [])
  const innerSpirals = useMemo(() => spirals.filter((s) => s.layer < IDLE_LAYERS), [spirals])

  const reduceMotion = useReducedMotion()
  const prevHovered = useRef(false)
  const [weaveGen, setWeaveGen] = useState(0)

  const flowMv = useMotionValue(0)
  const [flowPhase, setFlowPhase] = useState(0)
  const flowSnapRef = useRef(-1)

  useMotionValueEvent(flowMv, "change", (v) => {
    const step = Math.floor(v * HOVER_FLOW_PHASE_STEPS)
    if (step === flowSnapRef.current) return
    flowSnapRef.current = step
    setFlowPhase(fract01(v))
  })

  useEffect(() => {
    if (!isHovered || reduceMotion) {
      flowSnapRef.current = -1
      flowMv.set(0)
      setFlowPhase(0)
      return
    }
    const ctrl = animate(flowMv, [0, 1], {
      duration: HOVER_FLOW_DURATION_S,
      repeat: Infinity,
      ease: "linear",
    })
    return () => ctrl.stop()
  }, [isHovered, reduceMotion, flowMv])

  useEffect(() => {
    if (isHovered && !prevHovered.current && !reduceMotion) {
      setWeaveGen((g) => g + 1)
    }
    prevHovered.current = isHovered
  }, [isHovered, reduceMotion])

  /** 外圈織線：較短單段 + 略疏 stagger，總時長較短 */
  const weaveDur = reduceMotion ? 0 : 0.26
  const weaveStagger = reduceMotion ? 0 : 0.017

  const spiralTotal = spirals.length

  const ghostSpirals = isHovered ? [] : innerSpirals

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 bottom-[36%] z-[6] overflow-hidden ${className ?? ""}`}
      aria-hidden
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 100 68"
        preserveAspectRatio="xMidYMid slice"
      >
        <g transform={`translate(${WEB_CX} ${WEB_CY}) scale(${WEB_SCALE}) translate(${-WEB_CX} ${-WEB_CY})`}>
          <motion.g
            initial={false}
            animate={
              reduceMotion || isHovered ? { x: 0, y: 0 } : { x: [...WEB_FLOAT_X], y: [...WEB_FLOAT_Y] }
            }
            transition={
              reduceMotion || isHovered
                ? { duration: 0.32, ease: EASE_IN_OUT }
                : { duration: WEB_FLOAT_DURATION, repeat: Infinity, ease: EASE_LUXE }
            }
          >
            <RadialSpokes
              radials={radials}
              isHovered={isHovered}
              reduceMotion={reduceMotion}
              flowPhase={isHovered && !reduceMotion ? flowPhase : undefined}
            />

            <motion.g
              initial={false}
              animate={{ opacity: isHovered ? 0 : 1 }}
              transition={{ duration: 0.22, ease: EASE_IN_OUT }}
            >
              {ghostSpirals.map((s) => (
                <path
                  key={`gs-${s.id}`}
                  d={s.d}
                  fill="none"
                  stroke={STROKE_INNER_SPIRAL}
                  strokeWidth={STROKE_INNER_SPIRAL_WIDTH}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="nonScalingStroke"
                />
              ))}
            </motion.g>
          </motion.g>

          {reduceMotion && isHovered ? (
            <g>
              {spirals.map((s) => (
                <path
                  key={`rm-${s.id}`}
                  d={s.d}
                  fill="none"
                  stroke={weaveStrokeColor(s.weaveIndex, spiralTotal, 0)}
                  strokeWidth={STROKE_WEB_HOVER}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="nonScalingStroke"
                />
              ))}
            </g>
          ) : null}

          <AnimatePresence initial={false}>
            {isHovered && !reduceMotion ? (
              <motion.g key={weaveGen}>
                {spirals.map((s) => {
                  const isInner = s.layer < IDLE_LAYERS
                  const outerDelay = Math.max(0, s.weaveIndex - INNER_SPIRAL_COUNT) * weaveStagger
                  const delay = isInner ? 0 : outerDelay
                  const dur = isInner ? 0.14 : weaveDur
                  const stroke = weaveStrokeColor(s.weaveIndex, spiralTotal, flowPhase)
                  return (
                    <motion.path
                      key={s.id}
                      d={s.d}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={STROKE_WEB_HOVER}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="nonScalingStroke"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{
                        pathLength: {
                          duration: dur,
                          delay,
                          ease: EASE_IN_OUT,
                        },
                      }}
                    />
                  )
                })}
              </motion.g>
            ) : null}
          </AnimatePresence>
        </g>
      </svg>
    </div>
  )
}
