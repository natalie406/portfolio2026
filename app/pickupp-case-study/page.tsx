export default function PickuppCaseStudyPage() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      <div className="px-6 py-24 md:px-10 lg:px-16">
        <header className="mx-auto w-full max-w-6xl">
          <p className="text-xs uppercase tracking-[0.22em] text-neutral-500">Case Study</p>
          <h1 className="mt-6 text-5xl font-light tracking-[-0.02em] md:text-7xl lg:text-8xl">
            Pickupp DA App Redesign
          </h1>
          <p className="mt-8 max-w-2xl text-base text-neutral-600 md:text-lg">
            Read the logic in 30 seconds, then spend the rest of the time in the gallery.
          </p>

          <section className="my-32 space-y-32">
            <article className="max-w-[600px]">
              <div className="mb-5 w-10 border-t border-gray-100" />
              <p className="font-mono text-xs uppercase tracking-[0.28em]">
                <span className="text-neutral-400">01</span>
                <span className="text-neutral-600"> / Challenge</span>
              </p>
              <p className="mt-6 text-lg leading-relaxed text-neutral-700">
                Legacy system with high registration friction and frequent dispatch errors.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-neutral-700">
                Rising operational costs and low agent satisfaction due to a chaotic UI.
              </p>
            </article>

            <div className="relative left-1/2 w-screen -translate-x-1/2 bg-[#fafafa] py-20 md:py-24">
              <article className="mx-auto w-full max-w-6xl px-6 md:px-10 lg:px-16">
                <div className="mb-5 w-10 border-t border-gray-100" />
                <p className="font-mono text-xs uppercase tracking-[0.28em]">
                  <span className="text-neutral-400">02</span>
                  <span className="text-neutral-600"> / Outcome</span>
                </p>
                <div className="mt-6 max-w-[600px] space-y-6">
                  <div>
                    <p className="text-[2rem] font-semibold tracking-[-0.01em] md:text-[2.35rem]">
                      Seamless Flow
                    </p>
                    <p className="mt-2 text-lg leading-relaxed text-neutral-700">
                      Significant increase in onboarding completion through progressive data entry.
                    </p>
                  </div>
                  <div>
                    <p className="text-[2rem] font-semibold tracking-[-0.01em] md:text-[2.35rem]">
                      Cognitive Ease
                    </p>
                    <p className="mt-2 text-lg leading-relaxed text-neutral-700">
                      Instant information processing via semantic color-coding and high-contrast logic.
                    </p>
                  </div>
                  <div>
                    <p className="text-[2rem] font-semibold tracking-[-0.01em] md:text-[2.35rem]">
                      Zero-Error Ops
                    </p>
                    <p className="mt-2 text-lg leading-relaxed text-neutral-700">
                      100% data integrity achieved through tactile confirmation and digital reconciliation.
                    </p>
                  </div>
                </div>
              </article>
            </div>

            <article className="max-w-[600px]">
              <div className="mb-5 w-10 border-t border-gray-100" />
              <p className="font-mono text-xs uppercase tracking-[0.28em]">
                <span className="text-neutral-400">03</span>
                <span className="text-neutral-600"> / Ownership</span>
              </p>
              <p className="mt-6 text-2xl font-semibold tracking-[-0.01em]">Full-Cycle Lead</p>
              <p className="mt-4 text-lg leading-relaxed text-neutral-700">
                From on-site field research to high-fidelity UI and design system architecture.
              </p>
            </article>
          </section>
        </header>

        <div className="mx-auto mt-44 h-[2px] w-[100px] bg-black" />

        <section className="mx-auto mt-24 max-w-[1600px] space-y-20 py-32 md:space-y-28">
          <article className="w-full">
            <div className="mx-auto w-full max-w-6xl">
              <div className="flex min-h-[430px] w-full items-center justify-center border border-neutral-200 bg-neutral-50 shadow-[0_20px_50px_rgba(0,0,0,0.05)] md:min-h-[700px]">
                <p className="text-center text-sm uppercase tracking-[0.2em] text-neutral-400">
                  Hero Onboarding UI Mockup
                </p>
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.25em] text-neutral-500">
                Guided Registration / Progressive data entry with clear document checkpoints
              </p>
            </div>
          </article>

          <article className="w-full">
            <div className="mx-auto w-full max-w-6xl">
              <div className="flex min-h-[430px] w-full items-center justify-center border border-neutral-200 bg-neutral-50 shadow-[0_20px_50px_rgba(0,0,0,0.05)] md:min-h-[700px]">
                <p className="text-center text-sm uppercase tracking-[0.2em] text-neutral-400">
                  Dispatch UI Mockup
                </p>
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.25em] text-neutral-500">
                High-contrast task logic / Semantic red-blue coding for instant decision-making
              </p>
            </div>
          </article>

          <article className="w-full">
            <div className="mx-auto w-full max-w-6xl">
              <div className="flex min-h-[430px] w-full items-center justify-center border border-neutral-200 bg-neutral-50 shadow-[0_20px_50px_rgba(0,0,0,0.05)] md:min-h-[700px]">
                <p className="text-center text-sm uppercase tracking-[0.2em] text-neutral-400">
                  Bulk Management UI Mockup
                </p>
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.25em] text-neutral-500">
                Scan-to-Verify / Digital reconciliation replacing manual paperwork
              </p>
            </div>
          </article>
        </section>
      </div>
    </main>
  )
}
