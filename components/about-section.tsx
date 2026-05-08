"use client"

import { useRef } from "react"
import { motion, useInView, useSpring, useTransform } from "framer-motion"
import { LiquidTextReveal } from "@/components/ui/liquid-text-reveal"

// Spring configuration for luxury feel
const springTransition = {
  type: "spring" as const,
  damping: 30,
  stiffness: 100,
  mass: 0.8,
}

const stats = [
  { value: "12+", label: "Years Experience" },
  { value: "150+", label: "Projects Delivered" },
  { value: "40+", label: "Global Clients" },
  { value: "98%", label: "Client Satisfaction" },
]

function AnimatedStat({ stat, index }: { stat: typeof stats[0]; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-10%" })
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ ...springTransition, delay: index * 0.15 }}
      className="border-l border-foreground/10 pl-6 lg:pl-8"
    >
      <motion.span 
        className="mb-2 block text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={isInView ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
        transition={{ ...springTransition, delay: index * 0.15 + 0.1 }}
      >
        {stat.value}
      </motion.span>
      <motion.span 
        className="text-sm text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ ...springTransition, delay: index * 0.15 + 0.2 }}
      >
        {stat.label}
      </motion.span>
    </motion.div>
  )
}

export function AboutSection() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: "-10%" })

  return (
    <section id="studio" ref={sectionRef} className="relative px-6 py-32 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
          {/* Left Column */}
          <div>
            <motion.span 
              className="mb-4 inline-block text-sm uppercase tracking-widest text-muted-foreground"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={springTransition}
            >
              About Us
            </motion.span>
            <h2 className="mb-8 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              <LiquidTextReveal delay={0.1}>
                A few skilled humans doing the work of many.
              </LiquidTextReveal>
            </h2>
            <motion.div 
              className="space-y-6 text-lg leading-relaxed text-muted-foreground"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ ...springTransition, delay: 0.3 }}
            >
              <p>
                We are a boutique design studio founded on the belief that exceptional
                design emerges from deep collaboration and genuine understanding of our
                clients&apos; vision.
              </p>
              <p>
                Our approach combines strategic thinking with meticulous craft, ensuring
                every project we undertake receives the attention and creativity it
                deserves. We don&apos;t just design—we partner.
              </p>
            </motion.div>
          </div>

          {/* Right Column - Stats */}
          <div className="flex items-center">
            <div className="grid w-full grid-cols-2 gap-8 lg:gap-12">
              {stats.map((stat, index) => (
                <AnimatedStat key={stat.label} stat={stat} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
