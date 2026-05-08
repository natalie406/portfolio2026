"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"

const EMAIL = "hello@voidstudio.design"
const SHOW_SCROLL_Y = 400
const COPIED_MS = 1600

export function FloatingActionGroup() {
  const [showTopBtn, setShowTopBtn] = useState(false)
  const [copied, setCopied] = useState(false)
  const [emailHovered, setEmailHovered] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setShowTopBtn(window.scrollY > SHOW_SCROLL_Y)
    }

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), COPIED_MS)
    } catch {
      setCopied(false)
    }
  }

  function backToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col items-end gap-3 md:bottom-8 md:right-8">
      <motion.div
        whileHover={{ y: -5 }}
        onHoverStart={() => setEmailHovered(true)}
        onHoverEnd={() => setEmailHovered(false)}
        className="inline-flex rounded-full bg-[linear-gradient(120deg,rgba(251,146,60,0.95),rgba(250,204,21,0.92),rgba(254,249,195,0.9))] p-px"
      >
        <button
          type="button"
          onClick={copyEmail}
          className={`group inline-flex h-10 items-center justify-center gap-2 rounded-full px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-white/85 backdrop-blur-[12px] transition-all duration-250 ${
            emailHovered
              ? "bg-[#202020]/85 shadow-[0_0_0_1px_rgba(255,190,110,0.16),0_0_14px_rgba(255,179,92,0.16)]"
              : "bg-[#141414]/75"
          }`}
          aria-label="Copy email address"
        >
          <span className="text-[16px] leading-none">✉</span>
          <span className="hidden sm:inline">
            {copied ? "COPIED!" : emailHovered ? EMAIL : "Copy email"}
          </span>
        </button>
      </motion.div>

      <motion.button
        type="button"
        whileHover={{ y: -5 }}
        onClick={backToTop}
        aria-label="Back to top"
        animate={showTopBtn ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.32, 1] }}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#141414]/75 text-[18px] font-light text-white/90 backdrop-blur-[12px] transition-colors duration-250 hover:border-orange-300/35 hover:bg-[#1b1b1b]/80"
        style={{ pointerEvents: showTopBtn ? "auto" : "none" }}
      >
        ↑
      </motion.button>
    </div>
  )
}
