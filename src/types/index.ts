export type NodeType = "prompt" | "webhook" | "transfer" | "end" | "global";

export interface PathwayPath {
  to: string;
  label: string;
}

export interface PathwayNode {
  id: string;
  label: string;
  type: NodeType;
  prompt: string;
  condition?: string;
  variables?: string[];
  webhookUrl?: string;
  webhookPayload?: string;
  transferTo?: string;
  paths?: PathwayPath[];
}

export interface Pathway {
  name: string;
  description: string;
  globalPrompt: string;
  nodes: PathwayNode[];
}

export interface SimulationMessage {
  speaker: "agent" | "caller" | "system";
  text: string;
  node?: string;
  delay: number;
  visible?: boolean;
}

export interface KPIMetrics {
  resolution_rate: number;
  avg_handle_time: string;
  csat_score: number;
  transfer_rate: number;
  data_capture_rate: number;
  containment_rate: number;
}

export interface OptimizationEntry {
  date: string;
  action: string;
  impact: string;
}

export interface KBGap {
  question: string;
  frequency: number;
  status: "Added to FAQ" | "Pending review" | "Marked irrelevant";
}

export type TabId = "pathway" | "simulate" | "kpis" | "brief";

/* ─── Persona / Voice ────────────────────────────── */

export interface Persona {
  name: string;
  role: string;
  voice: string;
  language: string;
  backgroundNoise: string;
}

/* ─── Guardrails ─────────────────────────────────── */

export type GuardrailAction = "warn" | "block" | "transfer";
export type GuardrailType = "require" | "forbid";

export interface Guardrail {
  id: string;
  rule: string;
  type: GuardrailType;
  action: GuardrailAction;
  enabled: boolean;
}

/* ─── Testbed ────────────────────────────────────── */

export interface TestCriterion {
  id: string;
  name: string;
  description: string;
  passed: boolean | null; // null = not evaluated
  required: boolean;
}
