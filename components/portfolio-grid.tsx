"use client"

import { useRef } from "react"
import Image from "next/image"
import { motion, useInView, useSpring, useTransform } from "framer-motion"
import { Magnetic } from "@/components/ui/magnetic"
import { GlowCard } from "@/components/ui/glow-card"
import { LiquidTextReveal } from "@/components/ui/liquid-text-reveal"

// Spring configuration for luxury feel
const springTransition = {
  type: "spring" as const,
  damping: 30,
  stiffness: 120,
  mass: 0.8,
}

interface Project {
  id: number
  title: string
  category: string
  description: string
  image: string
  year: string
}

const projects: Project[] = [
  {
    id: 1,
    title: "Ethereal",
    category: "Brand Identity",
    description: "Luxury skincare brand reimagined",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&h=1000&fit=crop",
    year: "2026",
  },
  {
    id: 2,
    title: "Nexus",
    category: "Web Application",
    description: "Enterprise dashboard experience",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=1000&fit=crop",
    year: "2026",
  },
  {
    id: 3,
    title: "Wavelength",
    category: "Mobile App",
    description: "Music streaming platform",
    image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&h=1000&fit=crop",
    year: "2025",
  },
  {
    id: 4,
    title: "Meridian",
    category: "eCommerce",
    description: "Fashion retail transformation",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=1000&fit=crop",
    year: "2025",
  },
  {
    id: 5,
    title: "Solstice",
    category: "Product Design",
    description: "Smart home interface",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=1000&fit=crop",
    year: "2025",
  },
  {
    id: 6,
    title: "Aurora",
    category: "Brand Identity",
    description: "Tech startup visual identity",
    image: "https://images.unsplash.com/photo-1579547621113-e4bb2a19bdd6?w=800&h=1000&fit=crop",
    year: "2024",
  },
]

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-10%" })
  
  // Spring values for smooth hover
  const scale = useSpring(1, { damping: 20, stiffness: 150 })
  const imageScale = useSpring(1, { damping: 25, stiffness: 100 })
  const overlayOpacity = useSpring(0, { damping: 20, stiffness: 150 })

  const handleMouseEnter = () => {
    imageScale.set(1.08)
    overlayOpacity.set(1)
  }

  const handleMouseLeave = () => {
    imageScale.set(1)
    overlayOpacity.set(0)
  }

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 60,
      filter: "blur(8px)"
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        ...springTransition,
        delay: index * 0.1,
      },
    },
  }

  return (
    <Magnetic strength={0.15} radius={200}>
      <motion.article
        ref={ref}
        variants={cardVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className="group relative cursor-pointer"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <GlowCard 
          className="rounded-lg"
          glowColor="rgba(255, 255, 255, 0.08)"
        >
          {/* Image Container */}
          <div className="relative aspect-[4/5] overflow-hidden bg-secondary rounded-lg">
            <motion.div
              className="absolute inset-0"
              style={{ scale: imageScale }}
            >
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-cover"
              />
            </motion.div>
            
            {/* Overlay */}
            <motion.div
              className="absolute inset-0 bg-background/70 backdrop-blur-sm"
              style={{ opacity: overlayOpacity }}
            />
            
            {/* Hover Content */}
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
              style={{ opacity: overlayOpacity }}
            >
              <motion.p 
                className="mb-2 text-sm uppercase tracking-widest text-muted-foreground"
                initial={{ y: 20 }}
                whileInView={{ y: 0 }}
                transition={{ ...springTransition, delay: 0.1 }}
              >
                {project.category}
              </motion.p>
              <motion.h3 
                className="mb-3 text-2xl font-bold text-foreground md:text-3xl"
                initial={{ y: 20 }}
                whileInView={{ y: 0 }}
                transition={{ ...springTransition, delay: 0.15 }}
              >
                {project.title}
              </motion.h3>
              <motion.p 
                className="text-sm text-muted-foreground"
                initial={{ y: 20 }}
                whileInView={{ y: 0 }}
                transition={{ ...springTransition, delay: 0.2 }}
              >
                {project.description}
              </motion.p>
              <motion.div 
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-foreground"
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ ...springTransition, delay: 0.25 }}
              >
                <span>View Project</span>
                <motion.svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  whileHover={{ x: 3, y: -3 }}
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
            </motion.div>
          </div>
        </GlowCard>

        {/* Project Info - Below Image */}
        <motion.div 
          className="flex items-center justify-between pt-5"
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ ...springTransition, delay: index * 0.1 + 0.2 }}
        >
          <div>
            <h3 className="text-lg font-medium text-foreground">{project.title}</h3>
            <p className="text-sm text-muted-foreground">{project.category}</p>
          </div>
          <span className="text-sm text-muted-foreground">{project.year}</span>
        </motion.div>
      </motion.article>
    </Magnetic>
  )
}

export function PortfolioGrid() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: "-10%" })

  const headerVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: springTransition,
    },
  }

  return (
    <section id="work" ref={sectionRef} className="relative px-6 py-32 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-20 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <motion.span 
              variants={headerVariants}
              initial="hidden"
              animate={isInView ? "visible" : "hidden"}
              className="mb-4 inline-block text-sm uppercase tracking-widest text-muted-foreground"
            >
              Selected Work
            </motion.span>
            <h2 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
              <LiquidTextReveal delay={0.1}>Featured</LiquidTextReveal>
              <br />
              <LiquidTextReveal delay={0.2} className="text-muted-foreground">Projects</LiquidTextReveal>
            </h2>
          </div>
          <motion.p 
            variants={headerVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            transition={{ delay: 0.3 }}
            className="max-w-sm text-pretty text-muted-foreground md:text-right"
          >
            A curated selection of our recent work across brand identity, digital
            products, and creative direction.
          </motion.p>
        </div>

        {/* Projects Grid - Borderless & Symmetric */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>

        {/* View All Link */}
        <motion.div 
          className="mt-20 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ ...springTransition, delay: 0.8 }}
        >
          <Magnetic strength={0.3} radius={100}>
            <motion.a
              href="#"
              className="group inline-flex items-center gap-3 text-lg font-medium text-foreground"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              transition={springTransition}
            >
              <span>View All Projects</span>
              <motion.svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                whileHover={{ x: 5 }}
                transition={springTransition}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </motion.svg>
            </motion.a>
          </Magnetic>
        </motion.div>
      </div>
    </section>
  )
}
