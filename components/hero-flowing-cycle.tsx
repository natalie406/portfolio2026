"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
  type RefObject,
} from "react"
import type { MotionValue } from "framer-motion"
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from "framer-motion"

/** Quantize SVG numeric props so Node SSR matches browser hydration (avoids float drift). */
function svgRound(n: number): number {
  return Math.round(n * 1e6) / 1e6
}

/** Large viewBox — wide enough for ∞ + bloom without SVG edge clip. */
const VB_W = 1400
const VB_H = 720
/** Shared artboard: SVG 內幾何不變，由此係數只做「∞ 舞台」縮放；hero 文案在其餘層，獨立於此。 */
const INFINITY_LAYOUT_SCALE = 1.26
/** 縮放後整組 ∞ 水平位移（負值 = 偏左；與 {@link INFINITY_LAYOUT_SCALE} 同套在 NeonInfinitySvg）。 */
const INFINITY_STAGE_OFFSET_X = "clamp(-76px, -6vw, -42px)"
const PATH_CX = VB_W / 2
const PATH_CY = VB_H / 2

type Fig8Pt = { x: number; y: number }

/** Huge figure-8 — another ~+20% vs prior for a fuller-bleed read. */
const FIG8_STEPS = 200
const FIG8_T0 = -Math.PI / 2

/**
 * Parametric lemniscate sample: **one** parameter `t` runs 0→2π — pen never lifts.
 * Same as writing “8” in one stroke (not two arcs merged in code).
 */
function fig8PolylinePoints(
  cx: number,
  cy: number,
  horiz: number,
  vert: number,
  steps: number,
  tStart: number,
): Fig8Pt[] {
  const pts: Fig8Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const t = tStart + (i / steps) * Math.PI * 2
    pts.push({ x: cx + horiz * Math.sin(t), y: cy + vert * Math.sin(2 * t) })
  }
  return pts
}

/** Single SVG subpath: `M → L → … → Z` from the same samples as `FIG8_PTS` (one closed loop). */
function closedInfinityPathD(pts: Fig8Pt[]): string {
  if (pts.length < 2) return ""
  const tail = pts
    .slice(1)
    .map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`)
    .join(" ")
  return `M ${pts[0].x.toFixed(3)},${pts[0].y.toFixed(3)} L ${tail} Z`
}

const FIG8_PTS = fig8PolylinePoints(PATH_CX, PATH_CY, 652, 244, FIG8_STEPS, FIG8_T0)
const INFINITY_D = closedInfinityPathD(FIG8_PTS)
/** One continuous “pen stroke” loop: unique vertices 0..steps-1 (same topology as `INFINITY_D`). */
const FIG8_LOOP: Fig8Pt[] = FIG8_PTS.slice(0, FIG8_STEPS)

/** Closed-loop length (matches `INFINITY_D` polyline). */
function closedPolylineLength(pts: Fig8Pt[], steps: number): number {
  let s = 0
  for (let i = 0; i < steps; i++) {
    s += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y)
  }
  return s
}

const INFINITY_PATH_LEN = closedPolylineLength(FIG8_PTS, FIG8_STEPS)

/** 閉合 8 字各邊累積長度，`FIG8_EDGE_CUM[i]` = 頂點 i 沿前行方向之弧長起點，`FIG8_EDGE_CUM[n]` = 周長。 */
const FIG8_EDGE_CUM: number[] = (() => {
  const acc: number[] = [0]
  let s = 0
  const n = FIG8_LOOP.length
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    s += Math.hypot(FIG8_LOOP[j].x - FIG8_LOOP[i].x, FIG8_LOOP[j].y - FIG8_LOOP[i].y)
    acc.push(s)
  }
  return acc
})()

function tangentClosedLoop(pts: Fig8Pt[], i: number, n: number): { nx: number; ny: number } {
  const im = (i - 1 + n) % n
  const ip = (i + 1) % n
  const dx = pts[ip].x - pts[im].x
  const dy = pts[ip].y - pts[im].y
  const len = Math.hypot(dx, dy) || 1
  return { nx: -dy / len, ny: dx / len }
}

/** Offset hairlines on the **single** closed 8 loop (`… Z`). */
function offsetClosedLoopD(pts: Fig8Pt[], mag: number): string {
  const n = pts.length
  const o = pts.map((p, i) => {
    const { nx, ny } = tangentClosedLoop(pts, i, n)
    return { x: p.x + nx * mag, y: p.y + ny * mag }
  })
  return `M ${o[0].x.toFixed(3)},${o[0].y.toFixed(3)} L ${o.slice(1).map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`).join(" ")} Z`
}

/**
 * 幼 offset 線：**不對稱、不等距**（固定表避免 SSR 抖動）。拉大 `mag` 擴散、多加層、粗細／透明度跳幅加大 → 更鬆、更「亂」。
 * `white: true` → 純白幼線（不含漸層），嵌在群裡做高光。
 */
const TRACE_SPECS: readonly {
  mag: number
  sw: number
  op: number
  white?: boolean
}[] = [
  { mag: 21.35, sw: 0.74, op: 0.2 },
  { mag: -4.85, sw: 0.42, op: 0.09 },
  { mag: -17.6, sw: 0.93, op: 0.27 },
  { mag: 6.2, sw: 1.06, op: 0.32 },
  { mag: -22.15, sw: 0.58, op: 0.13 },
  { mag: -18.25, sw: 0.37, op: 0.18, white: true },
  { mag: 2.15, sw: 0.51, op: 0.11 },
  { mag: 14.95, sw: 0.68, op: 0.18 },
  { mag: -9.75, sw: 0.88, op: 0.25 },
  { mag: -1.25, sw: 0.97, op: 0.22 },
  { mag: 10.45, sw: 0.45, op: 0.1 },
  { mag: 11.55, sw: 0.34, op: 0.15, white: true },
  { mag: -13.9, sw: 0.61, op: 0.15 },
  { mag: 18.8, sw: 1.12, op: 0.34 },
  { mag: -19.45, sw: 0.53, op: 0.12 },
  { mag: -7.35, sw: 0.82, op: 0.21 },
  { mag: 23.4, sw: 0.49, op: 0.11 },
  { mag: -11.2, sw: 0.39, op: 0.08 },
  { mag: 8.05, sw: 1.02, op: 0.29 },
  { mag: -15.55, sw: 0.71, op: 0.17 },
  { mag: 4.65, sw: 0.36, op: 0.07 },
  { mag: -23.05, sw: 0.84, op: 0.23 },
  { mag: 12.25, sw: 0.56, op: 0.14 },
  { mag: -20.8, sw: 0.67, op: 0.19 },
]

const FULL_TRACE_LAYERS = TRACE_SPECS.map((s) => ({
  d: offsetClosedLoopD(FIG8_LOOP, s.mag),
  strokeWidth: s.sw,
  strokeOpacity: s.op,
  white: s.white === true,
}))

/** 主芯筆寬：交叉（|sin t|→0）維持 1×，兩瓣頂約 {@link INFINITY_STROKE_PEAK_MUL}×，過渡用 sin 形態較戲劇化。 */
const INFINITY_STROKE_PEAK_MUL = 1.5

function infinityStrokeWidthMul(t: number): number {
  const s = Math.abs(Math.sin(t))
  const f = Math.pow(Math.max(0, Math.min(1, s)), 0.72)
  return 1 + (INFINITY_STROKE_PEAK_MUL - 1) * f
}

function fig8MulAtArcLength(ss: number): number {
  const n = FIG8_LOOP.length
  const L = INFINITY_PATH_LEN
  const u = ((ss % L) + L) % L
  let i = 0
  while (i < n && u >= FIG8_EDGE_CUM[i + 1]) i++
  const j = (i + 1) % n
  const segLen = FIG8_EDGE_CUM[i + 1] - FIG8_EDGE_CUM[i]
  const tt = segLen > 1e-12 ? (u - FIG8_EDGE_CUM[i]) / segLen : 0
  const t0 = FIG8_T0 + (i / FIG8_STEPS) * Math.PI * 2
  const t1 = FIG8_T0 + (j / FIG8_STEPS) * Math.PI * 2
  return infinityStrokeWidthMul(t0) * (1 - tt) + infinityStrokeWidthMul(t1) * tt
}

function fig8PointAtArcLength(ss: number): Fig8Pt {
  const n = FIG8_LOOP.length
  const L = INFINITY_PATH_LEN
  const u = ((ss % L) + L) % L
  let i = 0
  while (i < n && u >= FIG8_EDGE_CUM[i + 1]) i++
  const j = (i + 1) % n
  const p0 = FIG8_LOOP[i]
  const p1 = FIG8_LOOP[j]
  const segLen = FIG8_EDGE_CUM[i + 1] - FIG8_EDGE_CUM[i]
  const tt = segLen > 1e-12 ? (u - FIG8_EDGE_CUM[i]) / segLen : 0
  return {
    x: p0.x + (p1.x - p0.x) * tt,
    y: p0.y + (p1.y - p0.y) * tt,
  }
}

/** 彗星核心：尾→頭逐漸不透明之白（尾部仍可見淡淡彗尾）。 */
function cometWhiteRgbaAtAlpha(a: number): string {
  const t = Math.max(0, Math.min(1, a))
  const o = svgRound(0.07 + 0.93 * Math.pow(t, 0.46))
  return `rgba(255,255,255,${o.toFixed(6)})`
}

/** 外層光暈用：偏暖、較淡，經強 blur 後成彗星光翼。 */
function cometGlowRgbaAtAlpha(a: number): string {
  const t = Math.max(0, Math.min(1, a))
  const o = svgRound(0.04 + 0.38 * Math.pow(t, 0.58))
  return `rgba(255,236,218,${o.toFixed(6)})`
}

/** 彗星頭比主路徑全寬多出之 userSpace；長度佔周長比例 {@link COMET_LEN_FR}。 */
const COMET_EXTRA_WIDTH = 0.5
/** 彗星總筆寬倍率（相對「主芯該點 + {@link COMET_EXTRA_WIDTH}」）。 */
const COMET_WIDTH_SCALE = 2
const COMET_LEN_FR = 0.115
/** 分段數愈高愈滑；每段獨立筆寬 → 真實頭粗尾細（非單一 stroke）。 */
const COMET_SEGMENT_COUNT = 56
/** 尾→頭變寬：愈大則尾部維持更細、靠近頭才快速變粗。 */
const COMET_TAPER_POW = 1.48
/** 外層光暈筆寬為核心段的倍率（blur 後呈柔光）。 */
const COMET_GLOW_WIDTH_MUL = 1.75
/** 清單切階段時彗星柔光 pulse（與 {@link FlowingCycleStore.phaseTick} 同步）。峰值／膨脹加大以便看清。 */
const COMET_PHASE_FLASH_DURATION_S = 0.78
/** keyframes 峰值（見 InfinityBeamComet 內 animate）。 */
const COMET_PHASE_FLASH_H = 1.82
/** (pulse−1) 乘上再套筆寬／半徑：光翼／白芯閃動更誇張。 */
const COMET_PHASE_FLASH_GLOW_SWELL = 1.38
const COMET_PHASE_FLASH_CORE_SWELL = 1.08

/** 與 `INFINITY_D` 幾何一致的一段段折線 + 該段平均筆寬倍率（供漸層主芯／白芯）。 */
const INFINITY_MAIN_SEGMENTS = FIG8_LOOP.map((p, i) => {
  const n = FIG8_LOOP.length
  const j = (i + 1) % n
  const q = FIG8_LOOP[j]
  const t0 = FIG8_T0 + (i / FIG8_STEPS) * Math.PI * 2
  const t1 = FIG8_T0 + ((i + 1) / FIG8_STEPS) * Math.PI * 2
  const mul = svgRound((infinityStrokeWidthMul(t0) + infinityStrokeWidthMul(t1)) / 2)
  return {
    d: `M ${p.x.toFixed(3)},${p.y.toFixed(3)} L ${q.x.toFixed(3)},${q.y.toFixed(3)}`,
    mul,
  }
})

/** 主路徑外層：法線外偏、柔和漸層（深橙→橙→黃）+ {@link MAIN_OUTER_HALO_ALPHA}；單一連續 path（粗細取主芯細↔粗的中點 × {@link MAIN_OUTER_HALO_STROKE_MUL}）。 */
const MAIN_OUTER_HALO_OFFSET_MAG = 5.8
const MAIN_OUTER_HALO_STROKE_MUL = 3
const MAIN_OUTER_HALO_ALPHA = 0.2
/** 主芯筆寬倍率中值（1×…{@link INFINITY_STROKE_PEAK_MUL}×），單 path 無法逐段變寬時用此對齊視覺份量。 */
const MAIN_OUTER_HALO_WIDTH_MUL_MID = (1 + INFINITY_STROKE_PEAK_MUL) / 2

const INFINITY_OUTER_HALO_D = offsetClosedLoopD(FIG8_LOOP, MAIN_OUTER_HALO_OFFSET_MAG)

/**
 * Dot visits in this order along path progress 0→1 (equal arc segments = length).
 * Label positions are derived from the path in layout (tight to stroke + slight normal offset).
 */
const KEYWORD_ORDER: readonly { id: string; label: string }[] = [
  { id: "discovery", label: "Discovery" },
  { id: "research", label: "Research" },
  { id: "analysis", label: "Analysis" },
  { id: "design", label: "Design" },
  { id: "handoff", label: "Handoff" },
  { id: "test", label: "Test" },
  { id: "refine", label: "Refine" },
] as const

/** One lap: 慢 → 快 → 慢（easeInOut） */
const DOT_DURATION_S = 24

/** Lower = stronger perspective vanishing (more theatrical read). */
const PERSPECTIVE_PX = 540
/** Bias VP: nearer lobe reads larger / “in front”. */
const PERSPECTIVE_ORIGIN = "50% 26%"

/** Base 3D tilt for the ∞ stage (parallax adds on top). */
const STAGE_ROTATE_X = 33
const STAGE_ROTATE_Y = -25
const STAGE_ROTATE_Z = -3.6
/** Parallax：滑鼠 −1…1 對旋轉的增益（度）；愈小愈穩。過大會像整個舞台跟著游標甩。 */
const PARALLAX_RX = 2
const PARALLAX_RY = 2.5
const PARALLAX_RZ = 1
/** Push stage deeper in Z for clearer foreshortening vs copy. */
const DEPTH_TRANSFORM = "translateZ(-198px) scale(1.16)"

type FlowingCycleStore = {
  uid: string
  trackRef: React.RefObject<SVGPathElement | null>
  progress: MotionValue<number>
  /** +1 each time loop progress enters the next phase segment (sync with phase menu). */
  phaseTick: number
  /** Main ∞ SVG — debug / optional overlays */
  mainInfinitySvgRef: React.RefObject<SVGSVGElement | null>
  /** Currently highlighted phase row (assign ref on active label). */
  activePhaseRowRef: React.RefObject<HTMLSpanElement | null>
}

const FlowingCycleCtx = createContext<FlowingCycleStore | null>(null)

export function useFlowingCycleOptional() {
  return useContext(FlowingCycleCtx)
}

function useFlowingCycle() {
  const v = useContext(FlowingCycleCtx)
  if (!v) throw new Error("use FlowingCycleCtx inside HeroFlowingCycleProvider")
  return v
}

/** Wraps `sticky` hero content so backdrop + inline phase copy share loop `progress`. */
export function HeroFlowingCycleProvider({ children }: { children: React.ReactNode }) {
  const uid = useId().replace(/:/g, "")
  const trackRef = useRef<SVGPathElement | null>(null)
  const mainInfinitySvgRef = useRef<SVGSVGElement | null>(null)
  const activePhaseRowRef = useRef<HTMLSpanElement | null>(null)
  const progress = useMotionValue(0)
  const nSeg = KEYWORD_ORDER.length
  const phaseSegRef = useRef(
    Math.min(nSeg - 1, Math.floor(((progress.get() % 1) + 1) % 1 * nSeg)),
  )
  const [phaseTick, setPhaseTick] = useState(0)

  useEffect(() => {
    const ctrl = animate(progress, [0, 1], {
      duration: DOT_DURATION_S,
      repeat: Infinity,
      ease: [0.45, 0.05, 0.55, 0.95],
    })
    return () => ctrl.stop()
  }, [progress])

  useMotionValueEvent(progress, "change", (p) => {
    const u = ((p % 1) + 1) % 1
    const seg = Math.min(nSeg - 1, Math.floor(u * nSeg))
    if (seg !== phaseSegRef.current) {
      phaseSegRef.current = seg
      setPhaseTick((k) => k + 1)
    }
  })

  const value = useMemo(
    () => ({
      uid,
      trackRef,
      progress,
      phaseTick,
      mainInfinitySvgRef,
      activePhaseRowRef,
    }),
    [uid, phaseTick],
  )

  return <FlowingCycleCtx.Provider value={value}>{children}</FlowingCycleCtx.Provider>
}

type NeonSvgProps = {
  d: string
  /** Hidden path for sampling — only on main instance */
  trackRef?: React.RefObject<SVGPathElement | null>
  /** Reflection pass: dimmer, no comet */
  variant: "main" | "reflection"
  progress?: MotionValue<number>
}

/**
 * 彗星：分段線寬尾細頭粗；**白色**核心 + **加寬柔光層** + **圓形彗頭**；
 * {@link cometWhiteRgbaAtAlpha} / {@link cometGlowRgbaAtAlpha}。
 */
function InfinityBeamComet({
  progress,
  swCore,
  bloomFilterId,
  outerGlowFilterId,
}: {
  progress: MotionValue<number>
  swCore: number
  bloomFilterId: string
  outerGlowFilterId: string
}) {
  const { phaseTick } = useFlowingCycle()
  /** Pulse 1→peak→1；驅動筆寬／頭半徑，強迫 React 沿動畫重繪（比 SVG 父層 CSS filter 可靠）。 */
  const flashPulse = useMotionValue(1)
  const [, bumpFlashFrame] = useReducer((n: number) => n + 1, 0)
  useMotionValueEvent(flashPulse, "change", bumpFlashFrame)
  const prevPhaseTickRef = useRef<number | null>(null)

  useEffect(() => {
    if (prevPhaseTickRef.current === null) {
      prevPhaseTickRef.current = phaseTick
      return
    }
    if (prevPhaseTickRef.current === phaseTick) return
    prevPhaseTickRef.current = phaseTick
    const ctrl = animate(flashPulse, [1, 1.14, COMET_PHASE_FLASH_H, 1.1, 1], {
      duration: COMET_PHASE_FLASH_DURATION_S,
      times: [0, 0.14, 0.34, 0.66, 1],
      ease: [0.42, 0, 0.22, 1],
    })
    return () => ctrl.stop()
  }, [phaseTick, flashPulse])

  const L = INFINITY_PATH_LEN
  const [u, setU] = useState(0)

  useMotionValueEvent(progress, "change", (p) => {
    setU(((p % 1) + 1) % 1)
  })
  useEffect(() => {
    setU(((progress.get() % 1) + 1) % 1)
  }, [progress])

  const cometGeom = useMemo(() => {
    const sHeadRaw = u * L
    const sHead = ((sHeadRaw % L) + L) % L
    const mulHead = fig8MulAtArcLength(sHead)
    const wHead = Math.max(
      1.35 * COMET_WIDTH_SCALE,
      (swCore * mulHead + COMET_EXTRA_WIDTH) * COMET_WIDTH_SCALE,
    )
    const wTail = Math.max(0.26, wHead * 0.02)
    const dashLen = L * COMET_LEN_FR
    const N = COMET_SEGMENT_COUNT
    const out: {
      key: number
      d: string
      strokeWidth: number
      alphaMid: number
    }[] = []
    for (let k = 0; k < N - 1; k++) {
      const a0 = k / (N - 1)
      const a1 = (k + 1) / (N - 1)
      const s0 = sHeadRaw - dashLen + a0 * dashLen
      const s1 = sHeadRaw - dashLen + a1 * dashLen
      const p0 = fig8PointAtArcLength(s0)
      const p1 = fig8PointAtArcLength(s1)
      const alphaMid = (a0 + a1) / 2
      const flare = Math.pow(alphaMid, COMET_TAPER_POW)
      const strokeWidth = wTail + (wHead - wTail) * flare
      out.push({
        key: k,
        d: `M ${svgRound(p0.x).toFixed(3)},${svgRound(p0.y).toFixed(3)} L ${svgRound(p1.x).toFixed(3)},${svgRound(p1.y).toFixed(3)}`,
        strokeWidth: svgRound(strokeWidth),
        alphaMid,
      })
    }
    const hp = fig8PointAtArcLength(sHeadRaw)
    return {
      strokes: out,
      headPt: { x: svgRound(hp.x), y: svgRound(hp.y) },
      wHead: svgRound(wHead),
    }
  }, [u, swCore, L])

  const pulse = flashPulse.get()
  const ex = Math.max(0, pulse - 1)
  const pulseGlow = 1 + ex * COMET_PHASE_FLASH_GLOW_SWELL
  const pulseCore = 1 + ex * COMET_PHASE_FLASH_CORE_SWELL

  return (
    <g className="pointer-events-none">
      <g filter={`url(#${outerGlowFilterId})`}>
        {cometGeom.strokes.map((s) => (
          <path
            key={`glow-${s.key}`}
            d={s.d}
            fill="none"
            stroke={cometGlowRgbaAtAlpha(s.alphaMid)}
            strokeWidth={svgRound(s.strokeWidth * COMET_GLOW_WIDTH_MUL * pulseGlow)}
            strokeLinecap="butt"
            strokeLinejoin="round"
          />
        ))}
        <circle
          cx={svgRound(cometGeom.headPt.x)}
          cy={svgRound(cometGeom.headPt.y)}
          r={svgRound(Math.max(cometGeom.wHead * 0.95 * pulseGlow, 3))}
          fill={`rgba(255,228,198,${svgRound(Math.min(1, 0.2 + 0.42 * ex)).toFixed(6)})`}
        />
      </g>
      <g filter={`url(#${bloomFilterId})`}>
        {cometGeom.strokes.map((s) => (
          <path
            key={`core-${s.key}`}
            d={s.d}
            fill="none"
            stroke={cometWhiteRgbaAtAlpha(s.alphaMid)}
            strokeWidth={svgRound(s.strokeWidth * pulseCore)}
            strokeLinecap="butt"
            strokeLinejoin="round"
          />
        ))}
        <circle
          cx={svgRound(cometGeom.headPt.x)}
          cy={svgRound(cometGeom.headPt.y)}
          r={svgRound(Math.max(cometGeom.wHead * 0.52 * pulseCore, 2))}
          fill={`rgba(255,255,255,${svgRound(Math.min(1, 0.92 + 0.2 * ex)).toFixed(6)})`}
        />
      </g>
    </g>
  )
}

function NeonInfinitySvg({ d, trackRef, variant, progress }: NeonSvgProps) {
  const uid = useId().replace(/:/g, "")
  const gid = `inf-${uid}`
  const reflection = variant === "reflection"
  const cycleStore = useFlowingCycleOptional()
  const mainSvgRef =
    !reflection && cycleStore ? cycleStore.mainInfinitySvgRef : undefined
  /** 主路徑（再略加粗）；白芯改幼，減少「雙線」感。 */
  const swCore = reflection ? 3.05 : 4.05
  const swFilament = reflection ? 0.72 : 0.88
  const opacityMul = reflection ? 0.48 : 1

  const gx1 = svgRound(VB_W * 0.035)
  const gy1 = svgRound(VB_H * 0.58)
  const gx2 = svgRound(VB_W * 0.965)
  const gy2 = svgRound(VB_H * 0.36)

  return (
    <div className="absolute inset-0 h-full w-full overflow-visible bg-transparent">
      <div
        className="absolute inset-0 overflow-visible bg-transparent [transform-origin:center]"
        style={{
          transform: `scale(${INFINITY_LAYOUT_SCALE}) translateX(${INFINITY_STAGE_OFFSET_X})`,
        }}
      >
        <svg
          ref={mainSvgRef}
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible bg-transparent"
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* 主路徑：橙紅15% 橙25% 橙黃15% 黃15% 淺黃20% 白10%（沿 x1→x2） */}
            <linearGradient
              id={`${gid}-stroke`}
              gradientUnits="userSpaceOnUse"
              x1={gx1}
              y1={gy1}
              x2={gx2}
              y2={gy2}
            >
              <stop offset="0" stopColor="#e62818" />
              <stop offset="0.075" stopColor="#ff3a22" />
              <stop offset="0.15" stopColor="#ff4e28" />
              <stop offset="0.275" stopColor="#ff7a1a" />
              <stop offset="0.4" stopColor="#ff9424" />
              <stop offset="0.475" stopColor="#ffb028" />
              <stop offset="0.55" stopColor="#ffc933" />
              <stop offset="0.625" stopColor="#ffe040" />
              <stop offset="0.7" stopColor="#ffec70" />
              <stop offset="0.8" stopColor="#fff6b8" />
              <stop offset="0.9" stopColor="#fffce8" />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>
            {/* 外層光暈：深橙 → 橙 → 黃（與主芯同款軸向；整體透明度由 path strokeOpacity） */}
            <linearGradient
              id={`${gid}-outer-halo`}
              gradientUnits="userSpaceOnUse"
              x1={gx1}
              y1={gy1}
              x2={gx2}
              y2={gy2}
            >
              <stop offset="0" stopColor="#b92208" />
              <stop offset="0.48" stopColor="#ff7820" />
              <stop offset="1" stopColor="#ffe873" />
            </linearGradient>
            <filter
              id={`${gid}-comet-glow-outer`}
              x="-100%"
              y="-100%"
              width="300%"
              height="300%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation="9.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter
              id={`${gid}-comet-bloom`}
              x="-45%"
              y="-45%"
              width="190%"
              height="190%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* 幼 offset 線：不等距 / 不規則筆寬與透明度 */}
          <g style={{ opacity: opacityMul }}>
            {FULL_TRACE_LAYERS.map((layer, i) => (
              <path
                key={`tr-${i}`}
                d={layer.d}
                fill="none"
                stroke={layer.white ? "rgba(255,255,252,0.94)" : `url(#${gid}-stroke)`}
                strokeOpacity={svgRound(layer.strokeOpacity)}
                strokeWidth={svgRound(layer.strokeWidth)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* 主路徑外層：單一平滑閉合線 + 深橙→橙→黃漸層（整體約 20% opacity） */}
          <g style={{ opacity: opacityMul }}>
            <path
              d={INFINITY_OUTER_HALO_D}
              fill="none"
              stroke={`url(#${gid}-outer-halo)`}
              strokeOpacity={MAIN_OUTER_HALO_ALPHA}
              strokeWidth={svgRound(
                swCore * MAIN_OUTER_HALO_WIDTH_MUL_MID * MAIN_OUTER_HALO_STROKE_MUL,
              )}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* 內芯：沿 8 字參數由細→粗→細（交叉處維持原筆寬，瓣頂約 1.5×） */}
          <g style={{ opacity: opacityMul }}>
            {INFINITY_MAIN_SEGMENTS.map((seg, i) => (
              <path
                key={`core-${i}`}
                d={seg.d}
                fill="none"
                stroke={`url(#${gid}-stroke)`}
                strokeWidth={svgRound(swCore * seg.mul)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {INFINITY_MAIN_SEGMENTS.map((seg, i) => (
              <path
                key={`fil-${i}`}
                d={seg.d}
                fill="none"
                stroke="rgba(255,255,252,0.94)"
                strokeWidth={svgRound(swFilament * seg.mul)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {trackRef ? (
            <path
              ref={trackRef}
              d={d}
              fill="none"
              stroke="transparent"
              strokeWidth={0}
              className="pointer-events-none"
            />
          ) : null}
          {trackRef && progress && !reflection ? (
            <InfinityBeamComet
              progress={progress}
              swCore={swCore}
              bloomFilterId={`${gid}-comet-bloom`}
              outerGlowFilterId={`${gid}-comet-glow-outer`}
            />
          ) : null}
        </svg>
      </div>
    </div>
  )
}

function useInfinityParallax(containerRef: RefObject<HTMLElement | null>) {
  const nx = useMotionValue(0)
  const ny = useMotionValue(0)
  const snx = useSpring(nx, { stiffness: 190, damping: 34, mass: 0.48 })
  const sny = useSpring(ny, { stiffness: 190, damping: 34, mass: 0.48 })

  useEffect(() => {
    const root = containerRef.current
    if (!root) return
    const onMove = (e: MouseEvent) => {
      const r = root.getBoundingClientRect()
      const inside =
        e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
      if (!inside) {
        nx.set(0)
        ny.set(0)
        return
      }
      nx.set(((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2)
      ny.set(((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2)
    }
    window.addEventListener("mousemove", onMove, { passive: true })
    return () => window.removeEventListener("mousemove", onMove)
  }, [containerRef, nx, ny])

  const rotateX = useTransform(sny, (y) => STAGE_ROTATE_X + y * PARALLAX_RX)
  const rotateY = useTransform(snx, (x) => STAGE_ROTATE_Y + x * -PARALLAX_RY)
  const rotateZ = useTransform([snx, sny], ([x, y]) => {
    const px = typeof x === "number" ? x : 0
    const py = typeof y === "number" ? y : 0
    return STAGE_ROTATE_Z + px * PARALLAX_RZ * 0.5 + py * -PARALLAX_RZ * 0.35
  })

  return { rotateX, rotateY, rotateZ }
}

function MainInfinityStage({
  children,
  rotateX,
  rotateY,
  rotateZ,
}: {
  children: React.ReactNode
  rotateX: MotionValue<number>
  rotateY: MotionValue<number>
  rotateZ: MotionValue<number>
}) {
  return (
    <div
      className="relative z-[3] flex min-h-0 flex-[1.12] items-center justify-center overflow-visible"
      style={{
        perspective: `${PERSPECTIVE_PX}px`,
        perspectiveOrigin: PERSPECTIVE_ORIGIN,
      }}
    >
      <motion.div
        className="relative h-full w-[128%] max-w-none origin-center will-change-transform [transform-style:preserve-3d] max-md:w-full"
        style={{
          transformStyle: "preserve-3d",
          rotateX,
          rotateY,
          rotateZ,
        }}
      >
        <div
          className="relative h-full w-full [transform-style:preserve-3d]"
          style={{ transform: DEPTH_TRANSFORM }}
        >
          <motion.div
            className="relative h-full w-full [transform-style:preserve-3d]"
            animate={{ rotateZ: [-0.78, 0.62, -0.78] }}
            transition={{
              duration: 13.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {children}
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}

/** ∞ backdrop (+ grain / reflection). Render inside `HeroFlowingCycleProvider`. */
export function HeroFlowingCycleBackdrop({
  containerRef,
}: {
  containerRef: RefObject<HTMLElement | null>
}) {
  const { trackRef, progress } = useFlowingCycle()
  const { rotateX, rotateY, rotateZ } = useInfinityParallax(containerRef)

  const grainStyle = useMemo(
    () =>
      ({
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`,
        opacity: 0.045,
      }) as const,
    [],
  )

  const vignetteMask = {
    maskImage:
      "radial-gradient(ellipse 102% 96% at 50% 44%, black 22%, rgba(0,0,0,0.9) 48%, rgba(0,0,0,0.32) 72%, rgba(0,0,0,0.08) 92%, transparent 100%)",
    WebkitMaskImage:
      "radial-gradient(ellipse 102% 96% at 50% 44%, black 22%, rgba(0,0,0,0.9) 48%, rgba(0,0,0,0.32) 72%, rgba(0,0,0,0.08) 92%, transparent 100%)",
  } as const

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[5] w-full select-none"
      aria-hidden
    >
      {/* Mask only grain/dust — WebGL canvas under the same mask shows a rectangular “frame”. */}
      <div className="absolute inset-0 overflow-visible" style={vignetteMask}>
        <motion.div
          className="absolute inset-0 mix-blend-overlay"
          style={grainStyle}
          animate={{ opacity: [0.028, 0.055, 0.032, 0.05, 0.03] }}
          transition={{
            duration: 4.2,
            repeat: Infinity,
            ease: "easeInOut",
            times: [0, 0.25, 0.5, 0.78, 1],
          }}
        />
        <MicroDustSpecks />
      </div>

      <div className="absolute inset-0 flex min-h-0 w-full flex-col overflow-visible">
          <MainInfinityStage rotateX={rotateX} rotateY={rotateY} rotateZ={rotateZ}>
            <NeonInfinitySvg
              d={INFINITY_D}
              trackRef={trackRef}
              variant="main"
              progress={progress}
            />
          </MainInfinityStage>

          {/* Floor reflection — z below main ∞ so glow overflow isn’t painted over; no solid bg on this row */}
          <div className="relative z-0 -mt-px flex min-h-0 flex-[0.52] shrink-0 overflow-hidden">
            <div
              className="absolute inset-0"
              style={{
                background: [
                  "linear-gradient(to bottom",
                  "rgba(0,0,0,0) 0%",
                  "rgba(0,0,0,0) 6%",
                  "rgba(10,6,5,0.06) 18%",
                  "rgba(14,8,6,0.14) 32%",
                  "rgba(10,5,4,0.22) 48%",
                  "rgba(6,3,2,0.38) 64%",
                  "rgba(2,1,1,0.62) 80%",
                  "rgba(0,0,0,0.88) 92%",
                  "#000 100%)",
                ].join(", "),
              }}
            />
            <div
              className="pointer-events-none absolute inset-x-[-8%] bottom-0 top-[18%] opacity-[0.42]"
              style={{
                background:
                  "radial-gradient(ellipse 92% 48% at 50% 0%, rgba(255,110,55,0.11) 0%, rgba(255,85,40,0.05) 38%, rgba(255,70,30,0.02) 55%, transparent 72%)",
                filter: "blur(44px)",
              }}
            />
            <div
              className="pointer-events-none absolute inset-x-[0%] bottom-[2%] top-[35%] opacity-[0.32]"
              style={{
                background:
                  "radial-gradient(ellipse 100% 58% at 50% 8%, rgba(255,195,110,0.07) 0%, rgba(255,160,70,0.03) 40%, transparent 68%)",
                filter: "blur(52px)",
              }}
            />
            <div
              className="relative h-full w-full min-h-[120px]"
              style={{
                /* White + alpha = reliable mask visibility (black masks can vanish under luminance rules). */
                maskImage:
                  "linear-gradient(to bottom, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.14) 10%, rgba(255,255,255,0.32) 24%, rgba(255,255,255,0.55) 42%, rgba(255,255,255,0.74) 60%, rgba(255,255,255,0.84) 78%, rgba(255,255,255,0.38) 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.14) 10%, rgba(255,255,255,0.32) 24%, rgba(255,255,255,0.55) 42%, rgba(255,255,255,0.74) 60%, rgba(255,255,255,0.84) 78%, rgba(255,255,255,0.38) 100%)",
                filter: "blur(18px)",
                opacity: 0.52,
              }}
            >
              <div
                className="relative flex h-[190%] w-full origin-top items-center justify-center"
                style={{
                  transform: "scaleY(-1) translateY(-5%)",
                  perspective: `${PERSPECTIVE_PX}px`,
                  perspectiveOrigin: PERSPECTIVE_ORIGIN,
                }}
              >
                <motion.div
                  className="relative h-full w-[128%] max-w-none origin-center will-change-transform [transform-style:preserve-3d] max-md:h-full max-md:w-full"
                  style={{
                    transformStyle: "preserve-3d",
                    rotateX,
                    rotateY,
                    rotateZ,
                  }}
                >
                  <div
                    className="relative h-full w-full [transform-style:preserve-3d]"
                    style={{ transform: DEPTH_TRANSFORM }}
                  >
                    <motion.div
                      className="relative h-full w-full [transform-style:preserve-3d]"
                      animate={{ rotateZ: [-0.78, 0.62, -0.78] }}
                      transition={{
                        duration: 13.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    >
                      <NeonInfinitySvg d={INFINITY_D} variant="reflection" />
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
      </div>
    </div>
  )
}

const PHASE_N = KEYWORD_ORDER.length

function phaseActiveIndex(p: number): number {
  const u = ((p % 1) + 1) % 1
  return Math.min(PHASE_N - 1, Math.floor(u * PHASE_N))
}

/** Vertical phase “menu” — right-aligned; inactive gray, active row scales + glows with loop `progress`. */
export function HeroFlowingCyclePhaseWords() {
  const { progress, activePhaseRowRef } = useFlowingCycle()
  const [active, setActive] = useState(() => phaseActiveIndex(progress.get()))

  const sync = useCallback((p: number) => {
    setActive(phaseActiveIndex(p))
  }, [])

  useMotionValueEvent(progress, "change", sync)
  useEffect(() => {
    sync(progress.get())
  }, [progress, sync])

  const activeLabel = KEYWORD_ORDER[active]?.label ?? ""

  return (
    <nav
      className="origin-top-right scale-[1.3]"
      role="list"
      aria-label="Product cycle phases"
    >
      <span className="sr-only" aria-live="polite">
        {activeLabel}
      </span>
      <div className="flex flex-col items-end gap-0.5 sm:gap-1">
        {KEYWORD_ORDER.map((kw, i) => {
          const isOn = i === active
          return (
            <motion.span
              key={kw.id}
              ref={isOn ? activePhaseRowRef : undefined}
              role="listitem"
              className={
                isOn
                  ? "origin-right text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffe8d4] will-change-transform sm:text-[11px]"
                  : "origin-right text-[9px] font-light uppercase tracking-[0.14em] text-white/28 will-change-transform sm:text-[10px]"
              }
              animate={{
                scale: isOn ? 1.15 : 1,
                opacity: isOn ? 1 : 0.78,
              }}
              transition={{
                type: "spring",
                stiffness: isOn ? 520 : 340,
                damping: isOn ? 20 : 32,
                mass: 0.32,
              }}
              style={
                isOn
                  ? {
                      textShadow:
                        "0 0 18px rgba(255,150,80,0.65), 0 0 32px rgba(255,100,40,0.35), 0 1px 2px rgba(0,0,0,0.9)",
                    }
                  : { textShadow: "0 1px 1px rgba(0,0,0,0.35)" }
              }
            >
              {kw.label}
            </motion.span>
          )
        })}
      </div>
    </nav>
  )
}

function MicroDustSpecks() {
  const specks = useMemo(() => {
    const out: { x: number; y: number; s: number; d: number }[] = []
    for (let i = 0; i < 28; i++) {
      const x = ((i * 37.217) % 100) as number
      const y = ((i * 53.891 + 11) % 100) as number
      const s = 0.55 + ((i * 13) % 10) / 9
      const d = 2.4 + ((i * 7) % 10) / 2.2
      out.push({ x, y, s, d })
    }
    return out
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden opacity-[0.35]">
      {specks.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-[#ffd9a8]"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.s,
            height: p.s,
          }}
          animate={{ opacity: [0.08, 0.38, 0.1, 0.32, 0.06] }}
          transition={{
            duration: p.d,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.12,
          }}
        />
      ))}
    </div>
  )
}
