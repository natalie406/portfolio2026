"use client"

import { useEffect, useRef, type RefObject } from "react"

const EDGE_PX = 100
const WHEEL_THRESHOLD = 28
const TALL_SECTION_RATIO = 1.15
/** 與主要 section `scroll-mt-24`（6rem）一致 */
const NAV_PAD_PX = 96
/** Core Capabilities：對準時額外保留頂空間（px），避免 CORE CAPABILITIES 標題被固定導覽遮住 */
const CAPABILITIES_NAV_EXTRA_PX = 36
/** Hero → Capabilities：再加大 nav 下方留白，避免「My Capabilities」頂線貼得太緊被裁切 */
const HERO_TO_CAPABILITIES_NAV_EXTRA_PX = 40
/**
 * Hero → Core Capabilities 時，終點 scrollY 不得超過「Selected Works 區塊」之前，
 * 避免視覺落到作品集開頭（見設計稿應停在 Core Capabilities 標題＋三卡）。
 */
const CAPABILITIES_MAX_GAP_BEFORE_WORKS_PX = 56
/** Capabilities 已與 Hero 分開堆疊、無 scroll-linked translateY 時應為 0 */
const HERO_DOWN_TO_CAPABILITIES_TRIM_PX = 0
/** 每次換節結束後略擋慣性 wheel，避免連跳兩節 */
const POST_SNAP_COOLDOWN_MS = 520
/** Portfolio：`#works` 內每次 wheel 對準下一個 `[data-portfolio-case]`，唔俾長拖 scroll */
const PORTFOLIO_SNAP_EPS_PX = 72
/** 「Some of my works」：對準時加大 nav 下方留白，避免標題／橫幅頂部俾固定導覽裁切 */
const WORKS_MARQUEE_NAV_EXTRA_PX = 56
/** Mobile lightweight snap: only settle if already very close to a section anchor */
const MOBILE_LIGHT_SNAP_THRESHOLD_PX = 72
const MOBILE_LIGHT_SNAP_IDLE_MS = 140

/** ease-out: 快速起步、末端收慢（快 → 慢） */
function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

function maxScrollY(): number {
  const el = document.documentElement
  return Math.max(0, el.scrollHeight - window.innerHeight)
}

/** 將區塊頂緣對齊視窗頂 + nav（標題一致從上方進場） */
function scrollYAlignSectionTop(el: HTMLElement, navPad: number): number {
  const rect = el.getBoundingClientRect()
  return clamp(window.scrollY + rect.top - navPad, 0, maxScrollY())
}

/**
 * 捲動終點對準（標題區 data-* 優先；Capabilities 用深色面板）
 */
function snapScrollTarget(
  refs: readonly RefObject<HTMLElement | null>[],
  index: number
): HTMLElement | null {
  switch (index) {
    case 0:
      return refs[0]?.current ?? null
    case 1:
      return (
        document.querySelector<HTMLElement>("[data-brief-snap]") ??
        document.getElementById("brief-info") ??
        refs[1]?.current ??
        null
      )
    case 2:
      return (
        document.querySelector<HTMLElement>(
          "[data-capabilities-heading-snap]"
        ) ??
        refs[2]?.current ??
        document.querySelector<HTMLElement>("[data-capabilities-snap]")
      )
    case 3:
      return (
        document.querySelector<HTMLElement>("[data-works-snap]") ??
        document.getElementById("works")
      )
    case 4:
      return (
        document.querySelector<HTMLElement>("[data-contact-snap]") ??
        document.getElementById("contact") ??
        refs[4]?.current ??
        null
      )
    default:
      return refs[index]?.current ?? null
  }
}

/** 判斷「目前在哪一節」：一律用整塊 section／外層 capabilities（勿用標題小框） */
function dominantProbe(
  refs: readonly RefObject<HTMLElement | null>[],
  index: number
): HTMLElement | null {
  switch (index) {
    case 0:
      return refs[0]?.current ?? null
    case 1:
      return document.getElementById("brief-info")
    case 2:
      return (
        document.getElementById("capabilities") ?? snapScrollTarget(refs, 2)
      )
    case 3:
      return document.getElementById("works")
    case 4:
      return document.getElementById("contact")
    default:
      return null
  }
}

function dominantSlots(
  refs: readonly RefObject<HTMLElement | null>[]
): (HTMLElement | null)[] {
  return [0, 1, 2, 3, 4].map((i) => dominantProbe(refs, i))
}

/** 頁面頂附近強制視為 Hero，避免 overlap 誤判 */
const NEAR_PAGE_TOP_FORCE_HERO_PX = 420

function resolveNavSectionIndex(
  probes: (HTMLElement | null)[],
  scrollY: number
): number {
  const hero = probes[0]
  if (hero && scrollY < NEAR_PAGE_TOP_FORCE_HERO_PX) return 0
  return dominantSectionIndexSparse(probes)
}

/** Pick the section with the largest fraction of its box visible in the viewport */
function dominantSectionIndexSparse(
  probes: (HTMLElement | null)[]
): number {
  const first = probes.findIndex((el) => el != null)
  if (first < 0) return 0

  let best = first
  let bestRatio = -1
  const vh = window.innerHeight

  probes.forEach((el, i) => {
    if (!el) return
    const rect = el.getBoundingClientRect()
    const visibleTop = Math.max(rect.top, 0)
    const visibleBottom = Math.min(rect.bottom, vh)
    const visible = Math.max(0, visibleBottom - visibleTop)
    const denom = Math.min(vh, rect.height)
    const ratio = denom > 0 ? visible / denom : 0
    if (ratio > bestRatio) {
      bestRatio = ratio
      best = i
    }
  })
  return best
}

/** Core Capabilities：對齊標題後壓在 #works 之前；可選扣 Hero 向下時的量測誤差 */
function scrollTargetYCapabilities(
  el: HTMLElement,
  opts?: { enteredFromIndex?: number }
): number {
  /** Hero → Capabilities：標題頂線對齊時保留較大頂空；其他入口亦保留額外頂空 */
  const navCap =
    opts?.enteredFromIndex === 0
      ? NAV_PAD_PX + HERO_TO_CAPABILITIES_NAV_EXTRA_PX
      : NAV_PAD_PX + CAPABILITIES_NAV_EXTRA_PX
  let aligned = scrollYAlignSectionTop(el, navCap)
  if (opts?.enteredFromIndex === 0) {
    aligned -= HERO_DOWN_TO_CAPABILITIES_TRIM_PX
  }

  const works = document.getElementById("works")
  if (!works) {
    return clamp(aligned, 0, maxScrollY())
  }

  const worksTopDoc =
    works.getBoundingClientRect().top + window.scrollY

  const maxY =
    worksTopDoc - navCap - CAPABILITIES_MAX_GAP_BEFORE_WORKS_PX

  return clamp(Math.min(aligned, maxY), 0, maxScrollY())
}

function scrollTargetYForSection(
  index: number,
  el: HTMLElement,
  enteredFromIndex?: number
): number {
  if (index === 0) return 0
  if (index === 2) return scrollTargetYCapabilities(el, { enteredFromIndex })
  return scrollYAlignSectionTop(el, NAV_PAD_PX)
}

function portfolioCaseSnapYs(): number[] {
  const els = document.querySelectorAll<HTMLElement>("[data-portfolio-case]")
  return [...els].map((el) =>
    clamp(scrollYAlignSectionTop(el, NAV_PAD_PX), 0, maxScrollY())
  )
}

/** 「Some of my works」標題頂線對齊 nav（embedded marquee；較大 navPad 防 crop） */
function worksMarqueeSnapY(): number | null {
  const el = document.querySelector<HTMLElement>("[data-works-marquee-snap]")
  if (!el) return null
  const navCap = NAV_PAD_PX + WORKS_MARQUEE_NAV_EXTRA_PX
  return clamp(scrollYAlignSectionTop(el, navCap), 0, maxScrollY())
}

export function SectionSnapScroll({
  sectionRefs,
}: {
  sectionRefs: readonly RefObject<HTMLElement | null>[]
}) {
  const lockingRef = useRef(false)
  const rafRef = useRef<number | null>(null)
  const cooldownUntilRef = useRef(0)
  const mobileSnapIdleTimerRef = useRef<number | null>(null)

  useEffect(() => {
    const shouldUseSnap = () => window.innerWidth >= 768

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    const cancelAnimation = () => {
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }

    const clearMobileIdleTimer = () => {
      if (mobileSnapIdleTimerRef.current != null) {
        window.clearTimeout(mobileSnapIdleTimerRef.current)
        mobileSnapIdleTimerRef.current = null
      }
    }

    const animateScrollTo = (targetY: number) => {
      cancelAnimation()

      const clampedTarget = clamp(targetY, 0, maxScrollY())
      const startY = window.scrollY
      const dy = clampedTarget - startY

      if (Math.abs(dy) < 1) {
        lockingRef.current = false
        return
      }

      if (prefersReduced) {
        window.scrollTo(0, clampedTarget)
        lockingRef.current = false
        cooldownUntilRef.current = performance.now() + POST_SNAP_COOLDOWN_MS
        return
      }

      lockingRef.current = true
      const duration = clamp(550 + Math.abs(dy) * 0.35, 480, 1080)
      const t0 = performance.now()

      const tick = (now: number) => {
        const raw = (now - t0) / duration
        const t = raw >= 1 ? 1 : raw
        const eased = easeOutCubic(t)
        window.scrollTo(0, startY + dy * eased)

        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          rafRef.current = null
          lockingRef.current = false
          cooldownUntilRef.current = performance.now() + POST_SNAP_COOLDOWN_MS
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    const scrollToSection = (
      index: number,
      enteredFromIndex?: number
    ) => {
      const el = snapScrollTarget(sectionRefs, index)
      if (!el) return

      const y = scrollTargetYForSection(index, el, enteredFromIndex)
      animateScrollTo(y)
    }

    const mobileLightSnapToNearest = () => {
      if (shouldUseSnap()) return
      if (lockingRef.current || performance.now() < cooldownUntilRef.current) return

      const targets = sectionRefs
        .map((_, index) => {
          const el = snapScrollTarget(sectionRefs, index)
          if (!el) return null
          const y = scrollTargetYForSection(index, el)
          return Number.isFinite(y) ? y : null
        })
        .filter((y): y is number => y != null)

      if (targets.length === 0) return

      const currentY = window.scrollY
      let nearestY = targets[0]
      let nearestDelta = Math.abs(currentY - nearestY)
      for (let i = 1; i < targets.length; i++) {
        const d = Math.abs(currentY - targets[i])
        if (d < nearestDelta) {
          nearestDelta = d
          nearestY = targets[i]
        }
      }

      if (
        nearestDelta > 1 &&
        nearestDelta <= MOBILE_LIGHT_SNAP_THRESHOLD_PX
      ) {
        animateScrollTo(nearestY)
      }
    }

    const sectionCount = sectionRefs.length

    const onWheel = (e: WheelEvent) => {
      if (!shouldUseSnap()) return

      if (lockingRef.current || performance.now() < cooldownUntilRef.current) {
        e.preventDefault()
        return
      }

      const probes = dominantSlots(sectionRefs)
      if (!probes.some(Boolean)) return

      if (Math.abs(e.deltaY) < WHEEL_THRESHOLD) return

      const goingDown = e.deltaY > 0
      const i = resolveNavSectionIndex(probes, window.scrollY)
      const current = dominantProbe(sectionRefs, i)
      if (!current) return

      // Selected Works：一格 project = 一步 snap（唔再用 tall section 內慢慢捲）
      if (i === 3 && document.querySelector("[data-portfolio-case]")) {
        const ys = portfolioCaseSnapYs()
        if (ys.length > 0) {
          const y = window.scrollY
          if (goingDown) {
            const next = ys.find((ty) => ty > y + PORTFOLIO_SNAP_EPS_PX)
            if (next !== undefined) {
              e.preventDefault()
              animateScrollTo(next)
              return
            }
            const mqY = worksMarqueeSnapY()
            if (mqY !== null && mqY > y + PORTFOLIO_SNAP_EPS_PX) {
              e.preventDefault()
              animateScrollTo(mqY)
              return
            }
            e.preventDefault()
            scrollToSection(4, i)
            return
          }
          const mqUp = worksMarqueeSnapY()
          if (mqUp !== null && y > mqUp + PORTFOLIO_SNAP_EPS_PX) {
            e.preventDefault()
            animateScrollTo(mqUp)
            return
          }
          const prev = [...ys].reverse().find((ty) => ty < y - PORTFOLIO_SNAP_EPS_PX)
          if (prev !== undefined) {
            e.preventDefault()
            animateScrollTo(prev)
            return
          }
          if (i <= 0) return
          e.preventDefault()
          scrollToSection(2, i)
          return
        }
      }

      const tall =
        current.offsetHeight > window.innerHeight * TALL_SECTION_RATIO
      const top = current.offsetTop
      const bottom = top + current.offsetHeight
      const vy = window.scrollY
      const vb = vy + window.innerHeight

      const skipTallInnerScroll = i === 0 && goingDown

      if (tall && !skipTallInnerScroll) {
        if (goingDown && vb < bottom - EDGE_PX) return
        if (!goingDown && vy > top + EDGE_PX) return
      }

      if (goingDown) {
        if (i >= sectionCount - 1) return
        e.preventDefault()
        scrollToSection(i + 1, i)
      } else {
        if (i <= 0) return
        e.preventDefault()
        scrollToSection(i - 1, i)
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (!shouldUseSnap()) return

      if (
        lockingRef.current ||
        performance.now() < cooldownUntilRef.current
      ) {
        return
      }

      const target = e.target as HTMLElement | null
      if (
        target?.closest(
          'input, textarea, select, button, [contenteditable="true"], [role="slider"]'
        )
      ) {
        return
      }

      const probes = dominantSlots(sectionRefs)
      if (!probes.some(Boolean)) return

      if (e.key === "Home") {
        e.preventDefault()
        scrollToSection(0)
        return
      }
      if (e.key === "End") {
        e.preventDefault()
        scrollToSection(sectionCount - 1)
        return
      }

      let dir = 0
      if (e.key === "ArrowDown" || e.key === "PageDown") dir = 1
      else if (e.key === "ArrowUp" || e.key === "PageUp") dir = -1
      if (dir === 0) return

      const i = resolveNavSectionIndex(probes, window.scrollY)
      const currentEl = dominantProbe(sectionRefs, i)
      if (!currentEl) return

      if (i === 3 && document.querySelector("[data-portfolio-case]")) {
        const ys = portfolioCaseSnapYs()
        if (ys.length > 0) {
          const y = window.scrollY
          if (dir > 0) {
            const next = ys.find((ty) => ty > y + PORTFOLIO_SNAP_EPS_PX)
            if (next !== undefined) {
              e.preventDefault()
              animateScrollTo(next)
              return
            }
            const mqY = worksMarqueeSnapY()
            if (mqY !== null && mqY > y + PORTFOLIO_SNAP_EPS_PX) {
              e.preventDefault()
              animateScrollTo(mqY)
              return
            }
            e.preventDefault()
            scrollToSection(i + 1, i)
            return
          }
          const mqUp = worksMarqueeSnapY()
          if (mqUp !== null && y > mqUp + PORTFOLIO_SNAP_EPS_PX) {
            e.preventDefault()
            animateScrollTo(mqUp)
            return
          }
          const prev = [...ys].reverse().find((ty) => ty < y - PORTFOLIO_SNAP_EPS_PX)
          if (prev !== undefined) {
            e.preventDefault()
            animateScrollTo(prev)
            return
          }
          if (i <= 0) return
          e.preventDefault()
          scrollToSection(i - 1, i)
          return
        }
      }

      const tall =
        currentEl.offsetHeight > window.innerHeight * TALL_SECTION_RATIO
      const top = currentEl.offsetTop
      const bottom = top + currentEl.offsetHeight
      const vy = window.scrollY
      const vb = vy + window.innerHeight

      const skipTallInnerScroll = i === 0 && dir > 0

      if (tall && !skipTallInnerScroll) {
        if (dir > 0 && vb < bottom - EDGE_PX) return
        if (dir < 0 && vy > top + EDGE_PX) return
      }

      const next = i + dir
      if (next < 0 || next >= sectionCount) return

      e.preventDefault()
      scrollToSection(next, i)
    }

    const onScroll = () => {
      if (shouldUseSnap()) return
      clearMobileIdleTimer()
      mobileSnapIdleTimerRef.current = window.setTimeout(() => {
        mobileSnapIdleTimerRef.current = null
        mobileLightSnapToNearest()
      }, MOBILE_LIGHT_SNAP_IDLE_MS)
    }

    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimation()
      clearMobileIdleTimer()
      lockingRef.current = false
      cooldownUntilRef.current = 0
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("scroll", onScroll)
    }
  }, [sectionRefs])

  return null
}
