"use client"

import { useEffect, useRef, useState } from "react"
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { UIGalleryMarquee } from "@/components/ui-gallery-marquee"

/** Same as hero headline mask reveal (`HEADLINE_SPRING_STUDIO` + `HERO_COPY_ENTRANCE_EASE`) */
const PORTFOLIO_COPY_SPRING = {
  type: "spring" as const,
  stiffness: 44,
  damping: 16,
  mass: 0.52,
}
const PORTFOLIO_COPY_EASE: [number, number, number, number] = [0.16, 1, 0.32, 1]
/** ms — title settled slightly before description, like hero → body rhythm */
const PORTFOLIO_TITLE_TO_DESC_MS = 300

interface Project {
  id: number
  title: string
  category: string
  description: string
  image: string
  href: string
}

const projects: Project[] = [
  {
    id: 1,
    title: "Client Web Order Form",
    category: "Web / Guest checkout",
    description:
      "A three-step guided shipping flow: logic-driven grouping, lean inputs, contextual hints, and address autocomplete to lift guest completion.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1600&h=1000&fit=crop&q=80",
    href: "/work/web-order-system",
  },
  {
    id: 2,
    title: "Agent Onboarding",
    category: "Mobile / Registration UX",
    description:
      "Checklist-led expectations, autosave on every screen, and a portal to re-upload rejected documents without redoing the full funnel—fewer support tickets.",
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1600&h=1000&fit=crop&q=80",
    href: "/work/agent-onboarding",
  },
  {
    id: 3,
    title: "Delivery Agent App",
    category: "Mobile / Field research",
    description:
      "Field-tested hierarchy for weight, dimensions, and timing; slide-to-confirm and route-oriented lists tuned for outdoor, high-stress work.",
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1600&h=1000&fit=crop&q=80",
    href: "/work/core-delivery-app",
  },
  {
    id: 4,
    title: "Mobile Warehouse System",
    category: "Systems / Bulk dispatch",
    description:
      "Van-as-hub dispatch: Van-to-Agent pairing, batch scanning at hand-off, and a live ledger replacing paper for district-scale transparency.",
    image: "https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=1600&h=1000&fit=crop&q=80",
    href: "/work/logistic-innovation",
  },
  {
    id: 5,
    title: "Pickupp DA App Redesign",
    category: "Mobile UX / Logistics Product Design",
    description:
      "A systemic redesign to streamline delivery operations, reduce onboarding friction, and prevent dispatch errors in high-volume scenarios.",
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1600&h=1000&fit=crop&q=80",
    href: "/pickupp-case-study",
  },
]

function PortfolioCase({ project, index }: { project: Project; index: number }) {
  const blockRef = useRef<HTMLElement>(null)
  const copyInView = useInView(blockRef, { once: true, margin: "-10%", amount: 0.08 })
  const reduceMotion = useReducedMotion()

  const [titleReveal, setTitleReveal] = useState(false)
  const [descReveal, setDescReveal] = useState(false)

  useEffect(() => {
    if (!copyInView) return
    if (reduceMotion) {
      setTitleReveal(true)
      setDescReveal(true)
      return
    }
    setTitleReveal(true)
    const t = window.setTimeout(() => setDescReveal(true), PORTFOLIO_TITLE_TO_DESC_MS)
    return () => window.clearTimeout(t)
  }, [copyInView, reduceMotion])

  /** Progress ends when whole case (`article`) vertical centre aligns with viewport centre → scale 100% */
  const { scrollYProgress } = useScroll({
    target: blockRef,
    offset: ["start end", "center center"],
  })
  const imageScale = useTransform(scrollYProgress, [0, 1], [0.9, 1], { clamp: true })

  const textTransitionBase = reduceMotion
    ? { duration: 0.2 }
    : {
        y: PORTFOLIO_COPY_SPRING,
        opacity: { duration: 0.18, ease: PORTFOLIO_COPY_EASE },
      }

  return (
    <article
      ref={blockRef}
      data-portfolio-case=""
      className={`flex min-h-[100dvh] flex-col bg-[#030303] ${index > 0 ? "border-t border-white/[0.08]" : ""}`}
    >
      <div className="w-full flex-shrink-0 px-6 pb-8 pt-[clamp(3rem,8vw,6rem)] text-left md:px-8 md:pb-10 lg:px-[60px] lg:pb-12">
        <div className="inline-block w-full max-w-full overflow-hidden py-[5px] align-bottom">
          <motion.div
            className="inline-block will-change-transform"
            initial={reduceMotion ? false : { opacity: 0, y: "105%" }}
            animate={
              reduceMotion
                ? { opacity: 1, y: 0 }
                : titleReveal
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: "105%" }
            }
            transition={textTransitionBase}
          >
            <h3 className="text-[clamp(1.85rem,5vw,3.75rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-white">
              {project.title}
            </h3>
          </motion.div>
        </div>

        <div className="mt-6 overflow-hidden py-[5px] md:mt-8">
          <motion.div
            className="will-change-transform"
            initial={reduceMotion ? false : { opacity: 0, y: "105%" }}
            animate={
              reduceMotion
                ? { opacity: 1, y: 0 }
                : descReveal
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: "105%" }
            }
            transition={textTransitionBase}
          >
            <p className="max-w-3xl text-pretty text-base leading-relaxed text-white/55 md:text-lg md:leading-relaxed">
              {project.description}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="relative mt-auto w-full flex-1 px-6 pb-8 md:px-8 md:pb-10 lg:px-[60px] lg:pb-12">
        <motion.div
          className="origin-center will-change-transform overflow-hidden"
          style={reduceMotion ? { scale: 1 } : { scale: imageScale }}
        >
          <Link
            href={project.href}
            className="relative block aspect-[21/9] min-h-[calc(42vh+50px)] w-full overflow-hidden sm:aspect-[2/1] md:min-h-[calc(48vh+50px)] lg:aspect-[21/8]"
            aria-label={`Open case study: ${project.title}`}
          >
            <Image
              src={project.image}
              alt={`${project.title} preview`}
              fill
              className="object-cover object-center transition-[filter] duration-500 hover:brightness-[1.06]"
              sizes="calc(100vw - 120px)"
              priority={index === 0}
            />
          </Link>
        </motion.div>
      </div>
    </article>
  )
}

export function SelectedWorks() {
  return (
    <section
      id="works"
      data-works-snap=""
      className="relative w-full overflow-x-hidden scroll-mt-24 bg-[#030303]"
    >
      <div className="flex flex-col">
        {projects.map((project, index) => (
          <PortfolioCase key={project.id} project={project} index={index} />
        ))}
      </div>

      <UIGalleryMarquee embedded />
    </section>
  )
}
