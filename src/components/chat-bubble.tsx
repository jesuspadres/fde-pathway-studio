"use client";

import type { SimulationMessage } from "@/types";

export default function ChatBubble({
  msg,
  animate,
}: {
  msg: SimulationMessage;
  animate: boolean;
}) {
  const isAgent = msg.speaker === "agent";
  const isSystem = msg.speaker === "system";

  if (isSystem) {
    return (
      <div
        className={`bg-surface-1 border border-border rounded-[3px] px-3 py-2 mx-6 my-2 text-[11px] font-mono text-text-dim transition-opacity duration-500 ${animate ? "opacity-100" : "opacity-0"}`}
      >
        {msg.text}
      </div>
    );
  }

  return (
    <div
      className={`flex px-4 py-1 transition-all duration-400 ease-out ${
        isAgent ? "justify-start" : "justify-end"
      } ${animate ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2.5"}`}
    >
      <div
        className={`max-w-[78%] px-3.5 py-2.5 rounded-[3px] text-[13px] leading-relaxed ${
          isAgent
            ? "bg-surface-2 rounded-bl-[4px]"
            : "bg-brand-blue/10 rounded-br-[4px]"
        }`}
      >
        <div
          className={`text-[10px] mb-1 font-semibold font-mono ${
            isAgent ? "text-node-prompt" : "text-brand-blue"
          }`}
        >
          {isAgent ? "AGENT" : "CALLER"}
          {msg.node && ` · ${msg.node}`}
        </div>
        <span className="text-text-primary">{msg.text}</span>
      </div>
    </div>
  );
}
