"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"
import { Magnetic } from "@/components/ui/magnetic"

// Spring configuration for luxury feel
const springTransition = {
  type: "spring" as const,
  damping: 30,
  stiffness: 100,
  mass: 0.8,
}

export function Footer() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-5%" })

  return (
    <motion.footer 
      ref={ref}
      className="border-t border-foreground/5 px-6 py-12 lg:px-8"
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : { opacity: 0 }}
      transition={{ ...springTransition, delay: 0.2 }}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
        {/* Logo & Copyright */}
        <motion.div 
          className="flex items-center gap-8"
          initial={{ opacity: 0, x: -20 }}
          animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          transition={{ ...springTransition, delay: 0.3 }}
        >
          <Magnetic strength={0.3} radius={80}>
            <motion.span 
              className="text-xl font-bold tracking-tight text-white"
              whileHover={{ scale: 1.05 }}
              transition={springTransition}
            >
              VOID
            </motion.span>
          </Magnetic>
          <span className="text-sm text-muted-foreground">
            © 2026 VOID Studio. All rights reserved.
          </span>
        </motion.div>

        {/* Links */}
        <motion.div 
          className="flex items-center gap-8"
          initial={{ opacity: 0, x: 20 }}
          animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
          transition={{ ...springTransition, delay: 0.4 }}
        >
          {["Privacy Policy", "Terms of Service"].map((link) => (
            <Magnetic key={link} strength={0.2} radius={60}>
              <motion.a
                href="#"
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                transition={springTransition}
              >
                {link}
              </motion.a>
            </Magnetic>
          ))}
          <span className="text-sm text-muted-foreground">
            Hong Kong
          </span>
        </motion.div>
      </div>
    </motion.footer>
  )
}
