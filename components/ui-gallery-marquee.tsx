"use client"

import { useRef, useState } from "react"
import { motion, useInView } from "framer-motion"
import Image from "next/image"

const uiImages = [
  { id: 1, src: "/images/ui-1.jpg", alt: "Dashboard Interface" },
  { id: 2, src: "/images/ui-2.jpg", alt: "Mobile App Design" },
  { id: 3, src: "/images/ui-3.jpg", alt: "E-commerce Platform" },
  { id: 4, src: "/images/ui-4.jpg", alt: "Analytics Dashboard" },
  { id: 5, src: "/images/ui-5.jpg", alt: "SaaS Application" },
  { id: 6, src: "/images/ui-6.jpg", alt: "Finance App" },
  { id: 7, src: "/images/ui-7.jpg", alt: "Social Platform" },
  { id: 8, src: "/images/ui-8.jpg", alt: "Healthcare Portal" },
]

/** 比原本慢 30% → 時長 × (1/0.7) */
const MARQUEE_SLOW = 10 / 7
const MARQUEE_DURATION = {
  default: 30 * MARQUEE_SLOW,
  hover: 60 * MARQUEE_SLOW,
}

type UIGalleryMarqueeProps = {
  /** 嵌在 `#works` 內：唔再用獨立 section / snap，背景跟 portfolio */
  embedded?: boolean
}

export function UIGalleryMarquee({ embedded = false }: UIGalleryMarqueeProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" })
  const [isHovered, setIsHovered] = useState(false)

  const gradientFrom = embedded ? "from-[#030303]" : "from-background"

  const header = embedded ? (
    <div data-works-marquee-snap="" className="mb-12 px-6 pt-1 text-left md:mb-14 md:px-8 lg:mb-16 lg:px-[60px]">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <h2 className="text-[clamp(1.9rem,5vw,3rem)] font-semibold tracking-[-0.02em] text-white">
          Some of my works
        </h2>
      </motion.div>
    </div>
  ) : (
    <motion.div
      data-gallery-snap=""
      className="mb-16 px-6 text-center"
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <h2 className="text-[clamp(1.9rem,5vw,3rem)] font-semibold tracking-[-0.02em] text-white">
        Some of my works
      </h2>
    </motion.div>
  )

  const marquee = (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-32 bg-gradient-to-r ${gradientFrom} to-transparent`}
        aria-hidden
      />
      <div
        className={`pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-32 bg-gradient-to-l ${gradientFrom} to-transparent`}
        aria-hidden
      />

      <motion.div
        className="flex gap-6"
        animate={{
          x: [0, -50 * uiImages.length * 16],
        }}
        transition={{
          x: {
            repeat: Infinity,
            repeatType: "loop",
            duration: isHovered ? MARQUEE_DURATION.hover : MARQUEE_DURATION.default,
            ease: "linear",
          },
        }}
      >
        {[...uiImages, ...uiImages, ...uiImages].map((image, index) => (
          <motion.div
            key={`${image.id}-${index}`}
            className="relative h-52 w-80 shrink-0 overflow-hidden rounded-lg md:h-64 md:w-96"
            whileHover={{ scale: 1.05 }}
            transition={{
              type: "spring",
              stiffness: 100,
              damping: 20,
            }}
          >
            <div className="relative h-full w-full bg-card">
              <Image
                src={image.src}
                alt={image.alt}
                fill
                className="object-cover transition-all duration-500"
                style={{
                  filter: isHovered ? "grayscale(0%)" : "grayscale(20%)",
                }}
              />

              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  background:
                    "linear-gradient(180deg, transparent 60%, oklch(0.08 0 0 / 0.4) 100%)",
                }}
              />

              <motion.div
                className="pointer-events-none absolute inset-0"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                style={{
                  background:
                    "radial-gradient(circle at center, oklch(0.62 0.24 35 / 0.1) 0%, transparent 70%)",
                }}
              />
            </div>

            <motion.div
              className="absolute bottom-4 left-4 right-4"
              initial={{ opacity: 0, y: 10 }}
              whileHover={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <p className="text-xs uppercase tracking-[0.15em] text-foreground/70">
                {image.alt}
              </p>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )

  if (embedded) {
    return (
      <div ref={sectionRef} className="relative w-full bg-[#030303] py-12 md:py-16 lg:py-24">
        {header}
        {marquee}
      </div>
    )
  }

  return (
    <section
      id="ui-gallery"
      ref={sectionRef}
      className="relative scroll-mt-24 overflow-hidden py-32"
    >
      {header}
      {marquee}
    </section>
  )
}
