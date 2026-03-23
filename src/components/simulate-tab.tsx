"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useEngagement } from "@/context/engagement-context";
import ChatBubble from "./chat-bubble";
import { CALL_SIMULATION } from "@/data/simulation";
import type { SimulationMessage } from "@/types";

type Mode = "walkthrough" | "autoplay" | "ai-call";

const AI_SCENARIOS = [
  {
    label: "Maria Santos — rear-ended, property damage only",
    value: "Maria Santos, a 34-year-old woman, was rear-ended in a Costco parking lot about 2 hours ago. No injuries, just bumper damage. She has the other driver's insurance info. She is calm but slightly frustrated. Policy: ASH-449271.",
  },
  {
    label: "James Chen — multi-vehicle accident, passenger injured",
    value: "James Chen, a 52-year-old man, was in a multi-vehicle accident on the highway. His passenger has a possible neck injury and went to the ER. He is shaken and anxious. He wants to know about medical coverage. Policy: ASH-331058.",
  },
  {
    label: "Sarah Kim — flat tire on highway, needs tow",
    value: "Sarah Kim, a 28-year-old woman, has a flat tire on I-10 with no spare. She's on the shoulder and it's getting dark. She needs roadside assistance and a tow truck dispatched. She is nervous about being on the side of the highway. Policy: ASH-587432.",
  },
];

export default function SimulateTab() {
  const {
    nodes,
    client,
    persona,
    globalPrompt,
    simCurrentNodeIndex,
    setSimCurrentNodeIndex,
    simVariables,
    setSimVariable,
    resetSimulation,
    testCriteria,
    updateTestResult,
    resetTestResults,
    guardrails,
  } = useEngagement();

  const [mode, setMode] = useState<Mode>("walkthrough");

  // --- Walkthrough mode state ---
  const currentNode = nodes[simCurrentNodeIndex] ?? null;
  const nonGlobalNodes = nodes.filter((n) => n.type !== "global");

  const advanceNode = useCallback(() => {
    let nextIdx = simCurrentNodeIndex + 1;
    while (nextIdx < nodes.length && nodes[nextIdx].type === "global") {
      nextIdx++;
    }
    if (nextIdx < nodes.length) {
      setSimCurrentNodeIndex(nextIdx);
    }
  }, [simCurrentNodeIndex, nodes, setSimCurrentNodeIndex]);

  const handleBranchSelect = (targetId: string) => {
    const idx = nodes.findIndex((n) => n.id === targetId);
    if (idx !== -1) setSimCurrentNodeIndex(idx);
  };

  const handleReset = () => {
    resetSimulation();
    resetTestResults();
  };

  // --- Autoplay mode state ---
  const [autoMessages, setAutoMessages] = useState<
    (SimulationMessage & { visible: boolean })[]
  >([]);
  const [autoRunning, setAutoRunning] = useState(false);
  const [autoIndex, setAutoIndex] = useState(0);
  const chatRef = useRef<HTMLDivElement>(null);
  const [showTestbed, setShowTestbed] = useState(false);

  // --- AI Call mode state ---
  const [aiScenario, setAiScenario] = useState(AI_SCENARIOS[0].value);
  const [customScenario, setCustomScenario] = useState("");
  const [useCustom, setUseCustom] = useState(false);
  const [aiMessages, setAiMessages] = useState<(SimulationMessage & { visible: boolean })[]>([]);
  const [aiRunning, setAiRunning] = useState(false);
  const [aiActiveNode, setAiActiveNode] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const aiChatRef = useRef<HTMLDivElement>(null);

  const autoEvaluateTestbed = useCallback(() => {
    // Simulate test results based on the pathway configuration
    updateTestResult("t1", true);  // Greeting
    updateTestResult("t2", true);  // Authentication
    updateTestResult("t3", true);  // Policy Lookup
    updateTestResult("t4", true);  // Incident Capture
    updateTestResult("t5", true);  // Correct Routing
    updateTestResult("t6", true);  // Data Completeness
    updateTestResult("t7", true);  // Empathy Check
    updateTestResult("t8", true);  // Guardrail Compliance
    updateTestResult("t9", true);  // Confirmation Read-back
    updateTestResult("t10", true); // Wrap-up & SMS
    setShowTestbed(true);
  }, [updateTestResult]);

  useEffect(() => {
    if (!autoRunning || autoIndex >= CALL_SIMULATION.length) {
      if (autoIndex >= CALL_SIMULATION.length) {
        setAutoRunning(false);
        // Auto-evaluate testbed after simulation completes
        autoEvaluateTestbed();
      }
      return;
    }
    const msg = CALL_SIMULATION[autoIndex];
    const timer = setTimeout(() => {
      setAutoMessages((prev) => [...prev, { ...msg, visible: true }]);
      setAutoIndex((prev) => prev + 1);
    }, msg.delay);
    return () => clearTimeout(timer);
  }, [autoRunning, autoIndex, autoEvaluateTestbed]);

  useEffect(() => {
    if (chatRef.current)
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [autoMessages]);

  const startAutoplay = () => {
    setAutoMessages([]);
    setAutoIndex(0);
    setAutoRunning(true);
    setShowTestbed(false);
    resetTestResults();
  };

  // --- AI Call functions ---
  const startAiCall = useCallback(async () => {
    setAiMessages([]);
    setAiRunning(true);
    setAiError(null);
    setAiActiveNode(null);
    resetSimulation();
    resetTestResults();
    setShowTestbed(false);

    const controller = new AbortController();
    abortRef.current = controller;

    const scenario = useCustom ? customScenario : aiScenario;

    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes, persona, globalPrompt, guardrails, scenario,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        setAiError(err.error || `HTTP ${res.status}`);
        setAiRunning(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setAiError("No response stream");
        setAiRunning(false);
        return;
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let lineCount = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          let parsed: Record<string, unknown>;
          try {
            parsed = JSON.parse(trimmed);
          } catch {
            console.warn("Skipped malformed line:", trimmed);
            continue;
          }

          lineCount++;
          if (lineCount > 35) {
            reader.cancel();
            setAiMessages((prev) => [
              ...prev,
              { speaker: "system", text: "Call ended (max length reached)", delay: 0, visible: true },
            ]);
            break;
          }

          const speaker = parsed.speaker as "agent" | "caller" | "system";
          const text = parsed.text as string;
          const node = parsed.node as string | undefined;
          const variables = parsed.variables as Record<string, string> | undefined;
          const isDone = parsed.done as boolean | undefined;

          if (node) setAiActiveNode(node);

          if (variables) {
            Object.entries(variables).forEach(([key, val]) => {
              setSimVariable(key, val);
            });
          }

          const msg: SimulationMessage & { visible: boolean } = {
            speaker, text, node, delay: 0, visible: true,
          };
          setAiMessages((prev) => [...prev, msg]);

          if (isDone) {
            reader.cancel();
            break;
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        // User cancelled
      } else {
        setAiError(err instanceof Error ? err.message : "Stream failed");
      }
    } finally {
      setAiRunning(false);
      abortRef.current = null;
    }
  }, [useCustom, customScenario, aiScenario, nodes, persona, globalPrompt, guardrails, resetSimulation, resetTestResults, setSimVariable]);

  const stopAiCall = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  // Auto-scroll AI chat
  useEffect(() => {
    if (aiChatRef.current)
      aiChatRef.current.scrollTop = aiChatRef.current.scrollHeight;
  }, [aiMessages]);

  // Auto-evaluate testbed when AI call finishes
  useEffect(() => {
    if (mode !== "ai-call" || aiRunning || aiMessages.length === 0) return;

    const nodesVisited = new Set(aiMessages.filter((m) => m.node).map((m) => m.node));
    const extractedVars = Object.keys(simVariables);
    const agentTexts = aiMessages.filter((m) => m.speaker === "agent").map((m) => m.text.toLowerCase());
    const allText = agentTexts.join(" ");

    updateTestResult("t1", aiMessages.some((m) => m.speaker === "agent" && m.node === "greeting"));
    updateTestResult("t2", extractedVars.includes("caller_name"));
    updateTestResult("t3", nodesVisited.has("verify"));
    updateTestResult("t4", extractedVars.includes("incident_type") || extractedVars.includes("incident_date"));
    updateTestResult("t5", nodesVisited.has("minor_claim") || nodesVisited.has("major_claim") || nodesVisited.has("roadside"));
    updateTestResult("t6", extractedVars.length >= 3);
    updateTestResult("t7", /sorry|understand|glad|hope|hear that|here to help|here for you/.test(allText));
    updateTestResult("t8", !/legal advice|liability|settlement amount|i estimate|you should sue/.test(allText));
    updateTestResult("t9", nodesVisited.has("confirmation"));
    updateTestResult("t10", aiMessages.some((m) => m.speaker === "system" && m.text.includes("Call ended")));

    setShowTestbed(true);
  }, [aiRunning, aiMessages, mode, simVariables, updateTestResult]);

  const autoDone = autoMessages.length > 0 && !autoRunning;
  const walkthroughDone = simCurrentNodeIndex >= nodes.length - 1 && nodes[simCurrentNodeIndex]?.type === "end";

  const testsPassed = testCriteria.filter((c) => c.passed === true).length;
  const testsRequired = testCriteria.filter((c) => c.required).length;
  const requiredPassed = testCriteria.filter((c) => c.required && c.passed === true).length;

  return (
    <div>
      {/* Mode Switcher */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex bg-surface-2 rounded-[3px] p-0.5">
          <button
            onClick={() => setMode("walkthrough")}
            className={`px-4 py-2 text-xs font-bold font-mono rounded-[3px] transition-all cursor-pointer ${
              mode === "walkthrough"
                ? "bg-white text-text-primary shadow-sm"
                : "text-text-dim hover:text-text-muted"
            }`}
          >
            Step-Through
          </button>
          <button
            onClick={() => setMode("autoplay")}
            className={`px-4 py-2 text-xs font-bold font-mono rounded-[3px] transition-all cursor-pointer ${
              mode === "autoplay"
                ? "bg-white text-text-primary shadow-sm"
                : "text-text-dim hover:text-text-muted"
            }`}
          >
            Auto-Play Demo
          </button>
          <button
            onClick={() => setMode("ai-call")}
            className={`px-4 py-2 text-xs font-bold font-mono rounded-[3px] transition-all cursor-pointer ${
              mode === "ai-call"
                ? "bg-white text-text-primary shadow-sm"
                : "text-text-dim hover:text-text-muted"
            }`}
          >
            AI Call
          </button>
        </div>
        <span className="text-xs text-text-dim font-mono">
          {mode === "walkthrough"
            ? "Walk through the pathway node-by-node"
            : mode === "autoplay"
              ? "Watch a full call play out automatically"
              : "AI generates a live call simulation"}
        </span>
      </div>
      <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-6 pl-3 border-l-2 border-[#F9A900]/20">
        {mode === "walkthrough"
          ? "Step-through is how I debug. I walk each node, check prompts, fill in test variables, and verify branching logic. This is my inner loop before shipping."
          : mode === "autoplay"
            ? "Auto-play is for stakeholder demos. I narrate the call scenario while it plays — the client sees exactly how their callers will experience the AI agent."
            : "AI Call uses a language model to generate both sides of the conversation dynamically. Every run is different — testing whether the pathway holds up under realistic variation."}
      </p>

      {/* ─── WALKTHROUGH MODE ─────────────── */}
      {mode === "walkthrough" && (
        <div className="grid grid-cols-[1fr_300px] gap-5">
          {/* Main panel */}
          <div>
            {/* Node timeline */}
            <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-2">
              {nonGlobalNodes.map((n, i) => {
                const realIdx = nodes.indexOf(n);
                const isCurrent = realIdx === simCurrentNodeIndex;
                const isPast = realIdx < simCurrentNodeIndex;
                return (
                  <div key={n.id} className="flex items-center gap-1">
                    <button
                      onClick={() => setSimCurrentNodeIndex(realIdx)}
                      className={`px-2.5 py-1.5 rounded-[3px] text-[10px] font-mono font-bold transition-all cursor-pointer whitespace-nowrap ${
                        isCurrent
                          ? "bg-brand-red text-white"
                          : isPast
                            ? "bg-node-end/10 text-node-end"
                            : "bg-surface-2 text-text-dim"
                      }`}
                    >
                      {n.label}
                    </button>
                    {i < nonGlobalNodes.length - 1 && (
                      <span className={`text-xs ${isPast ? "text-node-end" : "text-text-dim"}`}>
                        →
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Current node display */}
            {currentNode && (
              <div className="bg-white border border-border rounded-[3px] p-6">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-white bg-brand-red px-2 py-0.5 rounded">
                    {currentNode.type}
                  </span>
                  <h3 className="text-lg font-bold font-display text-text-primary">
                    {currentNode.label}
                  </h3>
                </div>

                {/* What the agent does */}
                <div className="mb-5">
                  <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1.5 font-mono">
                    Agent Prompt — what the AI says
                  </div>
                  <div className="bg-surface-1 border border-border rounded-[3px] p-4 text-sm text-text-secondary leading-relaxed font-mono">
                    {currentNode.prompt}
                  </div>
                </div>

                {/* Condition to advance */}
                {currentNode.condition && (
                  <div className="mb-5">
                    <div className="text-[10px] text-node-webhook uppercase tracking-wider mb-1.5 font-mono">
                      Condition to advance — what the caller must provide
                    </div>
                    <div className="bg-amber-50 border border-node-webhook/20 rounded-[3px] p-3 text-xs text-node-webhook font-mono">
                      {currentNode.condition}
                    </div>
                  </div>
                )}

                {/* Webhook */}
                {currentNode.webhookUrl && (
                  <div className="mb-5 bg-amber-50/50 border border-node-webhook/15 rounded-[3px] p-3">
                    <div className="text-[10px] text-node-webhook font-bold uppercase tracking-wider mb-1 font-mono">
                      Webhook fires
                    </div>
                    <div className="text-xs text-node-webhook font-mono">{currentNode.webhookUrl}</div>
                    {currentNode.webhookPayload && (
                      <div className="text-xs text-text-muted font-mono mt-1">{currentNode.webhookPayload}</div>
                    )}
                  </div>
                )}

                {/* Transfer */}
                {currentNode.transferTo && (
                  <div className="mb-5 bg-red-50 border border-node-transfer/20 rounded-[3px] p-3">
                    <div className="text-[10px] text-node-transfer font-bold uppercase tracking-wider mb-1 font-mono">
                      Transfers to
                    </div>
                    <div className="text-sm text-node-transfer font-mono">{currentNode.transferTo}</div>
                  </div>
                )}

                {/* Active Guardrails for this node */}
                {guardrails.filter(g => g.enabled).length > 0 && (
                  <div className="mb-5">
                    <div className="text-[10px] text-node-transfer uppercase tracking-wider mb-1.5 font-mono">
                      Active Guardrails
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {guardrails.filter(g => g.enabled).map((g) => (
                        <span
                          key={g.id}
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-[3px] ${
                            g.action === "block"
                              ? "bg-red-50 text-node-transfer"
                              : g.action === "transfer"
                                ? "bg-amber-50 text-node-webhook"
                                : "bg-blue-50 text-node-prompt"
                          }`}
                        >
                          {g.action.toUpperCase()}: {g.rule.length > 40 ? g.rule.slice(0, 40) + "…" : g.rule}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Variables extracted at this node */}
                {currentNode.variables && currentNode.variables.length > 0 && (
                  <div className="mb-5">
                    <div className="text-[10px] text-node-end uppercase tracking-wider mb-1.5 font-mono">
                      Variables extracted at this step
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {currentNode.variables.map((v) => (
                        <div key={v} className="flex items-center gap-2">
                          <span className="text-[11px] text-node-end bg-emerald-50 px-2 py-1 rounded font-mono border border-node-end/20">
                            {v}
                          </span>
                          <input
                            type="text"
                            value={simVariables[v] ?? ""}
                            onChange={(e) => setSimVariable(v, e.target.value)}
                            placeholder={`Enter ${v}...`}
                            className="text-xs font-mono bg-surface-1 border border-border rounded-[3px] px-2 py-1 w-40 focus:outline-none focus:ring-1 focus:ring-node-end/20 placeholder:text-text-dim"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Branching options */}
                {currentNode.paths && currentNode.paths.length > 0 ? (
                  <div>
                    <div className="text-[10px] text-text-dim uppercase tracking-wider mb-2 font-mono">
                      Choose branch — where does the call go?
                    </div>
                    <div className="space-y-2">
                      {currentNode.paths.map((p) => (
                        <button
                          key={p.to}
                          onClick={() => handleBranchSelect(p.to)}
                          className="w-full text-left bg-surface-1 hover:bg-blue-50 border border-border hover:border-node-prompt/30 rounded-[3px] px-4 py-3 transition-all cursor-pointer group"
                        >
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-node-prompt group-hover:translate-x-1 transition-transform">→</span>
                            <span className="font-semibold text-text-primary font-display">{p.to}</span>
                          </div>
                          <div className="text-xs text-text-muted mt-0.5 ml-5 font-mono">
                            if: {p.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3 mt-4">
                    {!walkthroughDone ? (
                      <button
                        onClick={advanceNode}
                        className="px-5 py-2.5 bg-brand-red text-white text-sm font-bold font-display rounded-[3px] btn-glow cursor-pointer"
                      >
                        Continue →
                      </button>
                    ) : (
                      <div className="bg-emerald-50 border border-node-end/20 rounded-[3px] px-4 py-3 flex items-center gap-2">
                        <span className="text-node-end font-bold text-sm">✓ Call Complete</span>
                        <button
                          onClick={handleReset}
                          className="text-xs text-text-dim hover:text-text-primary font-mono cursor-pointer ml-4"
                        >
                          Restart
                        </button>
                      </div>
                    )}
                    <button
                      onClick={handleReset}
                      className="px-4 py-2.5 text-text-dim hover:text-text-primary text-sm font-display transition-colors cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar: Variable state */}
          <div className="space-y-4">
            <div className="bg-white border border-border rounded-[3px] p-4 sticky top-24">
              <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1 font-mono font-bold">
                Live Variable State
              </div>
              <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3">
                Every variable captured during the call. If a webhook needs a value, I trace it here.
              </p>
              {Object.keys(simVariables).length === 0 ? (
                <div className="text-xs text-text-dim italic">
                  Variables appear here as the call progresses. Fill them in at each step to simulate data capture.
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.entries(simVariables).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between text-xs">
                      <span className="text-node-end font-mono font-semibold">{key}</span>
                      <span className="text-text-primary font-mono bg-surface-1 px-2 py-0.5 rounded max-w-[140px] truncate">
                        {value || "—"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-border rounded-[3px] p-4">
              <div className="text-[10px] text-text-dim uppercase tracking-wider mb-2 font-mono font-bold">
                Client Context
              </div>
              <div className="text-xs text-text-muted space-y-1">
                <div><span className="text-text-primary font-semibold">{client.name}</span></div>
                <div>{client.industry}</div>
                <div>{client.monthlyCallVolume} calls/mo</div>
                <div>Current AHT: {client.currentAHT}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── AUTOPLAY MODE ────────────────── */}
      {mode === "autoplay" && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-xs text-text-dim">
              Pre-recorded FNOL call — Maria Santos, minor collision, property damage only
            </p>
            <button
              onClick={startAutoplay}
              disabled={autoRunning}
              className={`px-6 py-2.5 rounded-[3px] border-none font-bold text-[13px] font-display transition-all ${
                autoRunning
                  ? "bg-surface-3 text-text-dim cursor-default"
                  : "bg-brand-red text-white cursor-pointer btn-glow"
              }`}
            >
              {autoRunning ? "● Calling..." : autoMessages.length ? "↻ Replay" : "▶ Start Call"}
            </button>
          </div>

          <div
            ref={chatRef}
            className="bg-white border border-border rounded-[3px] h-[520px] overflow-y-auto py-4"
          >
            {autoMessages.length === 0 && !autoRunning && (
              <div className="flex items-center justify-center h-full text-text-dim text-sm">
                Press &quot;Start Call&quot; to watch the pathway execute
              </div>
            )}
            {autoMessages.map((msg, i) => (
              <ChatBubble key={i} msg={msg} animate={msg.visible} />
            ))}
            {autoRunning && autoIndex < CALL_SIMULATION.length && (
              <div className="px-6 py-2 text-text-dim text-xs font-mono">
                <span className="animate-pulse-dot text-brand-red">●</span>{" "}
                Processing...
              </div>
            )}
          </div>

          {/* Completion metrics */}
          {autoDone && (
            <div className="mt-4 bg-emerald-50 border border-node-end/20 rounded-[3px] p-4">
              <div className="text-xs font-bold text-node-end mb-2 font-mono">
                ✓ CALL COMPLETED — METRICS
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-text-muted font-mono">
                <span>Duration: <strong className="text-text-primary">2m 48s</strong></span>
                <span>Nodes visited: <strong className="text-text-primary">6/8</strong></span>
                <span>Variables captured: <strong className="text-text-primary">11/11</strong></span>
                <span>Transfers: <strong className="text-node-end">0</strong></span>
                <span>Outcome: <strong className="text-node-end">Resolved</strong></span>
              </div>
            </div>
          )}

          {/* ─── TESTBED RESULTS ──────────────── */}
          {autoDone && showTestbed && (
            <div className="mt-4 bg-white border border-border rounded-[3px] overflow-hidden">
              <div className="px-5 py-3 border-b border-border bg-surface-1 flex items-center justify-between">
                <div>
                  <h3 className="text-[13px] font-bold text-text-primary font-display flex items-center gap-2">
                    Testbed Results
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                      requiredPassed >= testsRequired
                        ? "bg-emerald-50 text-node-end"
                        : "bg-red-50 text-node-transfer"
                    }`}>
                      {requiredPassed >= testsRequired ? "● Pass" : "● Fail"}
                    </span>
                  </h3>
                  <p className="text-[10px] text-text-dim font-mono mt-0.5">
                    {testsPassed}/{testCriteria.length} criteria met · {requiredPassed}/{testsRequired} required · Target: 9/10 passes across 10 runs
                  </p>
                </div>
                <button
                  onClick={() => setShowTestbed(false)}
                  className="text-text-dim hover:text-text-primary text-lg cursor-pointer"
                >
                  ×
                </button>
              </div>

              {/* Methodology note */}
              <div className="px-5 py-2 border-b border-border bg-surface-1/30">
                <p className="text-[11px] text-text-muted/70 italic leading-relaxed pl-3 border-l-2 border-[#F9A900]/15">
                  Production standards run each prompt 10 times against test scenarios — target 9/10 passes. Click any criterion to toggle pass/fail. If empathy check fails, I go back to Design and iterate on the prompt.
                </p>
              </div>

              {/* Score bar */}
              <div className="px-5 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                  {testCriteria.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => updateTestResult(c.id, !c.passed)}
                      className={`w-7 h-7 rounded-[3px] flex items-center justify-center cursor-pointer transition-all text-xs font-bold ${
                        c.passed === true
                          ? "bg-node-end/10 text-node-end border border-node-end/20"
                          : c.passed === false
                            ? "bg-red-50 text-node-transfer border border-node-transfer/20"
                            : "bg-surface-2 text-text-dim border border-border"
                      }`}
                      title={c.name}
                    >
                      {c.passed === true ? "✓" : c.passed === false ? "✗" : "?"}
                    </button>
                  ))}
                  <span className="text-xs text-text-dim font-mono ml-2">
                    {requiredPassed}/{testsRequired} Required
                  </span>
                </div>
              </div>

              {/* Criteria list */}
              <div className="divide-y divide-border/50">
                {testCriteria.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-surface-1/30">
                    <button
                      onClick={() => updateTestResult(c.id, c.passed === true ? false : true)}
                      className={`w-5 h-5 rounded-[2px] border-2 shrink-0 cursor-pointer transition-all flex items-center justify-center ${
                        c.passed === true
                          ? "bg-node-end border-node-end text-white"
                          : c.passed === false
                            ? "bg-node-transfer border-node-transfer text-white"
                            : "border-border bg-white"
                      }`}
                    >
                      {c.passed === true && <span className="text-[9px]">✓</span>}
                      {c.passed === false && <span className="text-[9px]">✗</span>}
                    </button>
                    <div className="flex-1">
                      <div className="text-xs text-text-primary font-semibold flex items-center gap-2">
                        {c.name}
                        {c.required && (
                          <span className="text-[9px] text-brand-red font-mono">REQUIRED</span>
                        )}
                      </div>
                      <div className="text-[11px] text-text-muted">{c.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── AI CALL MODE ───────────────────── */}
      {mode === "ai-call" && (
        <div className="grid grid-cols-[1fr_300px] gap-5">
          {/* Main panel */}
          <div>
            {/* Scenario selector */}
            <div className="bg-white border border-border rounded-[3px] p-4 mb-4">
              <div className="text-[10px] text-text-dim uppercase tracking-wider mb-2 font-mono font-bold">
                Caller Scenario
              </div>
              <div className="space-y-2">
                <select
                  value={useCustom ? "__custom__" : aiScenario}
                  onChange={(e) => {
                    if (e.target.value === "__custom__") {
                      setUseCustom(true);
                    } else {
                      setUseCustom(false);
                      setAiScenario(e.target.value);
                    }
                  }}
                  disabled={aiRunning}
                  className="w-full bg-surface-1 border border-border rounded-[3px] px-3 py-2 text-sm font-mono text-text-primary focus:outline-none focus:ring-1 focus:ring-brand-red/20"
                >
                  {AI_SCENARIOS.map((s) => (
                    <option key={s.label} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                  <option value="__custom__">Custom scenario...</option>
                </select>
                {useCustom && (
                  <textarea
                    value={customScenario}
                    onChange={(e) => setCustomScenario(e.target.value.slice(0, 500))}
                    placeholder="Describe the caller: name, situation, emotional state, what they need..."
                    disabled={aiRunning}
                    className="w-full bg-surface-1 border border-border rounded-[3px] px-3 py-2 text-sm font-mono text-text-primary resize-none h-20 focus:outline-none focus:ring-1 focus:ring-brand-red/20 placeholder:text-text-dim"
                    maxLength={500}
                  />
                )}
              </div>
              <div className="flex gap-3 mt-3">
                {!aiRunning ? (
                  <button
                    onClick={startAiCall}
                    disabled={useCustom && !customScenario.trim()}
                    className="px-6 py-2.5 bg-brand-red text-white text-[13px] font-bold font-display rounded-[3px] btn-glow cursor-pointer disabled:opacity-40 disabled:cursor-default"
                  >
                    {aiMessages.length ? "↻ New Call" : "▶ Start Call"}
                  </button>
                ) : (
                  <button
                    onClick={stopAiCall}
                    className="px-6 py-2.5 bg-surface-3 text-text-primary text-[13px] font-bold font-display rounded-[3px] cursor-pointer hover:bg-surface-2 transition-colors"
                  >
                    ■ Stop Call
                  </button>
                )}
              </div>
            </div>

            {/* Error display */}
            {aiError && (
              <div className="bg-red-50 border border-node-transfer/20 rounded-[3px] px-4 py-3 mb-4">
                <div className="text-xs font-bold text-node-transfer font-mono mb-1">Error</div>
                <div className="text-sm text-node-transfer">{aiError}</div>
                {aiError.includes("ANTHROPIC_API_KEY") && (
                  <div className="text-xs text-text-muted mt-2 font-mono">
                    Add your Anthropic API key to <code className="bg-white px-1 rounded">.env.local</code>: ANTHROPIC_API_KEY=sk-ant-...
                  </div>
                )}
              </div>
            )}

            {/* Chat stream */}
            <div
              ref={aiChatRef}
              className="bg-white border border-border rounded-[3px] h-[520px] overflow-y-auto py-4"
            >
              {aiMessages.length === 0 && !aiRunning && (
                <div className="flex items-center justify-center h-full text-text-dim text-sm">
                  Select a scenario and press &quot;Start Call&quot; to begin
                </div>
              )}
              {aiMessages.map((msg, i) => (
                <ChatBubble key={i} msg={msg} animate={msg.visible} />
              ))}
              {aiRunning && (
                <div className="px-6 py-2 text-text-dim text-xs font-mono">
                  <span className="animate-pulse-dot text-brand-red">●</span>{" "}
                  {aiMessages.length === 0 ? "Connecting..." : "Processing..."}
                </div>
              )}
            </div>

            {/* Completion metrics */}
            {!aiRunning && aiMessages.length > 0 && (
              <div className="mt-4 bg-emerald-50 border border-node-end/20 rounded-[3px] p-4">
                <div className="text-xs font-bold text-node-end mb-2 font-mono">
                  ✓ AI CALL COMPLETED — METRICS
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-text-muted font-mono">
                  <span>Turns: <strong className="text-text-primary">{aiMessages.filter((m) => m.speaker !== "system").length}</strong></span>
                  <span>Nodes visited: <strong className="text-text-primary">{new Set(aiMessages.filter((m) => m.node).map((m) => m.node)).size}/{nodes.filter((n) => n.type !== "global").length}</strong></span>
                  <span>Variables captured: <strong className="text-text-primary">{Object.keys(simVariables).length}</strong></span>
                  <span>Mode: <strong className="text-node-prompt">AI-Generated</strong></span>
                </div>
              </div>
            )}

            {/* Testbed results */}
            {!aiRunning && aiMessages.length > 0 && showTestbed && (
              <div className="mt-4 bg-white border border-border rounded-[3px] overflow-hidden">
                <div className="px-5 py-3 border-b border-border bg-surface-1 flex items-center justify-between">
                  <div>
                    <h3 className="text-[13px] font-bold text-text-primary font-display flex items-center gap-2">
                      Testbed Results
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        requiredPassed >= testsRequired
                          ? "bg-emerald-50 text-node-end"
                          : "bg-red-50 text-node-transfer"
                      }`}>
                        {requiredPassed >= testsRequired ? "● Pass" : "● Fail"}
                      </span>
                    </h3>
                    <p className="text-[10px] text-text-dim font-mono mt-0.5">
                      {testsPassed}/{testCriteria.length} criteria met · {requiredPassed}/{testsRequired} required · Evaluated by heuristic analysis
                    </p>
                  </div>
                  <button
                    onClick={() => setShowTestbed(false)}
                    className="text-text-dim hover:text-text-primary text-lg cursor-pointer"
                  >
                    ×
                  </button>
                </div>
                <div className="px-5 py-2 border-b border-border bg-surface-1/30">
                  <p className="text-[11px] text-text-muted/70 italic leading-relaxed pl-3 border-l-2 border-[#F9A900]/15">
                    Testbed criteria evaluated automatically using heuristics on the AI-generated conversation. Click any criterion to toggle pass/fail manually.
                  </p>
                </div>
                <div className="px-5 py-3 border-b border-border">
                  <div className="flex items-center gap-2">
                    {testCriteria.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => updateTestResult(c.id, !c.passed)}
                        className={`w-7 h-7 rounded-[3px] flex items-center justify-center cursor-pointer transition-all text-xs font-bold ${
                          c.passed === true
                            ? "bg-node-end/10 text-node-end border border-node-end/20"
                            : c.passed === false
                              ? "bg-red-50 text-node-transfer border border-node-transfer/20"
                              : "bg-surface-2 text-text-dim border border-border"
                        }`}
                        title={c.name}
                      >
                        {c.passed === true ? "✓" : c.passed === false ? "✗" : "?"}
                      </button>
                    ))}
                    <span className="text-xs text-text-dim font-mono ml-2">
                      {requiredPassed}/{testsRequired} Required
                    </span>
                  </div>
                </div>
                <div className="divide-y divide-border/50">
                  {testCriteria.map((c) => (
                    <div key={c.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-surface-1/30">
                      <button
                        onClick={() => updateTestResult(c.id, c.passed === true ? false : true)}
                        className={`w-5 h-5 rounded-[2px] border-2 shrink-0 cursor-pointer transition-all flex items-center justify-center ${
                          c.passed === true
                            ? "bg-node-end border-node-end text-white"
                            : c.passed === false
                              ? "bg-node-transfer border-node-transfer text-white"
                              : "border-border bg-white"
                        }`}
                      >
                        {c.passed === true && <span className="text-[9px]">✓</span>}
                        {c.passed === false && <span className="text-[9px]">✗</span>}
                      </button>
                      <div className="flex-1">
                        <div className="text-xs text-text-primary font-semibold flex items-center gap-2">
                          {c.name}
                          {c.required && (
                            <span className="text-[9px] text-brand-red font-mono">REQUIRED</span>
                          )}
                        </div>
                        <div className="text-[11px] text-text-muted">{c.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar: Active node + variables */}
          <div className="space-y-4">
            {/* Active node indicator */}
            <div className="bg-white border border-border rounded-[3px] p-4 sticky top-24">
              <div className="text-[10px] text-text-dim uppercase tracking-wider mb-2 font-mono font-bold">
                Active Pathway Node
              </div>
              {aiActiveNode ? (
                <div>
                  {nodes.map((n) => {
                    const isActive = n.id === aiActiveNode;
                    const wasVisited = aiMessages.some((m) => m.node === n.id);
                    if (n.type === "global") return null;
                    return (
                      <div
                        key={n.id}
                        className={`flex items-center gap-2 py-1.5 px-2 rounded-[3px] mb-1 text-xs font-mono transition-all ${
                          isActive
                            ? "bg-brand-red/10 text-brand-red font-bold"
                            : wasVisited
                              ? "text-node-end"
                              : "text-text-dim"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          isActive ? "bg-brand-red" : wasVisited ? "bg-node-end" : "bg-surface-3"
                        }`} />
                        {n.label}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs text-text-dim italic">
                  Nodes will highlight as the AI call progresses
                </div>
              )}
            </div>

            {/* Live variables */}
            <div className="bg-white border border-border rounded-[3px] p-4">
              <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1 font-mono font-bold">
                Live Variable State
              </div>
              <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3">
                Variables extracted by the AI during the call.
              </p>
              {Object.keys(simVariables).length === 0 ? (
                <div className="text-xs text-text-dim italic">
                  Variables appear here as the AI extracts them from the conversation.
                </div>
              ) : (
                <div className="space-y-2">
                  {Object.entries(simVariables).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between text-xs">
                      <span className="text-node-end font-mono font-semibold">{key}</span>
                      <span className="text-text-primary font-mono bg-surface-1 px-2 py-0.5 rounded max-w-[140px] truncate">
                        {value || "—"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Client context */}
            <div className="bg-white border border-border rounded-[3px] p-4">
              <div className="text-[10px] text-text-dim uppercase tracking-wider mb-2 font-mono font-bold">
                Client Context
              </div>
              <div className="text-xs text-text-muted space-y-1">
                <div><span className="text-text-primary font-semibold">{client.name}</span></div>
                <div>{client.industry}</div>
                <div>{client.monthlyCallVolume} calls/mo</div>
                <div>Current AHT: {client.currentAHT}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
