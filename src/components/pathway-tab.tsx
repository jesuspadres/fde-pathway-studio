"use client";

import { useState } from "react";
import { useEngagement } from "@/context/engagement-context";
import NodeCard from "./node-card";
import NodeEditor from "./node-editor";
import type { PathwayNode, NodeType, GuardrailAction, GuardrailType } from "@/types";

const VOICES = ["Christie", "Valentine", "Allan", "Alley", "Carl", "Josh", "Soulja"];
const LANGUAGES = ["English (US)", "English (UK)", "Spanish", "French", "German", "Portuguese"];
const BG_NOISE = ["None", "Office", "Cafe", "Call Center"];

export default function PathwayTab() {
  const {
    nodes, addNode, removeNode, client,
    persona, updatePersona,
    globalPrompt, setGlobalPrompt,
    guardrails, updateGuardrail, addGuardrail, removeGuardrail,
  } = useEngagement();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingGlobal, setEditingGlobal] = useState(false);
  const [newGuardrailRule, setNewGuardrailRule] = useState("");
  const [showPersona, setShowPersona] = useState(true);
  const [showGuardrails, setShowGuardrails] = useState(true);

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? null;

  const allVariables = nodes.flatMap((n) =>
    (n.variables ?? []).map((v) => ({ variable: v, nodeId: n.id, nodeLabel: n.label }))
  );

  const handleAddNode = () => {
    const id = `node_${Date.now()}`;
    addNode({
      id,
      label: "New Node",
      type: "prompt" as NodeType,
      prompt: "Enter the agent prompt for this node...",
      variables: [],
    });
    setSelectedId(id);
  };

  const handleAddGuardrail = () => {
    if (!newGuardrailRule.trim()) return;
    addGuardrail(newGuardrailRule.trim());
    setNewGuardrailRule("");
  };

  return (
    <div>
      {/* Client context banner */}
      <div className="bg-brand-red/5 border border-brand-red/15 rounded-[3px] px-4 py-3 mb-6 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-brand-red font-bold uppercase tracking-wider font-mono">
            Active Engagement
          </span>
          <div className="text-sm font-semibold text-text-primary font-display">
            {client.name}
            <span className="text-text-dim font-normal ml-2 text-xs">
              {client.industry} · {client.monthlyCallVolume} calls/mo
            </span>
          </div>
        </div>
        <div className="text-[10px] text-text-dim font-mono">
          {nodes.length} nodes · {allVariables.length} variables · {guardrails.filter(g => g.enabled).length} guardrails
        </div>
      </div>

      {/* Two-column: Persona + Global Prompt */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-4 mb-6">
        {/* Persona Configuration */}
        <div className="bg-white border border-border rounded-[3px] p-4">
          <button
            onClick={() => setShowPersona(!showPersona)}
            className="flex items-center justify-between w-full mb-2 cursor-pointer"
          >
            <span className="text-[11px] text-brand-red font-bold uppercase tracking-wider font-mono">
              Persona
            </span>
            <span className="text-text-dim text-xs">{showPersona ? "−" : "+"}</span>
          </button>
          <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3 pl-3 border-l-2 border-brand-red/15">
            The platform runs 3 LLMs per call — navigational (routing), conversational (speech), and data extraction (variables). The persona shapes how the conversational LLM sounds.
          </p>
          {showPersona && (
            <div className="space-y-3">
              {/* Avatar + Name */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-red/10 border border-brand-red/20 flex items-center justify-center text-brand-red font-bold text-sm font-display shrink-0">
                  {persona.name.charAt(0)}
                </div>
                <div className="flex-1 space-y-1">
                  <input
                    type="text"
                    value={persona.name}
                    onChange={(e) => updatePersona({ name: e.target.value })}
                    className="w-full text-sm font-semibold text-text-primary bg-transparent border-b border-dashed border-border focus:border-brand-red focus:outline-none pb-0.5 font-display"
                  />
                  <input
                    type="text"
                    value={persona.role}
                    onChange={(e) => updatePersona({ role: e.target.value })}
                    className="w-full text-xs text-text-muted bg-transparent border-b border-dashed border-transparent hover:border-border focus:border-brand-red focus:outline-none pb-0.5 font-mono"
                    placeholder="Role description"
                  />
                </div>
              </div>

              {/* Voice */}
              <div>
                <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1 font-mono">Voice</div>
                <div className="flex flex-wrap gap-1.5">
                  {VOICES.map((v) => (
                    <button
                      key={v}
                      onClick={() => updatePersona({ voice: v })}
                      className={`text-[10px] font-mono px-2 py-1 rounded-[3px] cursor-pointer transition-all ${
                        persona.voice === v
                          ? "bg-brand-red text-white"
                          : "bg-surface-1 text-text-dim hover:text-text-muted"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Language + BG Noise */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1 font-mono">Language</div>
                  <select
                    value={persona.language}
                    onChange={(e) => updatePersona({ language: e.target.value })}
                    className="w-full bg-surface-1 border border-border rounded-[3px] px-2 py-1.5 text-xs font-mono focus:outline-none"
                  >
                    {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1 font-mono">Background</div>
                  <select
                    value={persona.backgroundNoise}
                    onChange={(e) => updatePersona({ backgroundNoise: e.target.value })}
                    className="w-full bg-surface-1 border border-border rounded-[3px] px-2 py-1.5 text-xs font-mono focus:outline-none"
                  >
                    {BG_NOISE.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Global Prompt — editable */}
        <div className="bg-violet-50/60 border border-node-global/15 rounded-[3px] p-4">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-node-global font-bold uppercase tracking-wider font-mono">
              Global Prompt · Applied to all nodes
            </span>
            <button
              onClick={() => setEditingGlobal(!editingGlobal)}
              className="text-[11px] text-node-global hover:text-node-global/80 font-mono cursor-pointer"
            >
              {editingGlobal ? "Done" : "Edit"}
            </button>
          </div>
          <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-2 pl-3 border-l-2 border-node-global/15">
            Sets the tone across every node. Best practice: keep under 2,000 characters, use positive framing — tell the agent what to do, not what not to do.
          </p>
          {editingGlobal ? (
            <textarea
              value={globalPrompt}
              onChange={(e) => setGlobalPrompt(e.target.value)}
              rows={5}
              className="w-full bg-white border border-node-global/20 rounded-[3px] p-3 text-xs text-text-secondary leading-relaxed font-mono resize-y focus:outline-none focus:ring-2 focus:ring-node-global/30"
            />
          ) : (
            <div className="text-xs text-text-secondary leading-relaxed font-mono">
              {globalPrompt}
            </div>
          )}
        </div>
      </div>

      {/* Guardrails — Compliance & Safety Rules */}
      <div className="bg-white border border-border rounded-[3px] p-4 mb-6">
        <button
          onClick={() => setShowGuardrails(!showGuardrails)}
          className="flex items-center justify-between w-full cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-node-transfer font-bold uppercase tracking-wider font-mono">
              Guardrails · Compliance & Safety
            </span>
            <span className="text-[10px] text-text-dim font-mono">
              {guardrails.filter(g => g.enabled).length}/{guardrails.length} active
            </span>
          </div>
          <span className="text-text-dim text-xs">{showGuardrails ? "−" : "+"}</span>
        </button>
        <p className="text-[11px] text-text-muted/70 italic leading-relaxed mt-2 pl-3 border-l-2 border-node-transfer/15">
          Enterprise clients need safety rails. <strong className="not-italic text-text-muted">Forbid</strong> rules monitor continuously (e.g., never give legal advice). <strong className="not-italic text-text-muted">Require</strong> rules are timed checks (e.g., disclose AI within 30s). Actions: block, warn, or warm transfer.
        </p>
        {showGuardrails && (
          <div className="mt-3 space-y-1.5">
            {guardrails.map((g) => (
              <div
                key={g.id}
                className={`flex items-center gap-2 group rounded-[3px] px-3 py-2 transition-all ${
                  g.enabled ? "bg-surface-1" : "bg-surface-1/50 opacity-60"
                }`}
              >
                <button
                  onClick={() => updateGuardrail(g.id, { enabled: !g.enabled })}
                  className={`w-4 h-4 rounded-[2px] border-2 shrink-0 cursor-pointer transition-all flex items-center justify-center ${
                    g.enabled
                      ? "bg-node-transfer border-node-transfer text-white"
                      : "border-border bg-white"
                  }`}
                >
                  {g.enabled && <span className="text-[8px] leading-none">✓</span>}
                </button>
                <button
                  onClick={() => updateGuardrail(g.id, { type: g.type === "forbid" ? "require" : "forbid" })}
                  className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded cursor-pointer transition-all shrink-0 ${
                    g.type === "forbid"
                      ? "bg-red-100 text-node-transfer"
                      : "bg-blue-100 text-node-prompt"
                  }`}
                  title={g.type === "forbid" ? "Forbid: continuous monitoring" : "Require: timed check"}
                >
                  {g.type === "forbid" ? "FORBID" : "REQUIRE"}
                </button>
                <span className="text-xs text-text-secondary flex-1">{g.rule}</span>
                <select
                  value={g.action}
                  onChange={(e) => updateGuardrail(g.id, { action: e.target.value as GuardrailAction })}
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-[3px] border cursor-pointer focus:outline-none ${
                    g.action === "block"
                      ? "bg-red-50 text-node-transfer border-node-transfer/20"
                      : g.action === "transfer"
                        ? "bg-amber-50 text-node-webhook border-node-webhook/20"
                        : "bg-blue-50 text-node-prompt border-node-prompt/20"
                  }`}
                >
                  <option value="warn">WARN</option>
                  <option value="block">BLOCK</option>
                  <option value="transfer">TRANSFER</option>
                </select>
                <button
                  onClick={() => removeGuardrail(g.id)}
                  className="text-text-dim hover:text-node-transfer text-xs opacity-0 group-hover:opacity-100 cursor-pointer transition-all"
                >
                  ×
                </button>
              </div>
            ))}
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={newGuardrailRule}
                onChange={(e) => setNewGuardrailRule(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddGuardrail()}
                placeholder="Add a guardrail rule..."
                className="flex-1 bg-surface-1 border border-border rounded-[3px] px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-node-transfer/20 placeholder:text-text-dim"
              />
              <button
                onClick={handleAddGuardrail}
                className="px-3 py-2 text-xs font-bold text-node-transfer hover:bg-red-50 rounded-[3px] cursor-pointer font-mono transition-colors"
              >
                + Add
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main layout: node list + editor */}
      <div className={`grid gap-5 ${selectedNode ? "grid-cols-[1fr_1.1fr]" : "grid-cols-1"}`}>
        {/* Node list */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-text-dim font-bold uppercase tracking-wider font-mono">
              Conversational Nodes · Click to edit
            </span>
            <button
              onClick={handleAddNode}
              className="text-[11px] font-bold text-node-prompt hover:text-node-prompt/80 font-mono cursor-pointer flex items-center gap-1"
            >
              <span className="text-base leading-none">+</span> Add Node
            </button>
          </div>
          <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3 pl-3 border-l-2 border-text-dim/15">
            Each node is a step in the call. The navigational LLM decides when to advance based on conditions — not timers. I design explicit branching logic so every path is auditable and testable.
          </p>

          {/* Node list with visual connectors */}
          <div className="flex flex-col">
            {nodes.map((n, i) => (
              <div key={n.id}>
                <NodeCard
                  node={n}
                  selected={selectedId === n.id}
                  onClick={() => setSelectedId(selectedId === n.id ? null : n.id)}
                />
                {/* Connector arrow between nodes */}
                {i < nodes.length - 1 && nodes[i + 1].type !== "global" && n.type !== "global" && (
                  <div className="flex items-center justify-center py-1">
                    <div className="flex flex-col items-center">
                      <div className="w-px h-3 bg-border-accent" />
                      {n.paths && n.paths.length > 0 ? (
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] text-node-prompt font-mono bg-blue-50 px-1.5 rounded">
                            {n.paths.length} branch{n.paths.length > 1 ? "es" : ""}
                          </span>
                        </div>
                      ) : (
                        <span className="text-text-dim text-[10px]">↓</span>
                      )}
                      <div className="w-px h-3 bg-border-accent" />
                    </div>
                  </div>
                )}
                {/* Global node separator */}
                {i < nodes.length - 1 && (nodes[i + 1].type === "global" || n.type === "global") && n.type !== "global" && (
                  <div className="border-t border-dashed border-node-global/20 my-3" />
                )}
              </div>
            ))}
          </div>

          {/* Variable tracker */}
          {allVariables.length > 0 && (
            <div className="mt-6 bg-emerald-50/60 border border-node-end/15 rounded-[3px] p-4">
              <div className="text-[11px] text-node-end font-bold uppercase tracking-wider mb-1 font-mono">
                Variable Flow · {allVariables.length} total across pathway
              </div>
              <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-2 pl-3 border-l-2 border-node-end/15">
                The data extraction LLM captures variables in real time. If a webhook needs policy_number, I trace exactly which node collects it. Built-in variables like {'{{lastUserMessage}}'}, {'{{now_utc}}'}, {'{{call_id}}'} are always available.
              </p>
              <div className="space-y-1">
                {allVariables.map(({ variable, nodeLabel }, i) => (
                  <div key={`${variable}-${i}`} className="flex items-center gap-2 text-xs">
                    <span className="text-node-end font-mono font-semibold">
                      {`{{${variable}}}`}
                    </span>
                    <span className="text-text-dim">←</span>
                    <span className="text-text-muted">{nodeLabel}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Node editor panel */}
        {selectedNode && (
          <NodeEditor
            node={selectedNode}
            onClose={() => setSelectedId(null)}
            onDelete={() => {
              removeNode(selectedNode.id);
              setSelectedId(null);
            }}
          />
        )}
      </div>
    </div>
  );
}
