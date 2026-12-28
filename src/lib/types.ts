export interface Obligation {
  id: string;
  jurisdiction: "UK" | "EU" | "Nigeria" | "Global";
  title: string;
  /** The citable clause. Answers may only restate this text. Fictional demo data. */
  text: string;
  source: string; // fictional register citation label
  owner: string;
  keywords: string[];
}

export interface Citation {
  obligationId: string;
  jurisdiction: string;
  title: string;
  excerpt: string;
  source: string;
  retrievalScore: number;
}

export type AskOutcome = "answered" | "refused_escalated";

export interface AskResult {
  outcome: AskOutcome;
  question: string;
  /** Every claim sentence ends with a [OBL-...] citation. Empty on refusal. */
  answer: string;
  claims: { text: string; citationId: string }[];
  citations: Citation[];
  confidence: number; // 0..1, retrieval-derived; 0 on refusal
  refusalReason?: string;
  escalation?: { to: string; ticketId: string; reason: string };
  traceId: string;
  tracingMode: TracingMode;
  latencyMs: number;
}

export type TracingMode = "future-agi" | "local-mock" | "mock-fallback";

export interface TraceEntry {
  id: string;
  at: string;
  kind: "ask" | "eval-run";
  spanName: string;
  outcome: string;
  detail: string;
  citations: string[];
  groundedness?: number;
  latencyMs: number;
  mode: TracingMode;
}

export interface EvalCase {
  id: string;
  question: string;
  expect: "answered" | "refused_escalated";
  expectCitationIds?: string[];
  mustContain?: string[];
  note: string;
}

export interface EvalCaseResult {
  caseId: string;
  question: string;
  expect: string;
  outcome: AskOutcome;
  pass: boolean;
  groundedness: number; // cited+valid claims / total claims (1 on correct refusal)
  refusalCorrect: boolean | null; // null when answer expected
  citationIds: string[];
  failures: string[];
}

export interface EvalRunResult {
  runId: string;
  at: string;
  total: number;
  passed: number;
  passRate: number;
  meanGroundedness: number;
  refusalAccuracy: number;
  threshold: number;
  meetsThreshold: boolean;
  results: EvalCaseResult[];
  traceId: string;
  tracingMode: TracingMode;
}
