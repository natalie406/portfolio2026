"use client"

import { motion, useMotionValue, useSpring } from "framer-motion"
import { useRef, useState } from "react"

const services = [
  {
    number: "01",
    title: "UX Strategy & Logic",
    description: "Translating intricate business requirements into scalable architectures.",
  },
  {
    number: "02",
    title: "Design Systems",
    description: "Building robust component libraries for seamless product growth.",
  },
  {
    number: "03",
    title: "AI-Enhanced Delivery",
    description: "Leveraging AI tools to accelerate design cycles without compromising precision.",
    isAI: true,
  },
]

const toolkit = [
  {
    category: "Design",
    skills: [
      { name: "Figma (Advanced Design Systems)" },
      { name: "Prototyping" },
      { name: "Wireframing" },
    ],
  },
  {
    category: "Management",
    skills: [
      { name: "Jira" },
      { name: "Confluence" },
      { name: "Technical Documentation" },
      { name: "Agile" },
    ],
  },
  {
    category: "Productivity",
    skills: [
      { name: "AI-Enhanced Workflows", isAI: true },
      { name: "Rapid Iteration", isAI: true },
    ],
  },
]

const springConfig = { stiffness: 100, damping: 20 }

// Sparkle Icon Component
function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <motion.path
        d="M12 3v2m0 14v2M5.636 5.636l1.414 1.414m9.9 9.9l1.414 1.414M3 12h2m14 0h2M5.636 18.364l1.414-1.414m9.9-9.9l1.414-1.414"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ 
          pathLength: 1, 
          opacity: [0.4, 1, 0.4],
        }}
        transition={{
          pathLength: { duration: 1.5, ease: "easeInOut" },
          opacity: { duration: 2, repeat: Infinity, ease: "easeInOut" },
        }}
      />
      <motion.circle
        cx="12"
        cy="12"
        r="2"
        initial={{ scale: 0 }}
        animate={{ scale: [0.8, 1.2, 0.8] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  )
}

// AI Skill Tag with neon flow effect
function AISkillTag({ name }: { name: string }) {
  const [isHovered, setIsHovered] = useState(false)
  
  return (
    <motion.div
      className="relative overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", ...springConfig }}
    >
      {/* Neon glow background */}
      <motion.div
        className="absolute inset-0 rounded-full opacity-0"
        animate={{
          opacity: isHovered ? 1 : 0,
        }}
        transition={{ duration: 0.4 }}
        style={{
          background: "linear-gradient(90deg, rgba(120,120,140,0.15) 0%, rgba(180,180,200,0.2) 50%, rgba(120,120,140,0.15) 100%)",
        }}
      />
      
      {/* Flowing light effect */}
      <motion.div
        className="absolute inset-0 rounded-full"
        initial={{ x: "-100%" }}
        animate={{
          x: isHovered ? "200%" : "-100%",
        }}
        transition={{
          duration: 1.5,
          repeat: isHovered ? Infinity : 0,
          ease: "linear",
        }}
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(200,200,220,0.3) 50%, transparent 100%)",
          width: "50%",
        }}
      />
      
      <div className="relative flex items-center gap-2 px-4 py-2 border border-foreground/10 rounded-full bg-foreground/[0.02] backdrop-blur-sm">
        <span className="text-sm text-foreground/70">{name}</span>
        <SparkleIcon className="w-4 h-4 text-foreground/50" />
      </div>
    </motion.div>
  )
}

// Regular Skill Tag
function SkillTag({ name }: { name: string }) {
  return (
    <motion.div
      className="px-4 py-2 border border-foreground/10 rounded-full bg-foreground/[0.02] backdrop-blur-sm"
      whileHover={{ 
        scale: 1.02,
        borderColor: "rgba(255,255,255,0.2)",
      }}
      transition={{ type: "spring", ...springConfig }}
    >
      <span className="text-sm text-foreground/70">{name}</span>
    </motion.div>
  )
}

// Service Card with hover line animation
function ServiceCard({ service, index }: { service: typeof services[0]; index: number }) {
  const [isHovered, setIsHovered] = useState(false)
  
  return (
    <motion.div
      className="group relative py-8 border-b border-foreground/5"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ 
        type: "spring", 
        ...springConfig,
        delay: index * 0.1,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Hover line indicator */}
      <motion.div
        className="absolute left-0 top-0 bottom-0 w-px bg-foreground/30"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: isHovered ? 1 : 0 }}
        transition={{ type: "spring", ...springConfig }}
        style={{ originY: 0 }}
      />
      
      <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-8 pl-0 group-hover:pl-6 transition-all duration-500">
        {/* Number */}
        <span className="text-xs text-foreground/30 font-mono tracking-wider">
          {service.number}
        </span>
        
        {/* Content */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-xl md:text-2xl font-medium tracking-tight text-white">
              {service.title}
            </h3>
            {service.isAI && (
              <motion.div
                animate={{ 
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <SparkleIcon className="w-5 h-5 text-foreground/40" />
              </motion.div>
            )}
          </div>
          <motion.p 
            className="text-foreground/50 text-sm md:text-base max-w-xl leading-relaxed"
            animate={{
              opacity: isHovered ? 0.8 : 0.5,
            }}
            transition={{ duration: 0.3 }}
          >
            {service.description}
          </motion.p>
        </div>
        
        {/* Arrow indicator */}
        <motion.div
          className="hidden md:block text-foreground/20"
          animate={{
            x: isHovered ? 8 : 0,
            opacity: isHovered ? 0.6 : 0.2,
          }}
          transition={{ type: "spring", ...springConfig }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </motion.div>
      </div>
    </motion.div>
  )
}

// Toolkit Category
function ToolkitCategory({ category, index }: { category: typeof toolkit[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ 
        type: "spring", 
        ...springConfig,
        delay: index * 0.15,
      }}
    >
      <h4 className="text-xs uppercase tracking-[0.2em] text-foreground/30 mb-4">
        {category.category}
      </h4>
      <div className="flex flex-wrap gap-2">
        {category.skills.map((skill) =>
          "isAI" in skill && skill.isAI ? (
            <AISkillTag key={skill.name} name={skill.name} />
          ) : (
            <SkillTag key={skill.name} name={skill.name} />
          ),
        )}
      </div>
    </motion.div>
  )
}

export function ServicesToolkit() {
  return (
    <section className="relative py-32 px-6 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", ...springConfig }}
        >
          <span className="text-xs uppercase tracking-[0.3em] text-foreground/30 mb-4 block">
            Expertise
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-[-0.02em] text-white">
            Services & Toolkit
          </h2>
        </motion.div>
        
        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
          {/* Services Column */}
          <div>
            <motion.h3
              className="text-xs uppercase tracking-[0.2em] text-foreground/30 mb-8"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              Services
            </motion.h3>
            <div className="space-y-0">
              {services.map((service, index) => (
                <ServiceCard key={service.number} service={service} index={index} />
              ))}
            </div>
          </div>
          
          {/* Toolkit Column */}
          <div>
            <motion.h3
              className="text-xs uppercase tracking-[0.2em] text-foreground/30 mb-8"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              Skills & Toolkit
            </motion.h3>
            <div className="space-y-10">
              {toolkit.map((category, index) => (
                <ToolkitCategory key={category.category} category={category} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
