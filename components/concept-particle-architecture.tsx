"use client"

import React, { useEffect, useRef } from "react"

export type ConceptParticleArchitectureProps = {
  isHovered: boolean
  className?: string
}

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  cubeCorner: number | null
  /** 0–1：固定色帶種子（深橙→橙→黃→淺黃） */
  warmth: number
  /** 繪製半徑倍率 [1, 2]，初始化隨機；最大為調整前視覺大小的 2 倍 */
  sizeMul: number
  /** 光色高光粒子（2 粒） */
  spark?: boolean
}

const N_CUBE = 8
const N_AMBIENT = 10
const N_SPARK = 2
const N_PARTICLES = N_CUBE + N_AMBIENT + N_SPARK

const CUBEVerts3D: [number, number, number][] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
]

/** 深橙 → 橙 → 黃 → 淺黃 */
const PALETTE_RGB: [number, number, number][] = [
  [175, 62, 14],
  [255, 118, 28],
  [255, 198, 48],
  [255, 244, 185],
]

function sampleWarmthRgb(warmth: number): [number, number, number] {
  let w = warmth
  if (!Number.isFinite(w)) w = 0
  let t = w % 1
  /* JS: negative % 1 stays negative → floor → i=-1 → PALETTE_RGB[i] undefined */
  if (t < 0) t += 1
  if (t >= 1) t = 0
  const x = t * 3
  const i = Math.min(PALETTE_RGB.length - 2, Math.max(0, Math.floor(x)))
  const f = Math.min(1, Math.max(0, x - i))
  const a = PALETTE_RGB[i]!
  const b = PALETTE_RGB[i + 1]!
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ]
}

const CUBEEdges: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
]

function rotateY(x: number, y: number, z: number, a: number): [number, number, number] {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [x * c + z * s, y, -x * s + z * c]
}

function rotateX(x: number, y: number, z: number, a: number): [number, number, number] {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [x, y * c - z * s, y * s + z * c]
}

/** 單位空間透視：頂點先為 ±1 尺度，f 與 z 同量級 */
function projectUnit(x: number, y: number, z: number, f: number): [number, number] {
  const denom = f + z
  const safe = Math.max(denom, 0.45)
  const sc = f / safe
  return [x * sc, y * sc]
}

function drawFaintIdeaLink(
  c: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  alpha: number,
) {
  const g = c.createLinearGradient(x1, y1, x2, y2)
  g.addColorStop(0, `rgba(165, 52, 12, ${alpha * 0.42})`)
  g.addColorStop(0.38, `rgba(255, 140, 40, ${alpha * 0.48})`)
  g.addColorStop(0.72, `rgba(255, 210, 70, ${alpha * 0.4})`)
  g.addColorStop(1, `rgba(255, 246, 195, ${alpha * 0.32})`)
  c.save()
  c.strokeStyle = g
  c.lineWidth = 0.5
  c.lineCap = "round"
  c.shadowColor = `rgba(255, 170, 80, ${alpha * 0.38})`
  c.shadowBlur = 6
  c.beginPath()
  c.moveTo(x1, y1)
  c.lineTo(x2, y2)
  c.stroke()
  c.restore()
}

function drawArchitectureEdge(
  c: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  alpha: number,
) {
  const g = c.createLinearGradient(x1, y1, x2, y2)
  g.addColorStop(0, `rgba(190, 72, 18, ${alpha * 0.42})`)
  g.addColorStop(0.42, `rgba(255, 145, 52, ${alpha * 0.78})`)
  g.addColorStop(0.78, `rgba(255, 215, 102, ${alpha * 0.62})`)
  g.addColorStop(1, `rgba(255, 238, 175, ${alpha * 0.45})`)

  c.save()
  c.beginPath()
  c.moveTo(x1, y1)
  c.lineTo(x2, y2)
  c.strokeStyle = `rgba(255, 95, 25, ${alpha * 0.28})`
  c.lineWidth = 1.35
  c.lineCap = "round"
  c.shadowColor = `rgba(255, 140, 65, ${alpha * 0.5})`
  c.shadowBlur = 8
  c.stroke()

  c.strokeStyle = g
  c.lineWidth = 0.85
  c.shadowBlur = 5
  c.stroke()

  c.strokeStyle = `rgba(255, 242, 215, ${alpha * 0.92})`
  c.lineWidth = 0.35
  c.shadowBlur = 3
  c.stroke()
  c.restore()
}

/**
 * Canvas：螢火蟲粒子 + 極淡連線 → Hover 聚合為 3D 線框立方體旋轉。
 */
export function ConceptParticleArchitecture({ isHovered, className }: ConceptParticleArchitectureProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[] | null>(null)
  const hoverBlendRef = useRef(0)
  const angleRef = useRef({ x: 0.35, y: 0.62 })
  const rafRef = useRef(0)
  const lastTRef = useRef(0)
  const isHoveredRef = useRef(isHovered)
  isHoveredRef.current = isHovered
  /** hover／過場時若 getBoundingClientRect 短暫為 0，沿用上一次有效尺寸避免畫布被清空 */
  const layoutWHRef = useRef({ w: 280, h: 240 })

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    function initParticles(cx: number, cy: number, R: number) {
      const list: Particle[] = []
      const vAmp = 8
      /** 線性均勻 [1, 2]，避免 sqrt(random) 偏小粒過多 */
      const randSizeMul = () => 1 + Math.random()
      for (let i = 0; i < N_CUBE; i++) {
        const a = Math.random() * Math.PI * 2
        const rr = Math.sqrt(Math.random()) * R * 0.96
        list.push({
          x: cx + Math.cos(a) * rr,
          y: cy + Math.sin(a) * rr,
          vx: (Math.random() - 0.5) * vAmp,
          vy: (Math.random() - 0.5) * vAmp,
          cubeCorner: i,
          warmth: (i / N_CUBE + Math.random() * 0.08) % 1,
          sizeMul: randSizeMul(),
        })
      }
      const vAmpA = 9
      for (let i = 0; i < N_AMBIENT; i++) {
        const a = Math.random() * Math.PI * 2
        const rr = Math.sqrt(Math.random()) * R * 0.99
        list.push({
          x: cx + Math.cos(a) * rr,
          y: cy + Math.sin(a) * rr,
          vx: (Math.random() - 0.5) * vAmpA,
          vy: (Math.random() - 0.5) * vAmpA,
          cubeCorner: null,
          warmth: Math.random(),
          sizeMul: randSizeMul(),
        })
      }
      const vSpark = 11
      for (let i = 0; i < N_SPARK; i++) {
        const a = Math.random() * Math.PI * 2
        const rr = Math.sqrt(Math.random()) * R * 0.88
        list.push({
          x: cx + Math.cos(a) * rr,
          y: cy + Math.sin(a) * rr,
          vx: (Math.random() - 0.5) * vSpark,
          vy: (Math.random() - 0.5) * vSpark,
          cubeCorner: null,
          warmth: 0.94 + Math.random() * 0.06,
          sizeMul: randSizeMul(),
          spark: true,
        })
      }
      return list
    }

    function resize() {
      const rw = canvas.clientWidth
      const rh = canvas.clientHeight
      if (!Number.isFinite(rw) || !Number.isFinite(rh) || rw < 16 || rh < 16) {
        return
      }
      const w = Math.floor(rw)
      const h = Math.floor(rh)
      layoutWHRef.current = { w, h }
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (!particlesRef.current) {
        particlesRef.current = initParticles(w / 2, h / 2, Math.min(w, h) * 0.53)
      }
    }

    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    resize()

    let prevHovered = isHoveredRef.current

    /**
     * 線框立方體：在 ±1 單位立方體上旋轉，再透視投影後乘 pixelScale。
     * （先前把像素級半邊長代入 f≈2.45 的透視，會令畫面縮成近一點或錯亂。）
     */
    function cubeScreenPositions(
      cx: number,
      cy: number,
      pixelScale: number,
      rotX: number,
      rotY: number,
    ): [number, number][] {
      const f = 3.15
      const out: [number, number][] = []
      for (const [ox, oy, oz] of CUBEVerts3D) {
        let x = ox
        let y = oy
        let z = oz
        ;[x, y, z] = rotateY(x, y, z, rotY)
        ;[x, y, z] = rotateX(x, y, z, rotX)
        const [px, py] = projectUnit(x, y, z, f)
        out.push([cx + px * pixelScale, cy + py * pixelScale])
      }
      return out
    }

    function tick(now: number) {
      try {
      const dt = Math.min(0.033, lastTRef.current ? (now - lastTRef.current) / 1000 : 0.016)
      lastTRef.current = now

      const hoveredNow = isHoveredRef.current

      /* 每次 pointer 進入 hover：從粒子態完整重播聚合動畫（避免沿用卡在半途的 blend） */
      if (!prevHovered && hoveredNow) {
        hoverBlendRef.current = 0
      }

      const targetBlend = hoveredNow ? 1 : 0
      const speedIn = 6.8
      /** 離開 hover 要快一點收斂，否則 blendEase 長時間偏高 → 環境粒子被拉進中心又被 dotA 裁掉 → 畫面像空白 */
      const speedOut = 4.2
      const k = hoveredNow ? speedIn : speedOut
      hoverBlendRef.current += (targetBlend - hoverBlendRef.current) * (1 - Math.exp(-k * dt))

      const b = hoverBlendRef.current

      let w = Math.max(1, Math.floor(canvas.clientWidth))
      let h = Math.max(1, Math.floor(canvas.clientHeight))
      if (!Number.isFinite(canvas.clientWidth) || !Number.isFinite(canvas.clientHeight) || w < 16 || h < 16) {
        const fallback = layoutWHRef.current
        w = fallback.w
        h = fallback.h
      } else {
        layoutWHRef.current = { w, h }
      }

      if (prevHovered && !hoveredNow && particlesRef.current) {
        const kick = 32
        for (const p of particlesRef.current) {
          p.vx += (Math.random() - 0.5) * kick
          p.vy += (Math.random() - 0.5) * kick
        }
      }

      /** 畫布內留白：線條 stroke／shadow 唔會貼 bitmap 邊被硬切 */
      const canvasPad = 22
      const win = Math.max(1, w - 2 * canvasPad)
      const hin = Math.max(1, h - 2 * canvasPad)
      const cx = canvasPad + win / 2
      const cy = canvasPad + hin / 2
      const R = Math.min(win, hin) * 0.56

      const blendEase = b * b * (3 - 2 * b)
      /** 比 blendEase² 更快鬆開「拉向中心」，避免離開 hover 後仍長時間叠在 cx,cy */
      const ambientPull = blendEase * blendEase * blendEase

      /* 線框完整露出 canvas：自適應縮放 + hover 時略微下移（避免頂部被裁） */
      const pad = 30
      const maxExtentHalf = Math.min(win * 0.5 - pad, hin * 0.5 - pad)
      const cubeYOffset = blendEase * Math.min(14, hin * 0.052)
      const cubeCy = cy + cubeYOffset
      const projBBox = 1.22
      const extentPx = Math.max(12, maxExtentHalf - cubeYOffset) / projBBox
      let pixelScale = Math.min(Math.min(win, hin) * 0.28, extentPx)
      if (!Number.isFinite(pixelScale) || pixelScale < 6) {
        pixelScale = Math.max(6, Math.min(win, hin) * 0.18)
      }

      /** hover 誤閃斷時若 blend 卡住：維持旋轉直到立方體幾乎淡出 */
      const cubeVisualActive = hoveredNow || b > 0.06
      if (cubeVisualActive) {
        const spin = hoveredNow ? 1 : Math.min(1, b / 0.35)
        angleRef.current.y += dt * 0.88 * spin
        angleRef.current.x += dt * 0.42 * spin
      }

      const cubePts = cubeScreenPositions(cx, cubeCy, pixelScale, angleRef.current.x, angleRef.current.y)

      const particles = particlesRef.current
      if (!particles) {
        prevHovered = hoveredNow
        return
      }

      let drift = (1 - blendEase) * 22
      /* hover 聚合未完成前保持足夠漂移，避免「半聚合 + drift≈0」像凍在粒子態 */
      if (hoveredNow && blendEase < 0.92) {
        drift = Math.max(drift, 13)
      }

      for (const p of particles) {
        p.x += p.vx * dt * drift * (p.spark ? 1.14 : 1)
        p.y += p.vy * dt * drift * (p.spark ? 1.14 : 1)
        if (p.spark) {
          p.vx += (Math.random() - 0.5) * 6 * dt
          p.vy += (Math.random() - 0.5) * 6 * dt
        } else if (p.cubeCorner == null) {
          p.vx += (Math.random() - 0.5) * 4.6 * dt
          p.vy += (Math.random() - 0.5) * 4.6 * dt
        } else {
          p.vx += (Math.random() - 0.5) * 3 * dt
          p.vy += (Math.random() - 0.5) * 3 * dt
        }
        const damp = Math.pow(0.988, dt * 60)
        p.vx *= damp
        p.vy *= damp

        const dx = p.x - cx
        const dy = p.y - cy
        const d = Math.hypot(dx, dy)
        if (d > R - 2 && d > 0) {
          const nx = dx / d
          const ny = dy / d
          const overlap = d - (R - 2)
          p.x -= nx * overlap
          p.y -= ny * overlap
          const vn = p.vx * nx + p.vy * ny
          if (vn > 0) {
            p.vx -= 1.65 * vn * nx
            p.vy -= 1.65 * vn * ny
          }
        }
      }

      ctx.clearRect(0, 0, w, h)

      ctx.save()
      const byCorner = new Map<number, Particle>()
      for (const p of particles) {
        if (p.cubeCorner != null) byCorner.set(p.cubeCorner, p)
      }

      // 碎片連線（極淡）
      if (blendEase < 0.9) {
        const thresh = R * 0.46
        const linkFade = Math.max(0, 1 - blendEase * 1.2)
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const pi = particles[i]
            const pj = particles[j]
            const d = Math.hypot(pi.x - pj.x, pi.y - pj.y)
            if (d < thresh && d > 0.5) {
              const falloff = (1 - d / thresh) ** 2
              const a = falloff * 0.045 * linkFade
              if (a > 0.003) drawFaintIdeaLink(ctx, pi.x, pi.y, pj.x, pj.y, a)
            }
          }
        }
      }

      for (const p of particles) {
        let sx = p.x
        let sy = p.y
        let dotA = 1
        if (p.cubeCorner != null) {
          const t = cubePts[p.cubeCorner]
          if (
            t &&
            Number.isFinite(t[0]) &&
            Number.isFinite(t[1]) &&
            Number.isFinite(p.x) &&
            Number.isFinite(p.y)
          ) {
            sx = p.x * (1 - blendEase) + t[0] * blendEase
            sy = p.y * (1 - blendEase) + t[1] * blendEase
          }
        } else {
          sx = p.x * (1 - ambientPull) + cx * ambientPull
          sy = p.y * (1 - ambientPull) + cy * ambientPull
          if (p.spark) {
            dotA = Math.max(0.14, 1 - blendEase * 0.95)
          } else {
            dotA = Math.max(0.18, 1 - blendEase * 0.88)
          }
          /* 成形後這些點全叠在中心，看起來像立方裡多一粒——中后期完全隱掉 */
          const ambientHide =
            blendEase <= 0.45 ? 1 : Math.max(0, 1 - (blendEase - 0.45) / 0.34)
          dotA *= ambientHide
        }

        if (dotA < 0.03) continue

        if (p.spark) {
          const pulse = 0.88 + 0.12 * Math.sin(now * 0.0036 + p.warmth * 11)
          const sm = p.sizeMul
          const spr = 2 * pulse * (0.82 + 0.18 * dotA) * sm
          ctx.save()
          ctx.fillStyle = `rgba(255, 248, 210, ${0.42 * dotA})`
          ctx.shadowColor = `rgba(255, 255, 255, ${0.62 * dotA})`
          ctx.shadowBlur = 16 * dotA
          ctx.beginPath()
          ctx.arc(sx, sy, spr + 1.75 * sm, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = `rgba(255, 255, 252, ${0.92 * dotA})`
          ctx.shadowBlur = 8 * dotA
          ctx.beginPath()
          ctx.arc(sx, sy, spr * 0.42, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
          continue
        }

        const sm = p.sizeMul
        const pr =
          (p.cubeCorner != null ? 1.45 : 1.15) * (0.82 + 0.18 * dotA) * sm
        const tw =
          p.warmth +
          Math.sin(now * 0.0009 + p.warmth * 12.9898 + (p.cubeCorner ?? 0)) * 0.06
        const [or, og, ob] = sampleWarmthRgb(tw)
        const [ir, ig, ib] = sampleWarmthRgb(Math.min(1, tw + 0.38))
        ctx.save()
        ctx.fillStyle = `rgba(${or},${og},${ob}, ${0.58 * dotA})`
        ctx.shadowColor = `rgba(${Math.min(255, or + 40)}, ${Math.min(255, og + 25)}, ${ob}, ${0.52 * dotA})`
        ctx.shadowBlur = 8 * dotA
        ctx.beginPath()
        ctx.arc(sx, sy, pr + 0.65 * sm, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = `rgba(${ir},${ig},${ib}, ${0.94 * dotA})`
        ctx.shadowBlur = 3 * dotA
        ctx.beginPath()
        ctx.arc(sx, sy, pr * 0.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      /* 線框最後畫，確保 12 條邊清楚叠在粒子上方 */
      if (b > 0.04) {
        const edgeAlpha = Math.min(1, (blendEase - 0.08) / 0.42 + 0.25)
        for (const [ia, ib] of CUBEEdges) {
          const ta = cubePts[ia]
          const tb = cubePts[ib]
          if (
            !ta ||
            !tb ||
            !Number.isFinite(ta[0]) ||
            !Number.isFinite(ta[1]) ||
            !Number.isFinite(tb[0]) ||
            !Number.isFinite(tb[1])
          ) {
            continue
          }
          const pa = byCorner.get(ia)
          const pb = byCorner.get(ib)
          const ax = pa ? pa.x * (1 - blendEase) + ta[0] * blendEase : ta[0]
          const ay = pa ? pa.y * (1 - blendEase) + ta[1] * blendEase : ta[1]
          const bx = pb ? pb.x * (1 - blendEase) + tb[0] * blendEase : tb[0]
          const by = pb ? pb.y * (1 - blendEase) + tb[1] * blendEase : tb[1]
          drawArchitectureEdge(ctx, ax, ay, bx, by, edgeAlpha)
        }
      }

      ctx.restore()

      prevHovered = hoveredNow
      } catch (err) {
        console.error("[ConceptParticleArchitecture] tick", err)
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    lastTRef.current = 0
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      ro.disconnect()
    }
  }, [])

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 bottom-[40%] z-20 flex items-center justify-center px-[5%] md:px-[7%] ${className ?? ""}`}
      aria-hidden
    >
      <div
        ref={wrapRef}
        className="relative aspect-square max-w-[400px] shrink-0"
        style={{ width: "min(100%, min(46vmin, 26rem))" }}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  )
}
