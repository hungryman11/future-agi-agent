import { NextResponse } from "next/server";
import { ask } from "@/lib/agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { question?: string };
  if (typeof body.question !== "string" || !body.question.trim())
    return NextResponse.json({ error: "question (string) is required" }, { status: 400 });
  return NextResponse.json(await ask(body.question));
}
