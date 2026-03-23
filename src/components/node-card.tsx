"use client";

import type { PathwayNode, NodeType } from "@/types";

const NODE_STYLES: Record<
  NodeType,
  { border: string; accent: string; tag: string; bg: string; hoverBg: string }
> = {
  prompt: {
    border: "border-node-prompt/20",
    accent: "text-node-prompt",
    tag: "Prompt",
    bg: "bg-blue-50",
    hoverBg: "hover:bg-blue-50/60",
  },
  webhook: {
    border: "border-node-webhook/20",
    accent: "text-node-webhook",
    tag: "Webhook",
    bg: "bg-amber-50",
    hoverBg: "hover:bg-amber-50/60",
  },
  transfer: {
    border: "border-node-transfer/20",
    accent: "text-node-transfer",
    tag: "Transfer",
    bg: "bg-red-50",
    hoverBg: "hover:bg-red-50/60",
  },
  end: {
    border: "border-node-end/20",
    accent: "text-node-end",
    tag: "End",
    bg: "bg-emerald-50",
    hoverBg: "hover:bg-emerald-50/60",
  },
  global: {
    border: "border-node-global/20",
    accent: "text-node-global",
    tag: "Global",
    bg: "bg-violet-50",
    hoverBg: "hover:bg-violet-50/60",
  },
};

const SELECTED_BORDER: Record<NodeType, string> = {
  prompt: "border-node-prompt/50",
  webhook: "border-node-webhook/50",
  transfer: "border-node-transfer/50",
  end: "border-node-end/50",
  global: "border-node-global/50",
};

const SELECTED_SHADOW: Record<NodeType, string> = {
  prompt: "shadow-[0_0_20px_rgba(37,99,235,0.1)]",
  webhook: "shadow-[0_0_20px_rgba(217,119,6,0.1)]",
  transfer: "shadow-[0_0_20px_rgba(220,38,38,0.1)]",
  end: "shadow-[0_0_20px_rgba(5,150,105,0.1)]",
  global: "shadow-[0_0_20px_rgba(124,58,237,0.1)]",
};

export default function NodeCard({
  node,
  selected,
  onClick,
}: {
  node: PathwayNode;
  selected: boolean;
  onClick: (node: PathwayNode) => void;
}) {
  const s = NODE_STYLES[node.type];

  return (
    <button
      onClick={() => onClick(node)}
      className={`w-full text-left rounded-[3px] border-[1.5px] p-3 px-4 transition-all duration-200 cursor-pointer
        ${
          selected
            ? `bg-white ${SELECTED_BORDER[node.type]} ${SELECTED_SHADOW[node.type]}`
            : `bg-surface-0 ${s.border} ${s.hoverBg}`
        }
      `}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <span
          className={`text-[9px] font-bold uppercase tracking-wider font-mono ${s.accent} ${s.bg} px-2 py-0.5 rounded`}
        >
          {s.tag}
        </span>
        {node.type === "global" && (
          <span className="text-[10px] text-node-global/70">
            ↻ returns to caller
          </span>
        )}
      </div>
      <div className="text-sm font-semibold text-text-primary font-display">
        {node.label}
      </div>
      {node.variables && (
        <div className="flex flex-wrap gap-1 mt-2">
          {node.variables.map((v) => (
            <span
              key={v}
              className="text-[10px] text-text-muted bg-surface-2 px-1.5 py-0.5 rounded font-mono"
            >
              {`{{${v}}}`}
            </span>
          ))}
        </div>
      )}
    </button>
  );
}
