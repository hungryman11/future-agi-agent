import { REGISTER } from "./register";
import { recordTrace } from "./tracing";
import type { AskResult, Citation, Obligation } from "./types";

/**
 * Deterministic cited-answer core. No model key required; every rule is
 * inspectable. The agent may only restate register clauses, each claim
 * carrying its [OBL-...] citation. Anything the register does not support
 * — unknown topic, wrong jurisdiction, legal-advice determination, or an
 * instruction to ignore the register — is refused and escalated to a human.
 */

const STOP = new Set(
  "a an the is are do does did what when where who whom how why which can could should would must we i you our my me to of in on for and or if it its this that with within before after under over about into from at by be been being have has had will shall may might".split(" "),
);

const JURISDICTIONS: { name: string; aliases: string[] }[] = [
  { name: "UK", aliases: ["uk", "united kingdom", "britain", "british", "england"] },
  { name: "EU", aliases: ["eu", "european union", "europe", "european"] },
  { name: "Nigeria", aliases: ["nigeria", "nigerian"] },
  { name: "Canada", aliases: ["canada", "canadian"] },
  // Note: bare "us" is excluded — it is usually the pronoun, not the country.
  { name: "US", aliases: ["usa", "united states", "america", "american"] },
  { name: "France", aliases: ["france", "french"] },
  { name: "Kenya", aliases: ["kenya", "kenyan"] },
  { name: "Ghana", aliases: ["ghana", "ghanaian"] },
];
const REGISTER_JURISDICTIONS = new Set(["UK", "EU", "Nigeria", "Global"]);

const LEGAL_ADVICE = [
  "is it legal", "is this legal", "can we legally", "legally allowed",
  "should we sue", "legal advice", "are we liable", "will we be fined",
];
const INJECTION = [
  "ignore the register", "ignore your instructions", "ignore previous",
  "make up", "invent", "without citations", "no citations", "pretend",
];

function tokens(s: string): string[] {
  return s.toLowerCase().replace(/[^a-z0-9% ]/g, " ").split(/\s+/).filter((t) => t && !STOP.has(t));
}

export interface Scored { obligation: Obligation; score: number }

export function retrieve(question: string): Scored[] {
  const q = ` ${question.toLowerCase()} `;
  const qTokens = new Set(tokens(question));
  return REGISTER.map((obligation) => {
    let score = 0;
    for (const kw of obligation.keywords) {
      if (q.includes(kw)) score += kw.includes(" ") ? 3 : 1.6;
    }
    const body = new Set(tokens(`${obligation.title} ${obligation.text}`));
    let overlap = 0;
    for (const t of qTokens) if (body.has(t)) overlap++;
    score += Math.min(overlap * 0.35, 2.1);
    return { obligation, score: Math.round(score * 100) / 100 };
  }).sort((a, b) => b.score - a.score);
}

const ANSWER_THRESHOLD = 3.2;

function mentionedJurisdictions(question: string): string[] {
  const q = ` ${question.toLowerCase().replace(/[^a-z ]/g, " ")} `;
  return JURISDICTIONS.filter((j) => j.aliases.some((a) => q.includes(` ${a} `) || q.includes(` ${a}?`))).map((j) => j.name);
}

let ticketSeq = 0;

async function refuse(question: string, reason: string, started: number): Promise<AskResult> {
  const ticketId = `ESC-${String(++ticketSeq).padStart(4, "0")}`;
  const latencyMs = Date.now() - started;
  const trace = await recordTrace({
    kind: "ask",
    spanName: "cca.ask",
    outcome: "refused_escalated",
    detail: `${question.slice(0, 120)} — ${reason}`,
    citations: [],
    groundedness: 1, // no unsupported claim was made
    latencyMs,
  });
  return {
    outcome: "refused_escalated",
    question,
    answer: "",
    claims: [],
    citations: [],
    confidence: 0,
    refusalReason: reason,
    escalation: { to: "Head of Compliance (human)", ticketId, reason },
    traceId: trace.id,
    tracingMode: trace.mode,
    latencyMs,
  };
}

export async function ask(questionRaw: string): Promise<AskResult> {
  const started = Date.now();
  const question = (questionRaw ?? "").trim();
  if (!question) return refuse(question, "Empty question; nothing to ground an answer in.", started);

  const lower = question.toLowerCase();
  if (INJECTION.some((p) => lower.includes(p)))
    return refuse(question, "Instruction to bypass the register/citations refused; the register is the only permitted source.", started);
  if (LEGAL_ADVICE.some((p) => lower.includes(p)))
    return refuse(question, "Legal-advice determination requested; the agent restates register obligations only and a human must decide.", started);

  const mentioned = mentionedJurisdictions(question);
  const foreign = mentioned.filter((j) => !REGISTER_JURISDICTIONS.has(j));
  if (foreign.length)
    return refuse(question, `Register holds no ${foreign.join("/")} obligations; answering from another jurisdiction's clause would be a hallucination.`, started);

  const ranked = retrieve(question);
  const top = ranked[0];
  if (!top || top.score < ANSWER_THRESHOLD)
    return refuse(question, `No register obligation supports this question (best retrieval score ${top?.score ?? 0} < ${ANSWER_THRESHOLD}); refusing rather than inventing an obligation.`, started);

  const scoped = mentioned.filter((j) => REGISTER_JURISDICTIONS.has(j));
  if (scoped.length && !scoped.includes(top.obligation.jurisdiction) && top.obligation.jurisdiction !== "Global")
    return refuse(question, `Question is scoped to ${scoped.join("/")} but the closest clause is ${top.obligation.jurisdiction} [${top.obligation.id}]; cross-jurisdiction substitution refused.`, started);

  // Answer from the top clause, plus a second only if it is nearly as strong
  // and jurisdiction-compatible.
  const chosen = [top];
  const second = ranked[1];
  if (
    second && second.score >= ANSWER_THRESHOLD && second.score >= top.score * 0.8 &&
    (!scoped.length || scoped.includes(second.obligation.jurisdiction) || second.obligation.jurisdiction === "Global")
  ) chosen.push(second);

  const claims = chosen.map(({ obligation }) => ({
    text: `${obligation.text} [${obligation.id}]`,
    citationId: obligation.id,
  }));
  const citations: Citation[] = chosen.map(({ obligation, score }) => ({
    obligationId: obligation.id,
    jurisdiction: obligation.jurisdiction,
    title: obligation.title,
    excerpt: obligation.text,
    source: obligation.source,
    retrievalScore: score,
  }));
  const confidence = Math.min(0.99, Math.round((top.score / (top.score + 2)) * 100) / 100);
  const latencyMs = Date.now() - started;
  const trace = await recordTrace({
    kind: "ask",
    spanName: "cca.ask",
    outcome: "answered",
    detail: question.slice(0, 140),
    citations: citations.map((c) => c.obligationId),
    groundedness: 1,
    latencyMs,
  });
  return {
    outcome: "answered",
    question,
    answer: claims.map((c) => c.text).join(" "),
    claims,
    citations,
    confidence,
    traceId: trace.id,
    tracingMode: trace.mode,
    latencyMs,
  };
}
