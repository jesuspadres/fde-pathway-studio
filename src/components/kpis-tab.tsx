"use client";

import { useState } from "react";
import { useEngagement } from "@/context/engagement-context";
import KPICard from "./kpi-card";

export default function KPIsTab() {
  const {
    nodes, nodeMetrics, optimizationLog, addOptEntry, client,
    guardrails, kbGaps, updateKBGapStatus,
  } = useEngagement();

  const [showAddOpt, setShowAddOpt] = useState(false);
  const [newOptNode, setNewOptNode] = useState("");
  const [newOptAction, setNewOptAction] = useState("");
  const [newOptImpact, setNewOptImpact] = useState("");

  // Derive top-level KPIs from node metrics
  const totalEntered = nodeMetrics.find((m) => m.nodeId === "greeting")?.callsEntered ?? 4200;
  const totalResolved =
    nodeMetrics.find((m) => m.nodeId === "confirmation")?.callsCompleted ?? 3352;
  const resolutionRate = Math.round((totalResolved / totalEntered) * 100);
  const transferNode = nodeMetrics.find((m) => m.nodeId === "major_claim");
  const transferRate = transferNode
    ? Math.round((transferNode.callsEntered / totalEntered) * 100)
    : 12;
  const avgDuration =
    nodeMetrics.reduce((sum, m) => sum + m.avgDuration, 0) / nodeMetrics.length;

  // Guardrail compliance stats
  const activeGuardrails = guardrails.filter((g) => g.enabled);
  const guardrailStats = {
    total: activeGuardrails.length,
    blocks: activeGuardrails.filter((g) => g.action === "block").length,
    warnings: activeGuardrails.filter((g) => g.action === "warn").length,
    transfers: activeGuardrails.filter((g) => g.action === "transfer").length,
  };

  // KB Gap stats
  const kbTotal = kbGaps.reduce((sum, g) => sum + g.frequency, 0);
  const kbAnswered = kbGaps.filter((g) => g.status === "Added to FAQ").reduce((sum, g) => sum + g.frequency, 0);
  const kbCoverage = kbTotal > 0 ? Math.round((kbAnswered / kbTotal) * 100) : 0;

  const handleAddOptEntry = () => {
    if (!newOptAction.trim()) return;
    const today = new Date();
    const dateStr = today.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    addOptEntry({
      date: dateStr,
      nodeId: newOptNode || "-",
      action: newOptAction,
      impact: newOptImpact || "Pending",
    });
    setNewOptAction("");
    setNewOptImpact("");
    setNewOptNode("");
    setShowAddOpt(false);
  };

  return (
    <div>
      {/* Client banner */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold font-display text-text-primary">
            {client.name} — Agent Performance
          </h2>
          <p className="text-xs text-text-dim font-mono">
            FNOL Claims Intake · Last 30 days · {totalEntered.toLocaleString()} calls
          </p>
        </div>
      </div>

      {/* Top-level KPIs */}
      <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3 pl-3 border-l-2 border-[#1C54A5]/15">
        First thing I check every morning. Resolution rate and transfer rate tell me if the pathway is working. If any metric trends the wrong direction, I have a specific node to investigate.
      </p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3 mb-8">
        <KPICard label="Resolution Rate" value={resolutionRate} suffix="%" good />
        <KPICard label="Avg Node Duration" value={`${Math.round(avgDuration)}s`} good />
        <KPICard label="Transfer Rate" value={transferRate} suffix="%" />
        <KPICard label="Total Resolved" value={totalResolved.toLocaleString()} good />
        <KPICard label="Nodes in Pathway" value={nodes.length} good />
        <KPICard label="KB Coverage" value={kbCoverage} suffix="%" good={kbCoverage > 50} />
      </div>

      {/* Per-node performance table */}
      <div className="bg-white rounded-[3px] border border-border mb-6 overflow-hidden">
        <div className="px-5 py-3 border-b border-border bg-surface-1">
          <h3 className="text-[13px] font-bold text-text-primary font-display">
            Per-Node Performance Breakdown
          </h3>
          <p className="text-[10px] text-text-dim font-mono mt-0.5">
            Shows how each node in your pathway is performing — identify bottlenecks and drop-off points
          </p>
          <p className="text-[11px] text-text-muted/70 italic leading-relaxed mt-2 pl-3 border-l-2 border-[#1C54A5]/15">
            The highest drop-off node is my first optimization target. I read the common issue, iterate on the prompt in Design, re-test in Simulate, and log the change below.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border bg-surface-1/50">
                <th className="text-left px-4 py-2.5 font-mono text-text-dim font-bold uppercase tracking-wider">Node</th>
                <th className="text-right px-4 py-2.5 font-mono text-text-dim font-bold uppercase tracking-wider">Entered</th>
                <th className="text-right px-4 py-2.5 font-mono text-text-dim font-bold uppercase tracking-wider">Completed</th>
                <th className="text-right px-4 py-2.5 font-mono text-text-dim font-bold uppercase tracking-wider">Avg Time</th>
                <th className="text-right px-4 py-2.5 font-mono text-text-dim font-bold uppercase tracking-wider">Drop-off</th>
                <th className="text-left px-4 py-2.5 font-mono text-text-dim font-bold uppercase tracking-wider">Issue</th>
              </tr>
            </thead>
            <tbody>
              {nodeMetrics.map((m) => {
                const node = nodes.find((n) => n.id === m.nodeId);
                if (!node) return null;
                const isHighDropoff = m.dropOffRate > 2.5;
                return (
                  <tr key={m.nodeId} className="border-b border-border/50 hover:bg-surface-1/30">
                    <td className="px-4 py-2.5">
                      <span className="font-semibold text-text-primary">{node.label}</span>
                      <span className="text-text-dim ml-1.5 font-mono text-[10px]">{node.type}</span>
                    </td>
                    <td className="text-right px-4 py-2.5 font-mono text-text-secondary">{m.callsEntered.toLocaleString()}</td>
                    <td className="text-right px-4 py-2.5 font-mono text-text-secondary">{m.callsCompleted.toLocaleString()}</td>
                    <td className="text-right px-4 py-2.5 font-mono text-text-secondary">{m.avgDuration}s</td>
                    <td className={`text-right px-4 py-2.5 font-mono font-semibold ${isHighDropoff ? "text-node-transfer" : "text-node-end"}`}>
                      {m.dropOffRate}%
                    </td>
                    <td className="px-4 py-2.5 text-text-muted max-w-[200px] truncate">
                      {m.commonIssue ?? "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Three-column: Optimization Log + KB Gaps + Compliance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Optimization Log — editable */}
        <div className="bg-white rounded-[3px] p-5 border border-border">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[13px] font-bold text-text-primary font-display">
              Optimization Log
            </h3>
            <button
              onClick={() => setShowAddOpt(!showAddOpt)}
              className="text-[11px] text-node-prompt font-mono font-bold cursor-pointer hover:text-node-prompt/80"
            >
              {showAddOpt ? "Cancel" : "+ Log Change"}
            </button>
          </div>
          <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3 pl-3 border-l-2 border-node-prompt/15">
            Every change gets logged with measurable impact. The client sees iteration history — this is how I prove continuous improvement.
          </p>

          {showAddOpt && (
            <div className="bg-surface-1 border border-border rounded-[3px] p-3 mb-3 space-y-2">
              <select
                value={newOptNode}
                onChange={(e) => setNewOptNode(e.target.value)}
                className="w-full bg-white border border-border rounded-[3px] px-2 py-1.5 text-xs font-mono focus:outline-none"
              >
                <option value="">Select node...</option>
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>{n.label}</option>
                ))}
              </select>
              <input
                type="text"
                value={newOptAction}
                onChange={(e) => setNewOptAction(e.target.value)}
                placeholder="What did you change?"
                className="w-full bg-white border border-border rounded-[3px] px-2 py-1.5 text-xs font-mono focus:outline-none placeholder:text-text-dim"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newOptImpact}
                  onChange={(e) => setNewOptImpact(e.target.value)}
                  placeholder="Impact (e.g., +5% CSAT)"
                  className="flex-1 bg-white border border-border rounded-[3px] px-2 py-1.5 text-xs font-mono focus:outline-none placeholder:text-text-dim"
                />
                <button
                  onClick={handleAddOptEntry}
                  className="px-3 py-1.5 bg-node-prompt text-white text-xs font-mono font-bold rounded-[3px] cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          )}

          {optimizationLog.map((log, i) => {
            const node = nodes.find((n) => n.id === log.nodeId);
            return (
              <div
                key={log.id}
                className={`flex gap-3 py-2.5 text-xs ${
                  i < optimizationLog.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <span className="text-text-dim font-mono min-w-[55px]">{log.date}</span>
                <div className="flex-1">
                  <div className="text-text-secondary">{log.action}</div>
                  {node && (
                    <span className="text-[10px] text-text-dim font-mono">
                      Node: {node.label}
                    </span>
                  )}
                </div>
                <span className="text-node-end font-mono font-semibold whitespace-nowrap">
                  {log.impact}
                </span>
              </div>
            );
          })}
        </div>

        {/* Knowledge Base Gaps — Actionable */}
        <div className="bg-white rounded-[3px] p-5 border border-border">
          <h3 className="text-[13px] font-bold text-text-primary mb-1 font-display">
            Knowledge Base Gaps
          </h3>
          <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-2 pl-3 border-l-2 border-node-end/15">
            Questions hitting the FAQ node that we don&apos;t have answers for. Each gap is a missed containment opportunity — 34 callers asking about rental coverage means 34 potential transfers I can prevent.
          </p>
          {/* Coverage rate */}
          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-text-dim font-mono">Coverage Rate</span>
                <span className={`text-xs font-bold font-mono ${kbCoverage > 50 ? "text-node-end" : "text-node-transfer"}`}>
                  {kbCoverage}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-surface-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${kbCoverage > 50 ? "bg-node-end" : "bg-node-transfer"}`}
                  style={{ width: `${kbCoverage}%` }}
                />
              </div>
            </div>
            <span className="text-[10px] text-text-dim font-mono whitespace-nowrap">
              {kbAnswered} of {kbTotal} answered
            </span>
          </div>

          {kbGaps.map((gap, i) => (
            <div
              key={i}
              className={`py-2.5 text-xs ${i < kbGaps.length - 1 ? "border-b border-border" : ""}`}
            >
              <div className="text-text-secondary mb-1.5">
                &ldquo;{gap.question}&rdquo;
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-dim font-mono">{gap.frequency}x asked</span>
                <div className="flex items-center gap-1.5">
                  {gap.status === "Pending review" ? (
                    <>
                      <button
                        onClick={() => updateKBGapStatus(i, "Added to FAQ")}
                        className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-[3px] bg-node-end/10 text-node-end hover:bg-node-end/20 cursor-pointer transition-colors"
                      >
                        Answer
                      </button>
                      <button
                        onClick={() => updateKBGapStatus(i, "Marked irrelevant")}
                        className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-[3px] bg-surface-2 text-text-dim hover:bg-surface-3 cursor-pointer transition-colors"
                      >
                        Mark Irrelevant
                      </button>
                    </>
                  ) : (
                    <span
                      className={`font-mono text-[11px] ${
                        gap.status === "Added to FAQ" ? "text-node-end" : "text-text-dim line-through"
                      }`}
                    >
                      {gap.status}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Compliance & Guardrails Dashboard */}
        <div className="bg-white rounded-[3px] p-5 border border-border">
          <h3 className="text-[13px] font-bold text-text-primary mb-1 font-display">
            Compliance & Guardrails
          </h3>
          <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3 pl-3 border-l-2 border-node-transfer/15">
            98%+ success rate is the target. If triggers spike, I review the rules, check the call transcripts, and adjust prompt language or thresholds.
          </p>

          {/* Success metrics */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-emerald-50 rounded-[3px] p-2.5 text-center">
              <div className="text-[10px] text-text-dim font-mono">Success Rate</div>
              <div className="text-lg font-bold text-node-end font-mono">98.2%</div>
            </div>
            <div className="bg-red-50 rounded-[3px] p-2.5 text-center">
              <div className="text-[10px] text-text-dim font-mono">Triggers</div>
              <div className="text-lg font-bold text-node-transfer font-mono">7</div>
            </div>
          </div>

          {/* Active rules summary */}
          <div className="text-[10px] text-text-dim uppercase tracking-wider mb-2 font-mono">
            Active Rules ({guardrailStats.total})
          </div>
          <div className="space-y-1.5 mb-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-muted">Block actions</span>
              <span className="text-node-transfer font-mono font-semibold">{guardrailStats.blocks}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-muted">Warn actions</span>
              <span className="text-node-prompt font-mono font-semibold">{guardrailStats.warnings}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-muted">Transfer actions</span>
              <span className="text-node-webhook font-mono font-semibold">{guardrailStats.transfers}</span>
            </div>
          </div>

          {/* Recent trigger events (mock) */}
          <div className="text-[10px] text-text-dim uppercase tracking-wider mb-2 font-mono">
            Recent Triggers
          </div>
          {[
            { time: "2h ago", rule: "No legal advice", action: "block" as const, callId: "d5dq5..." },
            { time: "5h ago", rule: "Injury → transfer", action: "transfer" as const, callId: "dfco8f..." },
            { time: "1d ago", rule: "No claim estimates", action: "block" as const, callId: "a8ge6..." },
          ].map((trigger, i) => (
            <div key={i} className={`py-2 text-xs ${i < 2 ? "border-b border-border" : ""}`}>
              <div className="flex items-center justify-between">
                <span className="text-text-dim font-mono">{trigger.time}</span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  trigger.action === "block"
                    ? "bg-red-50 text-node-transfer"
                    : "bg-amber-50 text-node-webhook"
                }`}>
                  {trigger.action.toUpperCase()}
                </span>
              </div>
              <div className="text-text-secondary mt-0.5">{trigger.rule}</div>
              <div className="text-text-dim font-mono text-[10px]">Call: {trigger.callId}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
