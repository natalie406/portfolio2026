"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { Magnetic } from "@/components/ui/magnetic"

const springTransition = {
  type: "spring" as const,
  damping: 25,
  stiffness: 120,
  mass: 0.8,
}

export function GlassNavbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <nav
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "backdrop-blur-xl bg-background/60 border-b border-foreground/5"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center px-6 py-5 lg:px-8">
        <Magnetic strength={0.3} radius={80}>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            transition={springTransition}
          >
            <Link
              href="/"
              className="inline-flex items-center justify-center"
            >
              <Image
                src="/logo.png"
                alt="Nat CW Design Studio"
                width={210}
                height={102}
                className="h-[50px] w-auto object-contain"
                priority
              />
            </Link>
          </motion.div>
        </Magnetic>
      </div>
    </nav>
  )
}
