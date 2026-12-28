import { REGISTER } from "@/lib/register";
import { EVAL_DATASET, EVAL_THRESHOLD } from "@/lib/evals";

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-violet2">
          Future AGI hackathon · groundedness, evals, traces
        </p>
        <h1 className="text-4xl font-bold tracking-tight">
          The compliance agent that would rather refuse than hallucinate.
        </h1>
        <p className="max-w-3xl text-slate-300">
          Ask an obligation question. If the fictional register supports it, you get an
          answer where <span className="text-accent">every claim carries its [OBL-…] citation</span>.
          If it does not — unknown topic, wrong jurisdiction, legal-advice determination,
          or an instruction to ignore the register — the agent refuses, explains why, and
          escalates to a human. Evals score groundedness and refusal correctness; every
          ask and eval run leaves a trace (Future AGI via <code>@traceai/fi-core</code> when
          keys are set, local/mock otherwise, always disclosed).
        </p>
        <div className="flex gap-3">
          <a href="/dashboard" className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-ink hover:bg-amber-300">
            Open the dashboard
          </a>
          <a href="/api/health" className="rounded-md border border-line px-4 py-2 text-sm hover:border-accent">
            GET /api/health
          </a>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Cited or silent", `${REGISTER.length} fictional obligations (UK/EU/Nigeria/Global). Answers restate register clauses only; no clause, no answer.`],
          ["Evals, not vibes", `${EVAL_DATASET.length} cases: supported, near-miss, wrong-jurisdiction, injection and legal-advice. Pass threshold ${Math.round(EVAL_THRESHOLD * 100)}%, groundedness and refusal accuracy scored per run.`],
          ["Traced end to end", "Each ask/eval emits a span. With FI_API_KEY + FI_SECRET_KEY it registers with Future AGI (OBSERVE); without keys traces stay local and the UI says so."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-lg border border-line bg-panel p-4">
            <h2 className="font-semibold text-accent">{t}</h2>
            <p className="mt-2 text-sm text-slate-300">{d}</p>
          </div>
        ))}
      </section>

      <section className="rounded-lg border border-line bg-panel p-4">
        <h2 className="font-semibold">The register (fictional — not real law)</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-300">
          {REGISTER.map((o) => (
            <li key={o.id} className="flex flex-wrap gap-x-2">
              <span className="font-mono text-accent">[{o.id}]</span>
              <span className="text-violet2">{o.jurisdiction}</span>
              <span>{o.title}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
