"use client"

import { useRef, useState } from "react"
import { motion, useSpring, useTransform } from "framer-motion"

interface GlowCardProps {
  children: React.ReactNode
  className?: string
  glowColor?: string
}

export function GlowCard({ 
  children, 
  className = "",
  glowColor = "oklch(0.62 0.24 35 / 0.25)"
}: GlowCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [glowPosition, setGlowPosition] = useState({ x: 0, y: 0 })

  // Spring configuration for luxury feel
  const springConfig = { damping: 25, stiffness: 150, mass: 0.5 }
  
  const scale = useSpring(1, springConfig)
  const glowOpacity = useSpring(0, springConfig)
  const glowScale = useSpring(1, springConfig)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    setGlowPosition({ x, y })
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
    scale.set(1.02)
    glowOpacity.set(1)
    glowScale.set(1.5)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    scale.set(1)
    glowOpacity.set(0)
    glowScale.set(1)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ scale }}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Glow Effect */}
      <motion.div
        className="pointer-events-none absolute -inset-px z-10"
        style={{
          opacity: glowOpacity,
          background: `radial-gradient(600px circle at ${glowPosition.x}px ${glowPosition.y}px, ${glowColor}, transparent 40%)`,
        }}
      />
      
      {/* Animated Border Glow */}
      <motion.div
        className="pointer-events-none absolute -inset-[1px] z-0 rounded-[inherit]"
        style={{
          opacity: useTransform(glowOpacity, [0, 1], [0, 0.5]),
          background: `radial-gradient(400px circle at ${glowPosition.x}px ${glowPosition.y}px, oklch(0.6 0.22 40 / 0.3), transparent 40%)`,
        }}
      />

      {/* Pulse Ring on Hover */}
      {isHovered && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.3, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <div 
            className="absolute inset-0 rounded-[inherit]"
            style={{
              boxShadow: `0 0 30px 10px ${glowColor}`,
            }}
          />
        </motion.div>
      )}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  )
}
