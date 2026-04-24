import { PrdForm } from "./prd-form";

const highlights = [
  {
    title: "One-pass clarity",
    text: "Turn a rough product idea into a usable PRD and first-sprint task plan without losing an hour to formatting.",
  },
  {
    title: "Build-ready outputs",
    text: "Get problem statement, user stories, MVP scope, non-goals, success metrics, and phased implementation steps in one response.",
  },
  {
    title: "Markdown export",
    text: "Copy the full PRD into your repo, doc, or planning workflow instantly.",
  },
];

const sampleOutputs = [
  "Problem statement + target user sections",
  "MVP scope + non-goals",
  "Three-phase implementation plan",
  "Exportable markdown for docs/repos",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#07111b] text-slate-100">
      <div className="hero-glow" />
      <div className="relative mx-auto max-w-7xl px-6 py-16 md:py-24">
        <section className="grid gap-12 lg:grid-cols-[1fr_0.92fr] lg:items-start">
          <div>
            <div className="inline-flex rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">
              prd to tasks generator
            </div>
            <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-tight tracking-tight md:text-7xl">
              Turn a rough product idea into a clean PRD and a first sprint you can actually execute.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Describe the product, audience, problem, and constraints. The app returns a structured PRD, phased implementation plan, and markdown you can drop into a repo or doc immediately.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#generator" className="primary-button">
                Generate plan
              </a>
              <a href="#highlights" className="secondary-button">
                See what it outputs
              </a>
            </div>
          </div>

          <div className="panel">
            <p className="eyebrow">Sample output</p>
            <div className="mt-5 space-y-3">
              {sampleOutputs.map((item, index) => (
                <div key={item} className="sample-row">
                  <span className="sample-index">{index + 1}</span>
                  <span className="text-sm text-slate-200">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="highlights" className="mt-24">
          <p className="eyebrow">Why it matters</p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {highlights.map((highlight) => (
              <article key={highlight.title} className="card">
                <h2 className="text-xl font-semibold text-cyan-100">{highlight.title}</h2>
                <p className="mt-3 text-sm leading-7 text-slate-300">{highlight.text}</p>
              </article>
            ))}
          </div>
        </section>

        <div id="generator">
          <PrdForm />
        </div>
      </div>
    </main>
  );
}
