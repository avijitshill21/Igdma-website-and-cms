import { Container } from "@/components/layout/Container";

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Discover",
    description:
      "Understand business goals, audience, competition, and opportunities.",
  },
  {
    number: "02",
    title: "Plan",
    description:
      "Develop a marketing direction and select suitable channels.",
  },
  {
    number: "03",
    title: "Execute",
    description:
      "Implement campaigns, create content, and optimize digital experiences.",
  },
  {
    number: "04",
    title: "Improve",
    description:
      "Review performance and continuously improve marketing activities.",
  },
];

const PRINCIPLES = [
  {
    title: "Strategy-led approach",
    description:
      "Every campaign and web build starts with clear commercial objectives.",
  },
  {
    title: "Business-focused thinking",
    description:
      "Marketing channels are chosen to support real business growth, not vanity activity.",
  },
  {
    title: "Integrated digital marketing",
    description:
      "Search, social, paid media, branding, content, and email work together.",
  },
  {
    title: "Creative execution",
    description:
      "Modern, brand-consistent design and messaging that stand out cleanly.",
  },
  {
    title: "Performance-focused improvement",
    description:
      "Structured review cycles refine targeting, user experience, and conversion paths.",
  },
  {
    title: "Collaborative working process",
    description:
      "Clear communication and transparent milestones tailored to your team.",
  },
];

/**
 * 4-step "From Strategy to Sustainable Growth" process + "Why Work With IGDMA"
 * principles section for `/services`.
 */
export function HowWeWork() {
  return (
    <>
      <section className="border-t border-slate-200/80 bg-white py-14 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-600">
              How We Work
            </p>
            <h2 className="mt-2.5 font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              From Strategy to Sustainable Growth
            </h2>
          </div>

          {/* Horizontal on desktop, clean vertical timeline on mobile */}
          <ol className="relative mt-10 grid grid-cols-1 gap-6 border-l-2 border-electric-500/25 pl-6 md:grid-cols-4 md:border-l-0 md:pl-0">
            {PROCESS_STEPS.map((step) => (
              <li
                key={step.number}
                className="relative rounded-2xl border border-slate-200 bg-surface-subtle p-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-6 h-3.5 w-3.5 rounded-full border-2 border-white bg-electric-500 md:hidden"
                />
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 font-heading text-xs font-bold text-white">
                  {step.number}
                </span>
                <h3 className="mt-4 font-heading text-lg font-bold text-navy-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="bg-navy-900 py-14 text-white sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="font-heading text-xs font-semibold uppercase tracking-widest text-electric-400">
              Why Work With IGDMA
            </p>
            <h2 className="mt-2.5 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Built around clarity, integration, and business outcomes
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-navy-800 bg-navy-950/60 p-6"
              >
                <h3 className="font-heading text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
