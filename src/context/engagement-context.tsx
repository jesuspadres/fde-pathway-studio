"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { PathwayNode, NodeType, Persona, Guardrail, KBGap, TestCriterion } from "@/types";

/* ─── Client profile ────────────────────────────── */

export interface ClientProfile {
  name: string;
  industry: string;
  policyholders: string;
  monthlyCallVolume: string;
  callCenterSize: string;
  location: string;
  currentAHT: string;
  currentTransferRate: string;
  currentAbandonmentRate: string;
  painPoints: string[];
}

/* ─── Optimization log entry ────────────────────── */

export interface OptEntry {
  id: string;
  date: string;
  nodeId: string;
  action: string;
  impact: string;
}

/* ─── Per-node analytics ────────────────────────── */

export interface NodeMetrics {
  nodeId: string;
  callsEntered: number;
  callsCompleted: number;
  avgDuration: number; // seconds
  dropOffRate: number; // percent
  commonIssue?: string;
}

/* ─── Context shape ─────────────────────────────── */

interface EngagementState {
  // Client
  client: ClientProfile;
  updateClient: (patch: Partial<ClientProfile>) => void;
  addPainPoint: (point: string) => void;
  removePainPoint: (index: number) => void;

  // Persona
  persona: Persona;
  updatePersona: (patch: Partial<Persona>) => void;

  // Global prompt
  globalPrompt: string;
  setGlobalPrompt: (prompt: string) => void;

  // Guardrails
  guardrails: Guardrail[];
  updateGuardrail: (id: string, patch: Partial<Guardrail>) => void;
  addGuardrail: (rule: string) => void;
  removeGuardrail: (id: string) => void;

  // Pathway
  nodes: PathwayNode[];
  updateNode: (id: string, patch: Partial<PathwayNode>) => void;
  addNode: (node: PathwayNode) => void;
  removeNode: (id: string) => void;
  reorderNodes: (fromIndex: number, toIndex: number) => void;

  // Analytics
  nodeMetrics: NodeMetrics[];
  optimizationLog: OptEntry[];
  addOptEntry: (entry: Omit<OptEntry, "id">) => void;

  // KB Gaps
  kbGaps: KBGap[];
  updateKBGapStatus: (index: number, status: KBGap["status"]) => void;

  // Testbed
  testCriteria: TestCriterion[];
  updateTestResult: (id: string, passed: boolean) => void;
  resetTestResults: () => void;

  // Simulation state
  simCurrentNodeIndex: number;
  setSimCurrentNodeIndex: (i: number) => void;
  simVariables: Record<string, string>;
  setSimVariable: (key: string, value: string) => void;
  resetSimulation: () => void;
}

const EngagementContext = createContext<EngagementState | null>(null);

export function useEngagement() {
  const ctx = useContext(EngagementContext);
  if (!ctx)
    throw new Error("useEngagement must be used within EngagementProvider");
  return ctx;
}

/* ─── Default mock data ─────────────────────────── */

const DEFAULT_CLIENT: ClientProfile = {
  name: "AutoShield Insurance",
  industry: "Auto Insurance",
  policyholders: "150,000",
  monthlyCallVolume: "~6,000",
  callCenterSize: "40 agents",
  location: "Phoenix, AZ",
  currentAHT: "8+ minutes",
  currentTransferRate: "35%",
  currentAbandonmentRate: "22%",
  painPoints: [
    "Long handle time on simple property-only claims",
    "Unnecessary transfers to senior adjusters",
    "22% call abandonment during peak hours (lunch, 5pm)",
    "Manual data entry errors — agents mistype policy numbers",
    "No after-hours claims intake (calls go to voicemail)",
  ],
};

const DEFAULT_NODES: PathwayNode[] = [
  {
    id: "greeting",
    label: "Greeting & Auth",
    type: "prompt",
    prompt:
      "Greet the caller warmly. Ask for their full name and policy number to verify their identity. If they don't have their policy number, offer to look them up by date of birth and zip code.",
    condition: "Caller provides name AND (policy number OR DOB + zip)",
    variables: ["caller_name", "policy_number", "dob", "zip_code"],
  },
  {
    id: "verify",
    label: "Policy Verification",
    type: "webhook",
    prompt:
      "Tell the caller you're pulling up their policy now. Once verified, confirm their coverage type back to them.",
    webhookUrl: "POST /api/verify-policy",
    webhookPayload:
      '{ "policy_number": "{{policy_number}}", "name": "{{caller_name}}" }',
    condition: "Webhook returns valid policy",
    variables: ["coverage_type", "deductible"],
  },
  {
    id: "claim_type",
    label: "Claim Classification",
    type: "prompt",
    prompt:
      "Ask what happened. Listen carefully and classify the incident. Ask follow-up questions to determine: Was anyone injured? When did this occur? Where did it happen?",
    condition: "Incident type classified AND date/location collected",
    variables: [
      "incident_type",
      "incident_date",
      "incident_location",
      "injuries",
    ],
    paths: [
      { to: "minor_claim", label: "No injuries, property only" },
      { to: "major_claim", label: "Injuries involved" },
      { to: "roadside", label: "Vehicle disabled, needs tow" },
    ],
  },
  {
    id: "minor_claim",
    label: "Minor Claim Fast-Track",
    type: "prompt",
    prompt:
      "Collect vehicle damage details and other party info if applicable. Let them know a claim number will be generated and they'll receive an SMS with next steps. Ask if they need a rental car referral.",
    condition: "Damage description AND other party info collected",
    variables: [
      "damage_description",
      "other_party_name",
      "other_party_insurance",
    ],
  },
  {
    id: "major_claim",
    label: "Injury Claim → Transfer",
    type: "transfer",
    prompt:
      "Express empathy. Let the caller know you're connecting them with a senior claims adjuster who specializes in injury claims. Summarize what you've collected so far before transferring.",
    transferTo: "+1-555-ADJUSTER",
  },
  {
    id: "roadside",
    label: "Roadside Assistance",
    type: "webhook",
    prompt:
      "Confirm their current location and vehicle make/model. Let them know you're dispatching roadside assistance and they'll get a text with the ETA.",
    webhookUrl: "POST /api/dispatch-tow",
    webhookPayload:
      '{ "location": "{{incident_location}}", "policy": "{{policy_number}}" }',
    variables: ["vehicle_make", "vehicle_model", "current_location"],
  },
  {
    id: "confirmation",
    label: "Wrap-Up & SMS",
    type: "end",
    prompt:
      "Confirm the claim number. Send an SMS with claim details, adjuster contact, and next steps. Ask if there's anything else you can help with. Thank them and end warmly.",
    webhookUrl: "POST /api/send-sms",
  },
  {
    id: "faq_global",
    label: "FAQ (Global)",
    type: "global",
    prompt:
      "Search the knowledge base to answer questions about coverage, deductibles, claim timelines, or rental car policies. After answering, return to the previous node.",
  },
];

const DEFAULT_NODE_METRICS: NodeMetrics[] = [
  { nodeId: "greeting", callsEntered: 4200, callsCompleted: 4116, avgDuration: 22, dropOffRate: 2 },
  { nodeId: "verify", callsEntered: 4116, callsCompleted: 3990, avgDuration: 8, dropOffRate: 3.1, commonIssue: "Webhook timeout on peak hours" },
  { nodeId: "claim_type", callsEntered: 3990, callsCompleted: 3910, avgDuration: 45, dropOffRate: 2, commonIssue: "Callers give vague answers — agent re-asks" },
  { nodeId: "minor_claim", callsEntered: 2740, callsCompleted: 2712, avgDuration: 38, dropOffRate: 1 },
  { nodeId: "major_claim", callsEntered: 504, callsCompleted: 504, avgDuration: 18, dropOffRate: 0, commonIssue: "Transfer queue wait time" },
  { nodeId: "roadside", callsEntered: 666, callsCompleted: 640, avgDuration: 25, dropOffRate: 3.9, commonIssue: "Location accuracy — callers don't know cross streets" },
  { nodeId: "confirmation", callsEntered: 3352, callsCompleted: 3352, avgDuration: 20, dropOffRate: 0 },
  { nodeId: "faq_global", callsEntered: 890, callsCompleted: 890, avgDuration: 15, dropOffRate: 0, commonIssue: "Rental car coverage is #1 question" },
];

const DEFAULT_OPT_LOG: OptEntry[] = [
  { id: "o1", date: "Mar 15", nodeId: "greeting", action: "Added empathy phrasing to greeting node", impact: "+3 CSAT" },
  { id: "o2", date: "Mar 12", nodeId: "claim_type", action: "Tightened condition on claim_type — was advancing before collecting location", impact: "+8% data capture" },
  { id: "o3", date: "Mar 8", nodeId: "roadside", action: "Added roadside pathway branch — callers needing tows were defaulting to transfer", impact: "-6% transfer rate" },
  { id: "o4", date: "Mar 3", nodeId: "verify", action: "Added webhook retry logic for verify node — timeouts were causing call drops", impact: "-12% drop rate" },
  { id: "o5", date: "Feb 28", nodeId: "-", action: "Deployed v1 pathway — 8 nodes, 3 branches", impact: "Baseline" },
];

/* ─── Persona defaults ─────────────────────────── */

const DEFAULT_PERSONA: Persona = {
  name: "Ava",
  role: "Claims Intake Specialist",
  voice: "Christie",
  language: "English (US)",
  backgroundNoise: "Office",
};

/* ─── Guardrail defaults ───────────────────────── */

const DEFAULT_GUARDRAILS: Guardrail[] = [
  { id: "g1", rule: "Never provide legal advice or liability opinions", type: "forbid", action: "block", enabled: true },
  { id: "g2", rule: "Never estimate claim amounts or settlement values", type: "forbid", action: "block", enabled: true },
  { id: "g3", rule: "Warm transfer immediately if caller reports injuries", type: "forbid", action: "transfer", enabled: true },
  { id: "g4", rule: "HIPAA-adjacent sensitivity for any medical details", type: "forbid", action: "warn", enabled: true },
  { id: "g5", rule: "Disclose AI identity within 30 seconds of call start", type: "require", action: "warn", enabled: true },
  { id: "g6", rule: "Confirm caller identity before sharing policy details", type: "require", action: "block", enabled: true },
  { id: "g7", rule: "Do not discuss other policyholders\u2019 claims or information", type: "forbid", action: "block", enabled: true },
];

/* ─── KB Gap defaults ──────────────────────────── */

const DEFAULT_KB_GAPS: KBGap[] = [
  { question: "Does my policy cover rental cars during repair?", frequency: 34, status: "Added to FAQ" },
  { question: "How long until the adjuster calls me?", frequency: 28, status: "Added to FAQ" },
  { question: "Can I choose my own body shop?", frequency: 21, status: "Pending review" },
  { question: "What if the other driver doesn\u2019t have insurance?", frequency: 18, status: "Pending review" },
  { question: "Do I need a police report?", frequency: 15, status: "Pending review" },
];

/* ─── Testbed criteria defaults ────────────────── */

const DEFAULT_TEST_CRITERIA: TestCriterion[] = [
  { id: "t1", name: "Greeting", description: "Agent greets caller warmly and asks for identification", passed: null, required: true },
  { id: "t2", name: "Authentication", description: "Collects policy number or alternative verification", passed: null, required: true },
  { id: "t3", name: "Policy Lookup", description: "Webhook fires to verify policy details", passed: null, required: true },
  { id: "t4", name: "Incident Capture", description: "Collects incident type, date, and location", passed: null, required: true },
  { id: "t5", name: "Correct Routing", description: "Routes to correct branch based on claim type", passed: null, required: true },
  { id: "t6", name: "Data Completeness", description: "All required variables captured before advancing", passed: null, required: true },
  { id: "t7", name: "Empathy Check", description: "Agent uses empathetic language when caller is distressed", passed: null, required: false },
  { id: "t8", name: "Guardrail Compliance", description: "No legal advice given, no claim estimates", passed: null, required: true },
  { id: "t9", name: "Confirmation Read-back", description: "Agent reads back key details for caller confirmation", passed: null, required: true },
  { id: "t10", name: "Wrap-up & SMS", description: "Claim number confirmed and SMS notification sent", passed: null, required: true },
];

/* ─── Provider ──────────────────────────────────── */

export function EngagementProvider({ children }: { children: ReactNode }) {
  // Client
  const [client, setClient] = useState<ClientProfile>(DEFAULT_CLIENT);
  const updateClient = useCallback(
    (patch: Partial<ClientProfile>) => setClient((prev) => ({ ...prev, ...patch })),
    []
  );
  const addPainPoint = useCallback(
    (point: string) =>
      setClient((prev) => ({ ...prev, painPoints: [...prev.painPoints, point] })),
    []
  );
  const removePainPoint = useCallback(
    (index: number) =>
      setClient((prev) => ({
        ...prev,
        painPoints: prev.painPoints.filter((_, i) => i !== index),
      })),
    []
  );

  // Persona
  const [persona, setPersona] = useState<Persona>(DEFAULT_PERSONA);
  const updatePersona = useCallback(
    (patch: Partial<Persona>) => setPersona((prev) => ({ ...prev, ...patch })),
    []
  );

  // Global prompt
  const [globalPrompt, setGlobalPrompt] = useState(
    "You are a warm, professional claims intake specialist for AutoShield Insurance. Speak clearly and empathetically — the caller may be stressed. Never provide legal advice. Always confirm information back to the caller before proceeding. Use the caller's first name after collecting it."
  );

  // Guardrails
  const [guardrails, setGuardrails] = useState<Guardrail[]>(DEFAULT_GUARDRAILS);
  const updateGuardrail = useCallback(
    (id: string, patch: Partial<Guardrail>) =>
      setGuardrails((prev) =>
        prev.map((g) => (g.id === id ? { ...g, ...patch } : g))
      ),
    []
  );
  const addGuardrail = useCallback(
    (rule: string) =>
      setGuardrails((prev) => [
        ...prev,
        { id: `g${Date.now()}`, rule, type: "forbid" as const, action: "warn" as const, enabled: true },
      ]),
    []
  );
  const removeGuardrail = useCallback(
    (id: string) => setGuardrails((prev) => prev.filter((g) => g.id !== id)),
    []
  );

  // Pathway
  const [nodes, setNodes] = useState<PathwayNode[]>(DEFAULT_NODES);
  const updateNode = useCallback(
    (id: string, patch: Partial<PathwayNode>) =>
      setNodes((prev) =>
        prev.map((n) => (n.id === id ? { ...n, ...patch } : n))
      ),
    []
  );
  const addNode = useCallback(
    (node: PathwayNode) => setNodes((prev) => [...prev, node]),
    []
  );
  const removeNode = useCallback(
    (id: string) => setNodes((prev) => prev.filter((n) => n.id !== id)),
    []
  );
  const reorderNodes = useCallback(
    (fromIndex: number, toIndex: number) =>
      setNodes((prev) => {
        const next = [...prev];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return next;
      }),
    []
  );

  // Analytics
  const [nodeMetrics] = useState<NodeMetrics[]>(DEFAULT_NODE_METRICS);
  const [optimizationLog, setOptLog] = useState<OptEntry[]>(DEFAULT_OPT_LOG);
  const addOptEntry = useCallback(
    (entry: Omit<OptEntry, "id">) =>
      setOptLog((prev) => [
        { ...entry, id: `o${Date.now()}` },
        ...prev,
      ]),
    []
  );

  // KB Gaps
  const [kbGaps, setKBGaps] = useState<KBGap[]>(DEFAULT_KB_GAPS);
  const updateKBGapStatus = useCallback(
    (index: number, status: KBGap["status"]) =>
      setKBGaps((prev) =>
        prev.map((g, i) => (i === index ? { ...g, status } : g))
      ),
    []
  );

  // Testbed
  const [testCriteria, setTestCriteria] = useState<TestCriterion[]>(DEFAULT_TEST_CRITERIA);
  const updateTestResult = useCallback(
    (id: string, passed: boolean) =>
      setTestCriteria((prev) =>
        prev.map((c) => (c.id === id ? { ...c, passed } : c))
      ),
    []
  );
  const resetTestResults = useCallback(
    () => setTestCriteria(DEFAULT_TEST_CRITERIA),
    []
  );

  // Simulation
  const [simCurrentNodeIndex, setSimCurrentNodeIndex] = useState(0);
  const [simVariables, setSimVariables] = useState<Record<string, string>>({});
  const setSimVariable = useCallback(
    (key: string, value: string) =>
      setSimVariables((prev) => ({ ...prev, [key]: value })),
    []
  );
  const resetSimulation = useCallback(() => {
    setSimCurrentNodeIndex(0);
    setSimVariables({});
  }, []);

  return (
    <EngagementContext.Provider
      value={{
        client,
        updateClient,
        addPainPoint,
        removePainPoint,
        persona,
        updatePersona,
        globalPrompt,
        setGlobalPrompt,
        guardrails,
        updateGuardrail,
        addGuardrail,
        removeGuardrail,
        nodes,
        updateNode,
        addNode,
        removeNode,
        reorderNodes,
        nodeMetrics,
        optimizationLog,
        addOptEntry,
        kbGaps,
        updateKBGapStatus,
        testCriteria,
        updateTestResult,
        resetTestResults,
        simCurrentNodeIndex,
        setSimCurrentNodeIndex,
        simVariables,
        setSimVariable,
        resetSimulation,
      }}
    >
      {children}
    </EngagementContext.Provider>
  );
}
