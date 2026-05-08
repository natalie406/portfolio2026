"use client"

import { useRef, useState } from "react"
import { motion, useInView } from "framer-motion"

const EMAIL = "natalie406@gmail.com"
const COPIED_MS = 1500
const COPY_GLOW_EASE: [number, number, number, number] = [0.16, 1, 0.32, 1]

export function ContactSection() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: "-10%" })
  const [copied, setCopied] = useState(false)

  async function onCopyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), COPIED_MS)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative scroll-mt-24 bg-[#030303] px-6 py-20 md:px-8 md:py-28 lg:px-[60px] lg:py-36"
    >
      {/* subtle invitation-card grid lines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-45 [background-image:linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:88px_88px]"
      />

      <div className="relative w-full">
        <div data-contact-snap="" className="w-full">
          <motion.h2
            className="text-[clamp(1.6rem,5.2vw,3.8rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-white"
            initial={{ opacity: 0, y: 28 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
            transition={{ duration: 0.72, ease: COPY_GLOW_EASE }}
          >
            Let&apos;s build something extraordinary together.
          </motion.h2>

          <motion.div
            className="mt-8 inline-flex items-center text-[16px] text-white/72 md:text-[20px]"
            initial={{ opacity: 0, y: 16 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.66, delay: 0.1, ease: COPY_GLOW_EASE }}
          >
            I&apos;m currently available for freelance projects.
          </motion.div>

          <motion.div
            className="mt-12 flex flex-wrap items-center gap-4 md:mt-14"
            initial={{ opacity: 0, y: 22 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
            transition={{ duration: 0.7, delay: 0.16, ease: COPY_GLOW_EASE }}
          >
            <a
              href={`mailto:${EMAIL}`}
              className="pb-1 text-[clamp(0.75rem,2.4vw,1.625rem)] font-normal leading-[1.22] tracking-[-0.01em] text-[#ff7a00]"
            >
              {EMAIL}
            </a>

            <motion.button
              type="button"
              onClick={onCopyEmail}
              whileHover={{ y: -5 }}
              aria-label={copied ? "Copied" : "Copy email"}
              title={copied ? "Copied!" : "Copy email"}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border text-white/90 backdrop-blur-[12px] transition-all duration-250 ${
                copied
                  ? "border-orange-200/65 bg-[#2a1b0b]/88 text-orange-100 shadow-[0_0_0_1px_rgba(251,146,60,0.28),0_0_18px_rgba(251,146,60,0.34)]"
                  : "border-white/18 bg-[#141414]/72 text-white/86 hover:border-orange-300/40 hover:bg-[#1b1b1b]/80"
              }`}
            >
              {copied ? (
                <span className="text-[14px] font-semibold">✓</span>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="h-4.5 w-4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="9" width="11" height="11" rx="2" />
                  <rect x="4" y="4" width="11" height="11" rx="2" />
                </svg>
              )}
            </motion.button>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
