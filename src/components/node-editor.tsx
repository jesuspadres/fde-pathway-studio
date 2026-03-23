"use client";

import { useState } from "react";
import { useEngagement } from "@/context/engagement-context";
import type { PathwayNode, NodeType } from "@/types";

const NODE_TYPES: { value: NodeType; label: string; color: string }[] = [
  { value: "prompt", label: "Prompt", color: "text-node-prompt" },
  { value: "webhook", label: "Webhook", color: "text-node-webhook" },
  { value: "transfer", label: "Transfer", color: "text-node-transfer" },
  { value: "end", label: "End", color: "text-node-end" },
  { value: "global", label: "Global", color: "text-node-global" },
];

export default function NodeEditor({
  node,
  onClose,
  onDelete,
}: {
  node: PathwayNode;
  onClose: () => void;
  onDelete: () => void;
}) {
  const { updateNode } = useEngagement();
  const [newVar, setNewVar] = useState("");
  const [newPathTo, setNewPathTo] = useState("");
  const [newPathLabel, setNewPathLabel] = useState("");

  const update = (patch: Partial<PathwayNode>) => updateNode(node.id, patch);

  const addVariable = () => {
    if (!newVar.trim()) return;
    update({ variables: [...(node.variables ?? []), newVar.trim()] });
    setNewVar("");
  };

  const removeVariable = (index: number) => {
    update({ variables: (node.variables ?? []).filter((_, i) => i !== index) });
  };

  const addPath = () => {
    if (!newPathTo.trim() || !newPathLabel.trim()) return;
    update({
      paths: [
        ...(node.paths ?? []),
        { to: newPathTo.trim(), label: newPathLabel.trim() },
      ],
    });
    setNewPathTo("");
    setNewPathLabel("");
  };

  const removePath = (index: number) => {
    update({ paths: (node.paths ?? []).filter((_, i) => i !== index) });
  };

  return (
    <div className="bg-white border border-border rounded-[3px] p-5 sticky top-24 self-start shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 mr-4">
          <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1 font-mono">
            Node Label
          </div>
          <input
            type="text"
            value={node.label}
            onChange={(e) => update({ label: e.target.value })}
            className="w-full text-base font-bold font-display text-text-primary bg-transparent border-b border-dashed border-border focus:border-node-prompt focus:outline-none pb-1"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={onDelete}
            className="text-[10px] text-node-transfer hover:text-red-700 font-mono cursor-pointer px-2 py-1 rounded hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
          <button
            onClick={onClose}
            className="text-text-dim hover:text-text-primary text-lg cursor-pointer transition-colors"
          >
            ×
          </button>
        </div>
      </div>

      {/* Node Type Selector */}
      <div className="mb-4">
        <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1.5 font-mono">
          Node Type
        </div>
        <div className="flex gap-1.5">
          {NODE_TYPES.map((t) => (
            <button
              key={t.value}
              onClick={() => update({ type: t.value })}
              className={`text-[10px] font-bold uppercase tracking-wider font-mono px-2.5 py-1 rounded cursor-pointer transition-all ${
                node.type === t.value
                  ? `${t.color} bg-surface-2 ring-1 ring-current/20`
                  : "text-text-dim hover:text-text-muted bg-surface-1"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Agent Prompt */}
      <div className="mb-4">
        <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1.5 font-mono">
          Agent Prompt
        </div>
        <textarea
          value={node.prompt}
          onChange={(e) => update({ prompt: e.target.value })}
          rows={4}
          className="w-full bg-surface-1 rounded-[3px] p-3 text-xs text-text-secondary leading-relaxed font-mono border border-border resize-y focus:outline-none focus:ring-2 focus:ring-node-prompt/20"
        />
      </div>

      {/* Condition */}
      <div className="mb-4">
        <div className="text-[10px] text-node-webhook uppercase tracking-wider mb-1.5 font-mono">
          Advance Condition
        </div>
        <input
          type="text"
          value={node.condition ?? ""}
          onChange={(e) => update({ condition: e.target.value || undefined })}
          placeholder="e.g., Caller provides name AND policy number"
          className="w-full bg-amber-50 rounded-[3px] p-2.5 text-xs text-node-webhook font-mono border border-node-webhook/20 focus:outline-none focus:ring-2 focus:ring-node-webhook/20 placeholder:text-node-webhook/40"
        />
      </div>

      {/* Webhook (if webhook type) */}
      {(node.type === "webhook" || node.type === "end") && (
        <div className="mb-4">
          <div className="text-[10px] text-node-webhook uppercase tracking-wider mb-1.5 font-mono">
            Webhook URL
          </div>
          <input
            type="text"
            value={node.webhookUrl ?? ""}
            onChange={(e) => update({ webhookUrl: e.target.value || undefined })}
            placeholder="POST /api/your-endpoint"
            className="w-full bg-surface-1 rounded-[3px] p-2.5 text-xs text-node-webhook font-mono border border-border mb-2 focus:outline-none focus:ring-2 focus:ring-node-webhook/20 placeholder:text-text-dim"
          />
          <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1.5 font-mono">
            Payload Template
          </div>
          <textarea
            value={node.webhookPayload ?? ""}
            onChange={(e) =>
              update({ webhookPayload: e.target.value || undefined })
            }
            rows={2}
            placeholder='{ "key": "{{variable_name}}" }'
            className="w-full bg-surface-1 rounded-[3px] p-2.5 text-xs text-text-muted font-mono border border-border resize-y focus:outline-none focus:ring-2 focus:ring-node-webhook/20 placeholder:text-text-dim"
          />
        </div>
      )}

      {/* Transfer (if transfer type) */}
      {node.type === "transfer" && (
        <div className="mb-4">
          <div className="text-[10px] text-node-transfer uppercase tracking-wider mb-1.5 font-mono">
            Transfer To
          </div>
          <input
            type="text"
            value={node.transferTo ?? ""}
            onChange={(e) => update({ transferTo: e.target.value || undefined })}
            placeholder="+1-555-EXTENSION"
            className="w-full bg-red-50 rounded-[3px] p-2.5 text-[13px] text-node-transfer font-mono border border-node-transfer/20 focus:outline-none focus:ring-2 focus:ring-node-transfer/20 placeholder:text-node-transfer/40"
          />
        </div>
      )}

      {/* Branching Paths */}
      <div className="mb-4">
        <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1.5 font-mono">
          Branching Paths
        </div>
        {(node.paths ?? []).map((p, i) => (
          <div
            key={i}
            className="bg-surface-1 rounded-[3px] px-3 py-2 mb-1 text-xs border border-border flex items-center gap-2"
          >
            <span className="text-node-prompt">→</span>
            <span className="text-node-prompt font-semibold">{p.to}</span>
            <span className="text-text-dim">if</span>
            <span className="text-text-muted font-mono flex-1">{p.label}</span>
            <button
              onClick={() => removePath(i)}
              className="text-text-dim hover:text-node-transfer text-xs cursor-pointer"
            >
              ×
            </button>
          </div>
        ))}
        <div className="flex gap-1.5 mt-2">
          <input
            type="text"
            value={newPathTo}
            onChange={(e) => setNewPathTo(e.target.value)}
            placeholder="Target node ID"
            className="flex-1 bg-surface-1 border border-border rounded-[3px] px-2 py-1.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-node-prompt/20 placeholder:text-text-dim"
          />
          <input
            type="text"
            value={newPathLabel}
            onChange={(e) => setNewPathLabel(e.target.value)}
            placeholder="Condition"
            className="flex-1 bg-surface-1 border border-border rounded-[3px] px-2 py-1.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-node-prompt/20 placeholder:text-text-dim"
          />
          <button
            onClick={addPath}
            className="text-xs text-node-prompt font-mono font-bold cursor-pointer px-2 hover:bg-blue-50 rounded transition-colors"
          >
            +
          </button>
        </div>
      </div>

      {/* Variables */}
      <div>
        <div className="text-[10px] text-text-dim uppercase tracking-wider mb-1.5 font-mono">
          Extracted Variables
        </div>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {(node.variables ?? []).map((v, i) => (
            <span
              key={i}
              className="text-[11px] text-node-end bg-emerald-50 px-2.5 py-1 rounded-[3px] font-mono border border-node-end/20 flex items-center gap-1.5"
            >
              {v}
              <button
                onClick={() => removeVariable(i)}
                className="text-node-end/50 hover:text-node-transfer text-xs cursor-pointer leading-none"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={newVar}
            onChange={(e) => setNewVar(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addVariable()}
            placeholder="variable_name"
            className="flex-1 bg-surface-1 border border-border rounded-[3px] px-2 py-1.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-node-end/20 placeholder:text-text-dim"
          />
          <button
            onClick={addVariable}
            className="text-xs text-node-end font-mono font-bold cursor-pointer px-2 hover:bg-emerald-50 rounded transition-colors"
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  );
}
