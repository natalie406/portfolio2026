"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"

interface LiquidTextRevealProps {
  children: string
  className?: string
  delay?: number
  as?: "h1" | "h2" | "h3" | "p" | "span"
  splitBy?: "words" | "chars" | "lines"
}

export function LiquidTextReveal({
  children,
  className = "",
  delay = 0,
  as: Component = "span",
  splitBy = "words"
}: LiquidTextRevealProps) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-10%" })

  const splitText = () => {
    if (splitBy === "lines") {
      return children.split("\n")
    }
    if (splitBy === "chars") {
      return children.split("")
    }
    return children.split(" ")
  }

  const items = splitText()

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: splitBy === "chars" ? 0.02 : 0.08,
        delayChildren: delay,
      },
    },
  }

  const child = {
    hidden: {
      opacity: 0,
      y: 80,
      rotateX: -90,
      filter: "blur(10px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      filter: "blur(0px)",
      transition: {
        type: "spring" as const,
        damping: 20,
        stiffness: 100,
        mass: 0.8,
      },
    },
  }

  return (
    <Component ref={ref} className={className} style={{ perspective: "1000px" }}>
      <motion.span
        variants={container}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="inline-flex flex-wrap"
        style={{ transformStyle: "preserve-3d" }}
      >
        {items.map((item, index) => (
          <span key={index} className="overflow-hidden inline-block">
            <motion.span
              variants={child}
              className="inline-block"
              style={{ 
                transformOrigin: "bottom",
                willChange: "transform, opacity, filter"
              }}
            >
              {item}
              {splitBy === "words" && index < items.length - 1 && "\u00A0"}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Component>
  )
}

// Multi-line variant for headlines
export function LiquidHeadline({
  lines,
  className = "",
  baseDelay = 0,
}: {
  lines: { text: string; className?: string }[]
  className?: string
  baseDelay?: number
}) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-5%" })

  const lineVariants = {
    hidden: {
      opacity: 0,
      y: 100,
      rotateX: -80,
      filter: "blur(12px)",
    },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      rotateX: 0,
      filter: "blur(0px)",
      transition: {
        type: "spring" as const,
        damping: 25,
        stiffness: 80,
        mass: 1,
        delay: baseDelay + i * 0.15,
      },
    }),
  }

  return (
    <div 
      ref={ref} 
      className={className}
      style={{ perspective: "1200px" }}
    >
      {lines.map((line, index) => (
        <div key={index} className="overflow-hidden">
          <motion.div
            custom={index}
            variants={lineVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className={line.className}
            style={{ 
              transformOrigin: "center bottom",
              willChange: "transform, opacity, filter"
            }}
          >
            {line.text}
          </motion.div>
        </div>
      ))}
    </div>
  )
}
