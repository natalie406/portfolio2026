import Link from "next/link"

/** `title` = solution headline; `description` = supporting paragraph below */
export type WorkProjectSolution = {
  title: string
  description: string
}

export type WorkProjectLayoutProps = {
  label: string
  title: string
  /** Tight problem framing — scannable in seconds */
  problem: string
  /** Product / design response — paired with problem, not a timeline */
  solutionThesis: string
  myRole: string
  processTags: string[]
  solutions: WorkProjectSolution[]
  galleryCaption: string
}

function chunkSolutions<T>(items: T[], size: number): T[][] {
  const rows: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size))
  }
  return rows
}

/** Same column template for Problem/Response and Key solutions (horizontal gutters match) */
const editorialTwoCol =
  "grid grid-cols-1 gap-y-10 md:grid-cols-2 md:gap-x-10 md:gap-y-0 md:items-start lg:gap-x-14" as const

/** Tighter vertical rhythm on mobile so paired items read as one block */
const solutionRowGrid =
  "grid grid-cols-1 gap-y-7 md:grid-cols-2 md:gap-x-10 md:gap-y-0 md:items-start lg:gap-x-14" as const

export function WorkProjectLayout({
  label,
  title,
  problem,
  solutionThesis,
  myRole,
  processTags,
  solutions,
  galleryCaption,
}: WorkProjectLayoutProps) {
  const solutionRows = chunkSolutions(solutions, 2)

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <article className="mx-auto max-w-[1100px] px-5 py-16 md:px-10 md:py-24 lg:px-14">
        <header className="pb-6 md:pb-8">
          <Link
            href="/#works"
            className="text-[13px] text-neutral-500 transition-colors hover:text-neutral-900"
          >
            ← Selected works
          </Link>
          <div className="mt-8 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-400">
              Pickupp ecosystem
            </span>
            <span className="text-neutral-300" aria-hidden>
              /
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-600">{label}</span>
          </div>
          <h1 className="mt-5 max-w-[920px] text-[1.75rem] font-semibold leading-[1.12] tracking-[-0.03em] text-neutral-950 md:text-[2.35rem] lg:text-[2.5rem]">
            {title}
          </h1>
          <div className="mt-6 max-w-[920px] border-t border-neutral-100 pt-5 text-[13px] leading-relaxed text-neutral-700 md:text-sm">
            <span className="font-medium text-neutral-900">{myRole}</span>
            <span className="mx-2 text-neutral-300">·</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-500">
              {processTags.join(" · ")}
            </span>
          </div>
        </header>

        {/* Problem vs. response — same column grid as Key solutions */}
        <section className={`${editorialTwoCol} mt-6 md:mt-8`}>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-400">Problem</p>
            <p className="mt-3 text-[15px] leading-[1.55] text-neutral-800 md:text-base">{problem}</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-400">Response</p>
            <p className="mt-3 text-[15px] leading-[1.55] text-neutral-800 md:text-base">{solutionThesis}</p>
          </div>
        </section>

        <section className="mt-10 border-t border-neutral-100 pt-10 md:mt-12 md:pt-12 pb-12 md:pb-16 lg:pb-20">
          <div className={editorialTwoCol}>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-400 md:col-span-2">
              Key solutions
            </p>
          </div>
          <div className="mt-6 md:mt-8">
            <div className="flex flex-col gap-8 md:gap-10">
              {solutionRows.map((pair) => (
                <div key={pair.map((s) => s.title).join("|")} className={solutionRowGrid}>
                  {pair.map((item) => (
                    <div key={item.title}>
                      <p className="text-[14px] font-semibold leading-snug text-neutral-950 md:text-[15px]">
                        {item.title}
                      </p>
                      <p className="mt-2 text-[14px] leading-[1.55] text-neutral-600 md:text-[15px]">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <figure className="mt-16 md:mt-20">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-neutral-400">Evidence</p>
          <div className="mt-4 flex min-h-[220px] items-center justify-center border border-neutral-200 bg-neutral-50/80 px-5 py-14 md:min-h-[280px]">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-400">
              [IMAGE_PLACEHOLDER]
            </span>
          </div>
          <figcaption className="mt-3 max-w-[90ch] text-[13px] leading-relaxed text-neutral-600 md:text-sm">
            {galleryCaption}
          </figcaption>
        </figure>
      </article>
    </main>
  )
}
