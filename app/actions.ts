"use server";

import { z } from "zod";

const styleOptions = ["Lean", "Startup", "Technical", "Executive"] as const;
const stackOptions = ["Next.js", "React", "Rails", "Node.js", "Python", "Supabase", "Firebase"] as const;

const sectionSchema = z.object({
  title: z.string(),
  content: z.string(),
});

const taskSchema = z.object({
  phase: z.string(),
  items: z.array(z.string()).min(1),
});

const resultSchema = z.object({
  summary: z.string(),
  recommendation: z.string(),
  sections: z.array(sectionSchema).min(6),
  tasks: z.array(taskSchema).min(3),
  markdown: z.string(),
});

export type GeneratorResult = z.infer<typeof resultSchema>;

export type GeneratorState = {
  success: boolean;
  message?: string;
  result?: GeneratorResult;
};

const initialState: GeneratorState = { success: false };

function buildMarkdown(result: Omit<GeneratorResult, "markdown">) {
  const sections = result.sections.map((section) => `## ${section.title}\n\n${section.content}`).join("\n\n");
  const tasks = result.tasks
    .map((task) => `### ${task.phase}\n${task.items.map((item) => `- [ ] ${item}`).join("\n")}`)
    .join("\n\n");

  return `# Product PRD\n\n${result.summary}\n\n${sections}\n\n## Implementation Plan\n\n${tasks}\n\n## Recommendation\n\n${result.recommendation}`;
}

function fallbackGenerate(input: {
  idea: string;
  audience: string;
  problem: string;
  constraints: string;
  stack: string[];
  style: string;
}): GeneratorResult {
  const { idea, audience, problem, constraints, stack, style } = input;

  const sections = [
    {
      title: "Problem Statement",
      content: `${audience} need a faster way to solve ${problem || idea.toLowerCase()} without stitching together vague planning docs or losing implementation clarity.`,
    },
    {
      title: "Target User",
      content: `${audience} who want to turn a rough product idea into a clear MVP plan and an executable first sprint.`,
    },
    {
      title: "User Stories",
      content: `As a builder, I want to describe ${idea} in plain language so I can get a usable PRD, clear MVP scope, and a practical implementation plan in one pass.`,
    },
    {
      title: "MVP Scope",
      content: `Single-screen workflow, structured input form, generated PRD sections, phased task checklist, and copy/export actions. Preferred stack: ${stack.join(", ") || "flexible stack"}.`,
    },
    {
      title: "Non-Goals",
      content: `No full code generation, no team collaboration layer, and no deep project management integrations in v1.`,
    },
    {
      title: "Success Metrics",
      content: `Time to first useful draft, copy/export rate, repeat usage, and percentage of users who generate at least one actionable task plan.`,
    },
    {
      title: "Constraints",
      content: constraints || `Keep the MVP focused, low-integration, and shippable quickly with a ${style.toLowerCase()} PRD structure.`,
    },
  ];

  const tasks = [
    {
      phase: "Phase 1 — Foundation",
      items: [
        `Set up app shell and landing page for ${idea}`,
        "Build validated input form for idea, audience, problem, constraints, and stack",
        "Define structured output schema for PRD sections and implementation phases",
      ],
    },
    {
      phase: "Phase 2 — Generation Engine",
      items: [
        "Implement server action for PRD and task generation",
        "Return structured sections, phased plan, and exportable markdown",
        "Add resilient fallback generation when API access is unavailable",
      ],
    },
    {
      phase: "Phase 3 — UX and polish",
      items: [
        "Render section cards with copy controls",
        "Render phased implementation checklist",
        "Add example prompts, loading states, error states, and final QA pass",
      ],
    },
  ];

  const summary = `${idea} should be packaged as a ${style.toLowerCase()} planning workflow: clear audience, explicit scope, measurable success metrics, and an implementation path that can be executed immediately.`;
  const recommendation = `Keep the first version narrow. Optimize for one strong draft + one clean task plan instead of trying to become a full PM suite.`;
  const partial = { summary, recommendation, sections, tasks };

  return {
    ...partial,
    markdown: buildMarkdown(partial),
  };
}

async function runGeneration(input: {
  idea: string;
  audience: string;
  problem: string;
  constraints: string;
  stack: string[];
  style: string;
}) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return fallbackGenerate(input);
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: "You are a sharp product strategist. Convert rough product ideas into concise, buildable PRDs and phased implementation plans. Return strict JSON only.",
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Generate a ${input.style.toLowerCase()} PRD and phased technical task list for this idea. Idea: ${input.idea}. Audience: ${input.audience}. Problem: ${input.problem}. Constraints: ${input.constraints}. Preferred stack: ${input.stack.join(", ")}. Return JSON with summary, recommendation, sections, tasks. sections should cover problem statement, target user, user stories, MVP scope, non-goals, success metrics, and constraints. tasks should contain at least 3 phases. Also include markdown as a complete exportable markdown document.`,
            },
          ],
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "prd_tasks_result",
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["summary", "recommendation", "sections", "tasks", "markdown"],
            properties: {
              summary: { type: "string" },
              recommendation: { type: "string" },
              markdown: { type: "string" },
              sections: {
                type: "array",
                minItems: 6,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["title", "content"],
                  properties: {
                    title: { type: "string" },
                    content: { type: "string" },
                  },
                },
              },
              tasks: {
                type: "array",
                minItems: 3,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["phase", "items"],
                  properties: {
                    phase: { type: "string" },
                    items: {
                      type: "array",
                      minItems: 1,
                      items: { type: "string" },
                    },
                  },
                },
              },
            },
          },
        },
      },
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate PRD.");
  }

  const json = await response.json();
  const text = json.output?.[0]?.content?.[0]?.text;

  if (!text) {
    throw new Error("The generation came back empty.");
  }

  const parsed = resultSchema.parse(JSON.parse(text));
  if (!parsed.markdown?.trim()) {
    return { ...parsed, markdown: buildMarkdown(parsed) };
  }
  return parsed;
}

export async function generatePrd(_prevState: GeneratorState, formData: FormData): Promise<GeneratorState> {
  try {
    const idea = String(formData.get("idea") || "").trim();
    const audience = String(formData.get("audience") || "").trim();
    const problem = String(formData.get("problem") || "").trim();
    const constraints = String(formData.get("constraints") || "").trim();
    const style = String(formData.get("style") || "").trim();
    const stack = formData.getAll("stack").map((item) => String(item));

    if (!idea) {
      return { ...initialState, message: "Add the product idea first." };
    }

    if (!audience) {
      return { ...initialState, message: "Add the target user or audience." };
    }

    if (!styleOptions.includes(style as (typeof styleOptions)[number])) {
      return { ...initialState, message: "Pick a PRD style." };
    }

    const result = await runGeneration({
      idea,
      audience,
      problem,
      constraints,
      stack: stack.filter((item) => stackOptions.includes(item as (typeof stackOptions)[number])),
      style,
    });

    return { success: true, result };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not generate PRD.";
    return { ...initialState, message };
  }
}

