"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { generatePrd, type GeneratorState } from "./actions";

const styleOptions = ["Lean", "Startup", "Technical", "Executive"] as const;
const stackOptions = ["Next.js", "React", "Rails", "Node.js", "Python", "Supabase", "Firebase"] as const;

const initialState: GeneratorState = { success: false };

const examples = [
  "AI app that turns customer support transcripts into prioritized bugs and product opportunities for PMs.",
  "Tool for SaaS founders that rewrites pricing-page copy into clearer package tiers and CTA messaging.",
  "Internal PM assistant that turns rough feature ideas into a lightweight PRD and an engineering-ready first sprint.",
];

export function PrdForm() {
  const [state, formAction, pending] = useActionState(generatePrd, initialState);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  const sectionsText = useMemo(() => {
    if (!state.result) return "";
    return state.result.sections.map((section) => `${section.title}\n${section.content}`).join("\n\n");
  }, [state.result]);

  return (
    <section className="mt-20 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="panel">
        <p className="eyebrow">Input</p>
        <h2 className="mt-3 text-3xl font-semibold text-white">Describe the product. Get a plan you can actually build.</h2>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          Fill in the rough idea, target user, problem, and constraints. The generator returns a structured PRD, phased implementation plan, and exportable markdown.
        </p>

        <form action={formAction} className="mt-8 space-y-5">
          <label className="block">
            <span className="field-label">Product idea</span>
            <textarea
              name="idea"
              rows={4}
              className="field-input mt-3 min-h-[120px]"
              placeholder="Example: app that turns a rough startup concept into a clean PRD and first sprint task list"
            />
          </label>

          <label className="block">
            <span className="field-label">Target audience</span>
            <input
              name="audience"
              className="field-input mt-3"
              placeholder="Solo founders, PMs, indie hackers, consultants..."
            />
          </label>

          <label className="block">
            <span className="field-label">Core problem</span>
            <textarea
              name="problem"
              rows={3}
              className="field-input mt-3"
              placeholder="They have a vague product idea but struggle to turn it into a build-ready spec and first sprint."
            />
          </label>

          <label className="block">
            <span className="field-label">Constraints</span>
            <textarea
              name="constraints"
              rows={3}
              className="field-input mt-3"
              placeholder="Keep MVP single-screen, no auth, deployable on Vercel, optimize for one-pass usefulness."
            />
          </label>

          <label className="block">
            <span className="field-label">PRD style</span>
            <select name="style" defaultValue="Lean" className="field-input mt-3">
              {styleOptions.map((option) => (
                <option key={option} value={option} className="bg-slate-950 text-white">
                  {option}
                </option>
              ))}
            </select>
          </label>

          <fieldset>
            <legend className="field-label">Preferred stack</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {stackOptions.map((option) => (
                <label key={option} className="chip">
                  <input type="checkbox" name="stack" value={option} className="sr-only peer" />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="submit" disabled={pending} className="primary-button w-full justify-center">
            {pending ? "Generating PRD..." : "Generate PRD + tasks"}
          </button>

          {state.message ? <p className="text-sm text-amber-200">{state.message}</p> : null}
        </form>

        <div className="mt-8 rounded-[1.25rem] border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">Starter ideas</p>
          <div className="mt-3 space-y-3 text-sm leading-7 text-slate-300">
            {examples.map((example) => (
              <p key={example}>• {example}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Output</p>
            <h3 className="mt-3 text-2xl font-semibold text-white">Structured PRD + implementation plan</h3>
          </div>
          {state.result ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="secondary-button"
                onClick={async () => {
                  await navigator.clipboard.writeText(state.result?.markdown ?? "");
                  setCopied("markdown");
                }}
              >
                {copied === "markdown" ? "Copied markdown" : "Copy markdown"}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={async () => {
                  await navigator.clipboard.writeText(sectionsText);
                  setCopied("sections");
                }}
              >
                {copied === "sections" ? "Copied sections" : "Copy sections"}
              </button>
            </div>
          ) : null}
        </div>

        {state.result ? (
          <>
            <div className="mt-5 rounded-[1.5rem] border border-cyan-400/20 bg-cyan-400/8 p-5">
              <p className="text-sm leading-7 text-slate-200">{state.result.summary}</p>
              <p className="mt-3 text-sm font-medium text-cyan-200">{state.result.recommendation}</p>
            </div>

            <div className="mt-5 grid gap-4">
              {state.result.sections.map((section) => (
                <article key={section.title} className="card">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">{section.title}</p>
                  <p className="mt-3 text-sm leading-7 text-slate-200">{section.content}</p>
                </article>
              ))}
            </div>

            <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-white/4 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-200">Implementation plan</p>
              <div className="mt-4 space-y-4">
                {state.result.tasks.map((task) => (
                  <div key={task.phase}>
                    <p className="text-sm font-semibold text-white">{task.phase}</p>
                    <ul className="mt-2 space-y-2 text-sm text-slate-300">
                      {task.items.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="mt-1 h-2 w-2 rounded-full bg-cyan-300" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="mt-5 rounded-[1.5rem] border border-dashed border-white/10 bg-black/15 px-6 py-10 text-sm leading-7 text-slate-400">
            Your PRD, phased roadmap, and technical task list will appear here.
          </div>
        )}
      </div>
    </section>
  );
}
