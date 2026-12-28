import { NextResponse } from "next/server";
import { listTraces, tracingStatus } from "@/lib/tracing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ tracing: tracingStatus(), traces: listTraces() });
}
