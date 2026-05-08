"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import { Magnetic } from "@/components/ui/magnetic"
import { LiquidTextReveal } from "@/components/ui/liquid-text-reveal"

// Spring configuration for luxury feel
const springTransition = {
  type: "spring" as const,
  damping: 30,
  stiffness: 100,
  mass: 0.8,
}

const services = [
  {
    number: "01",
    title: "Brand Identity",
    description:
      "Strategic brand development from naming and visual identity to comprehensive brand systems and guidelines.",
  },
  {
    number: "02",
    title: "UI/UX Design",
    description:
      "User-centered interface design that balances aesthetics with functionality, creating intuitive digital experiences.",
  },
  {
    number: "03",
    title: "Web Development",
    description:
      "Modern, performant websites and applications built with cutting-edge technologies and best practices.",
  },
  {
    number: "04",
    title: "Creative Direction",
    description:
      "Strategic creative leadership guiding projects from concept to execution with a cohesive vision.",
  },
]

function ServiceRow({ service, index }: { service: typeof services[0]; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-10%" })

  return (
    <Magnetic strength={0.08} radius={300}>
      <motion.article
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ ...springTransition, delay: index * 0.1 }}
        className="group relative grid grid-cols-1 gap-6 border-t border-foreground/5 py-10 md:grid-cols-12 md:gap-8 md:py-12"
        whileHover={{ backgroundColor: "rgba(255,255,255,0.02)" }}
      >
        {/* Number */}
        <motion.div 
          className="md:col-span-1"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ ...springTransition, delay: index * 0.1 + 0.1 }}
        >
          <span className="text-sm text-muted-foreground">
            {service.number}
          </span>
        </motion.div>

        {/* Title */}
        <div className="md:col-span-4">
          <motion.h3 
            className="text-2xl font-semibold text-foreground transition-colors group-hover:text-accent md:text-3xl"
            whileHover={{ x: 10 }}
            transition={springTransition}
          >
            {service.title}
          </motion.h3>
        </div>

        {/* Description */}
        <motion.div 
          className="md:col-span-5"
          initial={{ opacity: 0, x: -20 }}
          animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          transition={{ ...springTransition, delay: index * 0.1 + 0.2 }}
        >
          <p className="text-pretty leading-relaxed text-muted-foreground">
            {service.description}
          </p>
        </motion.div>

        {/* Arrow */}
        <div className="flex items-center justify-end md:col-span-2">
          <motion.div 
            className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/10 text-foreground"
            initial={{ opacity: 0, scale: 0.8 }}
            whileHover={{ 
              scale: 1.1,
              borderColor: "rgba(255,255,255,0.3)"
            }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
            transition={springTransition}
            style={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
          >
            <motion.svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              whileHover={{ x: 2, y: -2 }}
              transition={springTransition}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 17L17 7M17 7H7M17 7V17"
              />
            </motion.svg>
          </motion.div>
        </div>
      </motion.article>
    </Magnetic>
  )
}

export function ServicesSection() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: "-10%" })

  return (
    <section id="services" ref={sectionRef} className="relative px-6 py-32 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-20">
          <motion.span 
            className="mb-4 inline-block text-sm uppercase tracking-widest text-muted-foreground"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={springTransition}
          >
            What We Do
          </motion.span>
          <h2 className="max-w-3xl text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
            <LiquidTextReveal delay={0.1}>
              Services tailored to elevate your digital presence
            </LiquidTextReveal>
          </h2>
        </div>

        {/* Services List */}
        <div className="space-y-px">
          {services.map((service, index) => (
            <ServiceRow key={service.number} service={service} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}
