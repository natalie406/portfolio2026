"use client"

import { useRef, useState } from "react"
import { motion, useInView } from "framer-motion"

const services = [
  {
    number: "01",
    title: "UI/UX Design & Prototyping",
    description: "Crafting intuitive interfaces that balance aesthetic excellence with functional precision."
  },
  {
    number: "02",
    title: "Business Logic & Specification",
    description: "Translating complex requirements into clear, developer-ready documentation."
  },
  {
    number: "03",
    title: "Project Orchestration & Handoff",
    description: "Ensuring seamless delivery from concept to final implementation."
  }
]

const tools = [
  { name: "Figma", isAI: false },
  { name: "Framer", isAI: false },
  { name: "React", isAI: false },
  { name: "Tailwind CSS", isAI: false },
  { name: "Jira", isAI: false },
  { name: "Confluence", isAI: false },
]

// Pill component with shimmer effect
function ToolPill({ name, index }: { name: string; index: number }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      className="relative overflow-hidden rounded-full px-5 py-2.5 border border-foreground/10 bg-foreground/5 cursor-default"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ 
        duration: 0.5, 
        delay: 0.1 * index,
        ease: [0.16, 1, 0.3, 1]
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.05 }}
    >
      {/* Shimmer Effect */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ x: "-100%", opacity: 0 }}
        animate={isHovered ? {
          x: ["−100%", "100%"],
          opacity: [0, 0.6, 0]
        } : { x: "-100%", opacity: 0 }}
        transition={{
          duration: 0.8,
          ease: "easeInOut"
        }}
        style={{
          background: "linear-gradient(90deg, transparent, oklch(0.62 0.24 35 / 0.3), oklch(0.55 0.22 45 / 0.3), transparent)",
          width: "100%"
        }}
      />

      {/* Hover Glow Border */}
      <motion.div
        className="absolute inset-0 rounded-full pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{
          boxShadow: "inset 0 0 0 1px oklch(0.62 0.24 35 / 0.4), 0 0 20px oklch(0.62 0.24 35 / 0.15)"
        }}
      />

      <span className="relative z-10 text-sm font-medium text-foreground/80 transition-colors duration-300"
        style={{ color: isHovered ? "oklch(0.85 0.15 35)" : undefined }}
      >
        {name}
      </span>
    </motion.div>
  )
}

// Service item with staggered animation
function ServiceItem({ service, index }: { service: typeof services[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })
  const [isHovered, setIsHovered] = useState(false)

  return (
    <motion.div
      ref={ref}
      className="group relative py-8 border-b border-foreground/5"
      initial={{ opacity: 0, x: -30 }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
      transition={{ 
        duration: 0.6, 
        delay: 0.15 * index,
        ease: [0.16, 1, 0.3, 1]
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Hover Background */}
      <motion.div
        className="absolute inset-0 -mx-6 rounded-lg pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{
          background: "linear-gradient(90deg, oklch(0.62 0.24 35 / 0.03), transparent)"
        }}
      />

      <div className="relative flex gap-6">
        {/* Number */}
        <motion.span
          className="text-sm font-mono text-muted-foreground transition-colors duration-300"
          style={{ color: isHovered ? "oklch(0.62 0.24 35)" : undefined }}
        >
          {service.number}
        </motion.span>

        {/* Content */}
        <div className="flex-1">
          <motion.h3
            className="text-xl md:text-2xl font-semibold text-foreground mb-2 transition-colors duration-300"
            animate={{ x: isHovered ? 8 : 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          >
            {service.title}
          </motion.h3>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed max-w-md">
            {service.description}
          </p>
        </div>

        {/* Arrow */}
        <motion.div
          className="self-center"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : -10 }}
          transition={{ duration: 0.3 }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  )
}

export function ServicesToolkitV2() {
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" })

  return (
    <section
      ref={sectionRef}
      id="services-toolkit"
      className="relative py-32 px-6 md:px-12 lg:px-24"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="mb-20"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-sm tracking-[0.3em] uppercase text-muted-foreground mb-4">
            Expertise
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-[-0.02em] text-foreground">
            Services & Toolkit
          </h2>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          {/* Left Column - Services */}
          <div>
            <motion.h3
              className="text-sm tracking-[0.2em] uppercase text-muted-foreground mb-8"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              Services
            </motion.h3>

            <div>
              {services.map((service, index) => (
                <ServiceItem key={service.number} service={service} index={index} />
              ))}
            </div>
          </div>

          {/* Right Column - Toolkit */}
          <div>
            <motion.h3
              className="text-sm tracking-[0.2em] uppercase text-muted-foreground mb-8"
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              Toolkit
            </motion.h3>

            {/* Tools Grid */}
            <div className="flex flex-wrap gap-3">
              {tools.map((tool, index) => (
                <ToolPill key={tool.name} name={tool.name} index={index} />
              ))}
            </div>

            {/* Additional Info */}
            <motion.div
              className="mt-16 p-8 rounded-2xl border border-foreground/5 bg-foreground/[0.02]"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every project benefits from a carefully selected combination of tools and methodologies, 
                chosen to maximize efficiency while maintaining the highest standards of quality and precision.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
