import { NextResponse } from "next/server";
import { REGISTER } from "@/lib/register";
import { EVAL_DATASET, EVAL_THRESHOLD } from "@/lib/evals";
import { tracingStatus } from "@/lib/tracing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "cited-compliance-agent",
    register: { obligations: REGISTER.length, fictional: true },
    evals: { cases: EVAL_DATASET.length, threshold: EVAL_THRESHOLD },
    tracing: tracingStatus(),
  });
}
