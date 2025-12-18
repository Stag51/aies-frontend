"use client";

import { useState, useEffect, useRef } from "react";
import { runAgent } from "@/lib/api-client";
import { useAgentStream } from "@/hooks/useAgentStream";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Dashboard() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState<string | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logs = useAgentStream(activeQuery);
  const logEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const [hasReachedLimit, setHasReachedLimit] = useState(false);

  useEffect(() => {
    // Check if user already generated a report in this browser
    const storedLimit = localStorage.getItem("aeis_research_limit");
    if (storedLimit === "true") {
      setHasReachedLimit(true);
    }
  }, []);

  async function handleRun() {
    if (!query.trim() || hasReachedLimit) return;

    setIsLoading(true);
    setReport(null);
    setError(null);
    setActiveQuery(query);

    try {
      const res = await runAgent(query);
      if (res.final_report) {
        setReport(res.final_report);
        // Set limit once report is successful
        localStorage.setItem("aeis_research_limit", "true");
        setHasReachedLimit(true);
      } else {
        setError("Research completed but no report was generated.");
      }
    } catch (err: any) {
      console.error("Research Error:", err);
      setError(err.message || "An error occurred during research.");
    } finally {
      setIsLoading(false);
      setActiveQuery(null);
    }
  }

  return (
    <div className="flex h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-purple-500/30">
      {/* Sidebar */}
      <aside className="w-96 glass-panel border-r border-white/5 flex flex-col p-6 z-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight outfit">
            <span className="gradient-text">AEIS</span> RESEARCHER
          </h1>
          <p className="text-xs text-zinc-500 mt-1 uppercase tracking-widest font-medium">Next-Gen Agentic Engine</p>
        </div>

        <div className="flex-1 flex flex-col gap-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Research Objective</label>
            <div className="relative group">
              <textarea
                className="w-full rounded-xl bg-white/5 border border-white/10 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40 transition-all resize-none glass-card"
                rows={5}
                placeholder="Ex: Analyze the impact of generative AI on SaaS pricing models in 2024..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="absolute inset-0 rounded-xl bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </div>
          </div>

          <button
            onClick={handleRun}
            disabled={isLoading || !query.trim() || hasReachedLimit}
            className={`group relative overflow-hidden rounded-xl py-4 text-sm font-bold uppercase tracking-widest transition-all ${isLoading || hasReachedLimit
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              : "bg-gradient-to-r from-purple-600 to-blue-600 hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] text-white"
              }`}
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {isLoading ? (
                <>
                  <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  Researching...
                </>
              ) : hasReachedLimit ? (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Limit Reached
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Initiate Research
                </>
              )}
            </span>
          </button>

          {hasReachedLimit && (
            <p className="text-[10px] text-amber-500/70 text-center uppercase tracking-tighter">
              Free Tier: 1 Report per session to protect API usage.
            </p>
          )}

          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Fact Check & Audit</label>
              {isLoading && <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse" />}
            </div>
            <div className="flex-1 overflow-auto rounded-xl bg-black/40 border border-white/5 p-4 text-[13px] font-mono leading-relaxed space-y-3 custom-scrollbar">
              {logs.filter(log => log.toLowerCase().includes("critic")).length === 0 ? (
                <div className="text-zinc-600 italic tracking-wide text-xs">Auditor standby... awaiting research stream</div>
              ) : (
                logs
                  .filter(log => log.toLowerCase().includes("critic"))
                  .map((log, i) => {
                    const isAuditFailed = log.toLowerCase().includes("failed");
                    const isAuditPassed = log.toLowerCase().includes("complete") || log.toLowerCase().includes("approved");

                    let bulletColor = "text-amber-500/80";
                    if (isAuditFailed) bulletColor = "text-red-400/80";
                    if (isAuditPassed) bulletColor = "text-green-400/80";

                    return (
                      <div key={i} className="text-zinc-300 border-l border-white/10 pl-4 py-2 hover:bg-white/[0.03] transition-colors group">
                        <span className={`${bulletColor} mr-3 group-hover:scale-110 inline-block transition-transform`}>›</span>
                        <span className={isAuditFailed ? "text-red-200/90" : isAuditPassed ? "text-green-200/90" : "text-amber-200/90"}>
                          {log.replace("Critic Agent: ", "")}
                        </span>
                      </div>
                    );
                  })
              )}
              <div ref={logEndRef} />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden flex flex-col">
        {/* Background Decorative Elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full animate-pulse-slow" />
        <div className="absolute bottom-[-10%] left-[5%] w-[30%] h-[30%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse-slow" />

        <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 z-10 glass-panel">
          <div className="flex items-center gap-4">
            <div className="h-3 w-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
            <span className="text-xs font-medium text-zinc-400 uppercase tracking-widest">System Status: Optimal</span>
          </div>
          <div className="text-sm font-medium text-zinc-300">
            {report ? "Final Report Generated" : isLoading ? "Agents are working..." : "Ready for Query"}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-12 z-10 custom-scrollbar">
          {!report && !isLoading && !error && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center mb-6 border border-white/10">
                <svg className="w-10 h-10 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold outfit mb-4 text-white">Advanced Research Engine</h2>
              <p className="text-zinc-500 leading-relaxed">
                Enter a query to begin. Our agentic system will crawl, analyze, and synthesize deep-web intelligence into a professional executive report.
              </p>
            </div>
          )}

          {isLoading && !report && (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="relative w-24 h-24 mb-8">
                <div className="absolute inset-0 border-4 border-purple-500/10 rounded-full" />
                <div className="absolute inset-0 border-4 border-t-purple-500 rounded-full animate-spin" />
              </div>
              <h3 className="text-xl font-semibold outfit mb-2 text-white">Synthesizing Intelligence</h3>
              <p className="text-zinc-500 animate-pulse">Running agents, critiques, and source analysis...</p>
            </div>
          )}

          {error && (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 max-w-md text-center">
                <svg className="w-12 h-12 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div className="font-bold mb-2 uppercase text-xs tracking-widest">Transmission Interrupted</div>
                <div className="text-sm opacity-80">{error}</div>
                <button
                  onClick={() => handleRun()}
                  className="mt-6 px-6 py-2 rounded-lg bg-red-500 text-white text-xs font-bold uppercase transition-transform active:scale-95"
                >
                  Retry Research
                </button>
              </div>
            </div>
          )}

          {report && (
            <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="glass-card rounded-3xl p-10 border border-white/10 shadow-2xl">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  className="prose prose-invert prose-purple max-w-none"
                >
                  {report}
                </ReactMarkdown>
              </div>

              <div className="mt-12 flex justify-center pb-12">
                <button
                  onClick={() => window.print()}
                  className="px-8 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-sm font-medium flex items-center gap-3"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Export Executive Summary
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
