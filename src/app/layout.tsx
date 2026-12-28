import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Cited Compliance Agent — answers only from the register",
  description:
    "A compliance agent that answers obligation questions only from a fictional register, with citations on every claim, refuses and escalates anything unsupported, and proves it with evals and traces (Future AGI-ready).",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-line">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <a href="/" className="font-semibold tracking-tight">
              Cited Compliance Agent <span className="text-accent">by GAITECH</span>
            </a>
            <nav className="flex gap-4 text-sm text-slate-300">
              <a href="/dashboard" className="hover:text-accent">Dashboard</a>
              <a href="/api/health" className="hover:text-accent">Health</a>
              <a href="/api/traces" className="hover:text-accent">Traces API</a>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-line py-4 text-center text-xs text-slate-500">
          Future AGI hackathon entry · fictional obligation register — not legal advice ·
          every claim cited, everything else refused and escalated
        </footer>
      </body>
    </html>
  );
}
