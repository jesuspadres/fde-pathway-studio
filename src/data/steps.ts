export interface StepFeature {
  name: string;
  desc: string;
}

export interface Step {
  number: string;
  title: string;
  slug: string;
  heading: string;
  description: string;
  features: StepFeature[];
  color: string;
}

export const STEPS: Step[] = [
  {
    number: "01",
    title: "STRATEGIZE",
    slug: "strategize",
    heading: "Scope the Client Engagement",
    description:
      "Before touching a pathway, scope the client. Map their pain points to measurable outcomes, document the technical architecture, and plan a phased rollout.",
    features: [
      {
        name: "Client Discovery",
        desc: "Editable client profile with current metrics, pain points, and scale",
      },
      {
        name: "Problem → Outcome Mapping",
        desc: "Map specific customer pain points directly to measurable target outcomes",
      },
      {
        name: "Deployment Preview",
        desc: "API payload, voice config, and rollout plan — ready before you build",
      },
    ],
    color: "#5E007E",
  },
  {
    number: "02",
    title: "DESIGN",
    slug: "design",
    heading: "Build Conversational Pathways",
    description:
      "Configure the agent persona, design branching conversation flows with conditional logic, set guardrails, and wire up webhook integrations — all visually.",
    features: [
      {
        name: "Persona & Voice",
        desc: "Configure agent identity, voice selection, language, and ambient noise",
      },
      {
        name: "Conversational Nodes",
        desc: "Visual node-based design with branching paths, conditions, and variable extraction",
      },
      {
        name: "Guardrails",
        desc: "Compliance rules with block, warn, and transfer actions for enterprise safety",
      },
    ],
    color: "#CA071A",
  },
  {
    number: "03",
    title: "SIMULATE",
    slug: "simulate",
    heading: "Test & Validate",
    description:
      "Walk through the pathway node-by-node or watch a full call play out automatically. Run testbed scoring to catch regressions before going live.",
    features: [
      {
        name: "Step-Through Mode",
        desc: "Debug node-by-node with live variable state and branch selection",
      },
      {
        name: "Auto-Play Demo",
        desc: "Watch a pre-recorded FNOL call execute through the pathway in real time",
      },
      {
        name: "Testbed Scoring",
        desc: "10-criteria pass/fail evaluation — regression testing for voice agents",
      },
    ],
    color: "#F9A900",
  },
  {
    number: "04",
    title: "ANALYZE",
    slug: "analyze",
    heading: "Monitor & Optimize",
    description:
      "Real-time visibility into per-node performance. Track compliance, resolve knowledge gaps, and log every optimization with measurable impact.",
    features: [
      {
        name: "Per-Node Metrics",
        desc: "Drop-off rates, duration, and common issues at every step in the pathway",
      },
      {
        name: "KB Gap Resolution",
        desc: "Actionable Answer/Mark Irrelevant buttons with coverage rate tracking",
      },
      {
        name: "Compliance Dashboard",
        desc: "Guardrail trigger history, success rates, and recent violation details",
      },
    ],
    color: "#1C54A5",
  },
];
