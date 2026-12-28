import type { TraceEntry, TracingMode } from "./types";

/**
 * Future AGI adapter.
 *
 * - If FI_API_KEY and FI_SECRET_KEY are set, lazily loads @traceai/fi-core
 *   (optionalDependency; install with `npm install @traceai/fi-core@1.4.2`)
 *   and calls register({ projectName, projectType: OBSERVE, transport: HTTP })
 *   once per process, then emits one ended span per ask / eval run.
 * - If keys are absent, traces are recorded locally only ("local-mock").
 * - If keys are present but the SDK fails to load/register, mode becomes
 *   "mock-fallback" with the reason disclosed — a Future AGI success is
 *   never faked. Key values are never logged or returned.
 */

interface SpanLike {
  setAttribute: (k: string, v: string | number | boolean) => void;
  end: () => void;
}
interface ProviderLike {
  getTracer: (name: string) => { startSpan: (name: string) => SpanLike };
  forceFlush?: () => Promise<void>;
}

type GlobalState = {
  traces: TraceEntry[];
  provider: ProviderLike | null;
  mode: TracingMode;
  fallbackReason: string | null;
  initAttempted: boolean;
  seq: number;
};

const g = globalThis as unknown as { __cca?: GlobalState };
const state: GlobalState = (g.__cca ??= {
  traces: [],
  provider: null,
  mode: "local-mock",
  fallbackReason: null,
  initAttempted: false,
  seq: 0,
});

export function keysPresent(): boolean {
  return Boolean(process.env.FI_API_KEY && process.env.FI_SECRET_KEY);
}

export function projectName(): string {
  return process.env.FI_PROJECT_NAME ?? "cited-compliance-agent";
}

export function tracingStatus() {
  return {
    mode: state.mode,
    keysPresent: keysPresent(),
    projectName: projectName(),
    sdk: "@traceai/fi-core",
    fallbackReason: state.fallbackReason,
    localTraceCount: state.traces.length,
  };
}

async function ensureProvider(): Promise<void> {
  if (state.initAttempted) return;
  state.initAttempted = true;
  if (!keysPresent()) {
    state.mode = "local-mock";
    return;
  }
  try {
    // Server-only dynamic import; package is an optionalDependency so the
    // app builds and runs without it (mock/local traces instead).
    const specifier = "@traceai/fi-core";
    const mod = (await import(/* webpackIgnore: true */ specifier)) as {
      register: (opts: Record<string, unknown>) => ProviderLike;
      ProjectType: { OBSERVE: unknown };
      Transport: { HTTP: unknown };
    };
    state.provider = mod.register({
      projectName: projectName(),
      projectType: mod.ProjectType.OBSERVE,
      transport: mod.Transport.HTTP,
      batch: false,
      verbose: false,
    });
    state.mode = "future-agi";
  } catch (err) {
    state.provider = null;
    state.mode = "mock-fallback";
    state.fallbackReason =
      err instanceof Error ? err.message.slice(0, 200) : "SDK load/register failed";
  }
}

/** Record a trace locally and, when registered, as a Future AGI span. */
export async function recordTrace(
  entry: Omit<TraceEntry, "id" | "at" | "mode">,
): Promise<TraceEntry> {
  await ensureProvider();
  const full: TraceEntry = {
    ...entry,
    id: `trc-${String(++state.seq).padStart(4, "0")}`,
    at: new Date().toISOString(),
    mode: state.mode,
  };
  state.traces.unshift(full);
  state.traces = state.traces.slice(0, 200);

  if (state.provider) {
    try {
      const span = state.provider.getTracer("cited-compliance-agent").startSpan(entry.spanName);
      span.setAttribute("gen_ai.span.kind", "AGENT");
      span.setAttribute("cca.trace_id", full.id);
      span.setAttribute("cca.kind", entry.kind);
      span.setAttribute("cca.outcome", entry.outcome);
      span.setAttribute("cca.citations", entry.citations.join(","));
      span.setAttribute("cca.latency_ms", entry.latencyMs);
      if (entry.groundedness !== undefined)
        span.setAttribute("cca.groundedness", entry.groundedness);
      span.end();
      await state.provider.forceFlush?.().catch(() => undefined);
    } catch {
      // Span export failure must not break the answer path; local trace stands.
      state.mode = "mock-fallback";
      state.fallbackReason = "span emission failed after register()";
      full.mode = state.mode;
    }
  }
  return full;
}

export function listTraces(limit = 50): TraceEntry[] {
  return state.traces.slice(0, limit);
}
