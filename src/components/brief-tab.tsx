"use client";

import { useState, useMemo } from "react";
import { useEngagement } from "@/context/engagement-context";

const ROLLOUT = [
  { week: "Week 1", task: "Discovery + pathway v1 build. Test with 50 internal calls.", status: "done" },
  { week: "Week 2", task: "Webhook integration (Guidewire, Twilio). Prompt iteration based on test transcripts.", status: "done" },
  { week: "Week 3", task: "Shadow mode — agent listens alongside live reps. Compare outputs.", status: "active" },
  { week: "Week 4", task: "Go live on 20% of inbound volume. Monitor KPIs daily.", status: "upcoming" },
  { week: "Week 6", task: "Expand to 100% inbound. Begin outbound claim follow-up pathway.", status: "upcoming" },
];

interface ProblemOutcome {
  problem: string;
  outcome: string;
  metric: string;
}

const DEFAULT_PROBLEMS: ProblemOutcome[] = [
  { problem: "8+ min AHT on simple claims", outcome: "Target: < 3 min for property-only FNOL", metric: "AHT" },
  { problem: "35% transfer rate (many unnecessary)", outcome: "Target: < 15% — contain minor claims fully", metric: "Transfer Rate" },
  { problem: "22% call abandonment during peaks", outcome: "Target: 0% — AI handles overflow instantly", metric: "Abandonment" },
  { problem: "Manual data entry errors in CRM", outcome: "Target: 98%+ auto-capture via webhooks", metric: "Data Accuracy" },
  { problem: "No after-hours claims intake", outcome: "Target: 24/7 FNOL coverage", metric: "Availability" },
];

export default function BriefTab() {
  const { client, updateClient, addPainPoint, removePainPoint, nodes, persona, guardrails } =
    useEngagement();

  const [problems, setProblems] = useState<ProblemOutcome[]>(DEFAULT_PROBLEMS);
  const [newPainPoint, setNewPainPoint] = useState("");
  const [editingField, setEditingField] = useState<string | null>(null);
  const [showApiPreview, setShowApiPreview] = useState(false);

  const handleAddPainPoint = () => {
    if (!newPainPoint.trim()) return;
    addPainPoint(newPainPoint.trim());
    setNewPainPoint("");
  };

  const updateProblem = (
    index: number,
    field: keyof ProblemOutcome,
    value: string
  ) => {
    setProblems((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
  };

  const addProblem = () => {
    setProblems((prev) => [
      ...prev,
      { problem: "New problem...", outcome: "Target: ...", metric: "Metric" },
    ]);
  };

  const removeProblem = (index: number) => {
    setProblems((prev) => prev.filter((_, i) => i !== index));
  };

  // Generate API payload preview from current pathway state
  const apiPayload = useMemo(
    () =>
      JSON.stringify(
        {
          phone_number: "+1-555-AUTOSHIELD",
          pathway_id: "fnol_claims_intake_v2",
          voice: persona.voice.toLowerCase(),
          language: persona.language.split(" ")[0].toLowerCase(),
          background_noise: persona.backgroundNoise.toLowerCase(),
          first_sentence: nodes[0]?.prompt.split(".")[0] + ".",
          model: "enhanced",
          max_duration: 300,
          record: true,
          webhook: nodes.find((n) => n.webhookUrl)?.webhookUrl ?? null,
          metadata: {
            client: client.name,
            use_case: "FNOL Claims Intake",
            persona: persona.name,
          },
        },
        null,
        2
      ),
    [persona.voice, persona.language, persona.backgroundNoise, persona.name, nodes, client.name]
  );

  // Inline editable field helper
  const EditableField = ({
    fieldKey,
    value,
    onChange,
    label,
  }: {
    fieldKey: string;
    value: string;
    onChange: (val: string) => void;
    label: string;
  }) => (
    <div className="flex items-center gap-2">
      <span className="text-xs text-text-dim font-mono min-w-[120px]">
        {label}
      </span>
      {editingField === fieldKey ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setEditingField(null)}
          onKeyDown={(e) => e.key === "Enter" && setEditingField(null)}
          autoFocus
          className="flex-1 text-sm text-text-primary bg-surface-1 border border-border rounded-[3px] px-2 py-1 font-mono focus:outline-none focus:ring-1 focus:ring-node-prompt/20"
        />
      ) : (
        <button
          onClick={() => setEditingField(fieldKey)}
          className="flex-1 text-left text-sm text-text-primary hover:text-node-prompt cursor-pointer transition-colors group"
        >
          {value}
          <span className="text-text-dim opacity-0 group-hover:opacity-100 ml-2 text-[10px] font-mono">
            click to edit
          </span>
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-[780px]">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-[22px] font-bold font-display text-text-primary">
          Customer Engagement Brief
        </h2>
        <span className="text-[10px] text-text-dim font-mono">
          All fields are editable — this is your working document
        </span>
      </div>

      {/* Customer Profile — editable */}
      <section className="bg-white rounded-[3px] p-6 border border-border mb-5">
        <div className="text-[11px] text-node-prompt font-bold uppercase tracking-wider mb-2 font-mono">
          Customer Profile
        </div>
        <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-4 pl-3 border-l-2 border-node-prompt/15">
          I start every engagement by documenting who the client is. This drives persona config, prompt tone, and what &ldquo;success&rdquo; looks like.
        </p>
        <div className="space-y-2.5">
          <EditableField
            fieldKey="name"
            label="Company"
            value={client.name}
            onChange={(val) => updateClient({ name: val })}
          />
          <EditableField
            fieldKey="industry"
            label="Industry"
            value={client.industry}
            onChange={(val) => updateClient({ industry: val })}
          />
          <EditableField
            fieldKey="policyholders"
            label="Scale"
            value={client.policyholders}
            onChange={(val) => updateClient({ policyholders: val })}
          />
          <EditableField
            fieldKey="volume"
            label="Monthly Calls"
            value={client.monthlyCallVolume}
            onChange={(val) => updateClient({ monthlyCallVolume: val })}
          />
          <EditableField
            fieldKey="center"
            label="Call Center"
            value={client.callCenterSize}
            onChange={(val) => updateClient({ callCenterSize: val })}
          />
          <EditableField
            fieldKey="location"
            label="Location"
            value={client.location}
            onChange={(val) => updateClient({ location: val })}
          />

          <div className="border-t border-border pt-3 mt-3">
            <div className="text-xs text-text-dim font-mono min-w-[120px] mb-2">
              Current Metrics
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-red-50 rounded-[3px] p-2.5 text-center">
                <div className="text-[10px] text-text-dim font-mono">AHT</div>
                <input
                  type="text"
                  value={client.currentAHT}
                  onChange={(e) => updateClient({ currentAHT: e.target.value })}
                  className="text-sm font-bold text-node-transfer font-mono bg-transparent text-center w-full focus:outline-none"
                />
              </div>
              <div className="bg-red-50 rounded-[3px] p-2.5 text-center">
                <div className="text-[10px] text-text-dim font-mono">Transfer Rate</div>
                <input
                  type="text"
                  value={client.currentTransferRate}
                  onChange={(e) =>
                    updateClient({ currentTransferRate: e.target.value })
                  }
                  className="text-sm font-bold text-node-transfer font-mono bg-transparent text-center w-full focus:outline-none"
                />
              </div>
              <div className="bg-red-50 rounded-[3px] p-2.5 text-center">
                <div className="text-[10px] text-text-dim font-mono">Abandon Rate</div>
                <input
                  type="text"
                  value={client.currentAbandonmentRate}
                  onChange={(e) =>
                    updateClient({ currentAbandonmentRate: e.target.value })
                  }
                  className="text-sm font-bold text-node-transfer font-mono bg-transparent text-center w-full focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pain Points — editable list */}
      <section className="bg-white rounded-[3px] p-6 border border-border mb-5">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[11px] text-brand-red font-bold uppercase tracking-wider font-mono">
            Client Pain Points — discovered during intake
          </div>
        </div>
        <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3 pl-3 border-l-2 border-brand-red/15">
          These come straight from discovery calls. Each pain point maps to a pathway design decision — I use the client&apos;s own words.
        </p>
        <div className="space-y-2">
          {client.painPoints.map((point, i) => (
            <div key={i} className="flex items-start gap-2 group">
              <span className="text-brand-red mt-1">•</span>
              <span className="text-[13px] text-text-secondary leading-relaxed flex-1">
                {point}
              </span>
              <button
                onClick={() => removePainPoint(i)}
                className="text-text-dim hover:text-node-transfer text-xs opacity-0 group-hover:opacity-100 cursor-pointer transition-all"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-3">
          <input
            type="text"
            value={newPainPoint}
            onChange={(e) => setNewPainPoint(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddPainPoint()}
            placeholder="Add a pain point..."
            className="flex-1 bg-surface-1 border border-border rounded-[3px] px-3 py-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-brand-red/20 placeholder:text-text-dim"
          />
          <button
            onClick={handleAddPainPoint}
            className="px-3 py-2 text-xs font-bold text-brand-red hover:bg-red-50 rounded-[3px] cursor-pointer font-mono transition-colors"
          >
            + Add
          </button>
        </div>
      </section>

      {/* Problem → Outcome Mapping — editable */}
      <section className="bg-white rounded-[3px] p-6 border border-border mb-5">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[11px] text-node-webhook font-bold uppercase tracking-wider font-mono">
            Problem → Outcome Mapping
          </div>
          <button
            onClick={addProblem}
            className="text-[11px] text-node-prompt font-mono font-bold cursor-pointer hover:text-node-prompt/80"
          >
            + Add Row
          </button>
        </div>
        <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-4 pl-3 border-l-2 border-node-webhook/15">
          This is the contract. Every row is a measurable target I&apos;m accountable for post-deployment. The client sees this as the ROI proof.
        </p>
        {problems.map((item, i) => (
          <div
            key={i}
            className={`grid grid-cols-[1fr_1fr_auto_auto] gap-3 py-3 text-[13px] items-center group ${
              i < problems.length - 1 ? "border-b border-border" : ""
            }`}
          >
            <input
              type="text"
              value={item.problem}
              onChange={(e) => updateProblem(i, "problem", e.target.value)}
              className="text-node-transfer bg-transparent focus:bg-surface-1 rounded-[3px] px-1 py-0.5 focus:outline-none text-[13px] border border-transparent focus:border-border"
            />
            <input
              type="text"
              value={item.outcome}
              onChange={(e) => updateProblem(i, "outcome", e.target.value)}
              className="text-node-end bg-transparent focus:bg-surface-1 rounded-[3px] px-1 py-0.5 focus:outline-none text-[13px] border border-transparent focus:border-border"
            />
            <input
              type="text"
              value={item.metric}
              onChange={(e) => updateProblem(i, "metric", e.target.value)}
              className="text-[10px] text-text-dim bg-surface-2 px-2 py-0.5 rounded font-mono w-24 text-center focus:outline-none focus:ring-1 focus:ring-node-prompt/20 border border-transparent focus:border-border"
            />
            <button
              onClick={() => removeProblem(i)}
              className="text-text-dim hover:text-node-transfer text-xs opacity-0 group-hover:opacity-100 cursor-pointer transition-all"
            >
              ×
            </button>
          </div>
        ))}
      </section>

      {/* Technical Architecture — shows live pathway info */}
      <section className="bg-white rounded-[3px] p-6 border border-border mb-5">
        <div className="text-[11px] text-node-end font-bold uppercase tracking-wider mb-2 font-mono">
          Technical Architecture — derived from pathway
        </div>
        <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3 pl-3 border-l-2 border-node-end/15">
          Before building, I validate that the pathway architecture can technically deliver the outcomes above. Node count, webhook integrations, and guardrails all get scoped here.
        </p>
        <div className="bg-surface-1 border border-border rounded-[3px] p-4 text-[13px] text-text-muted leading-relaxed space-y-2">
          <p>
            <strong className="text-text-primary">Pathway:</strong>{" "}
            {nodes.length} nodes,{" "}
            {nodes.filter((n) => n.paths && n.paths.length > 0).length} branch
            points,{" "}
            {nodes.filter((n) => n.type === "global").length} global handler(s)
          </p>
          <p>
            <strong className="text-text-primary">Node Types:</strong>{" "}
            {nodes.filter((n) => n.type === "prompt").length} prompt,{" "}
            {nodes.filter((n) => n.type === "webhook").length} webhook,{" "}
            {nodes.filter((n) => n.type === "transfer").length} transfer,{" "}
            {nodes.filter((n) => n.type === "end").length} end
          </p>
          <p>
            <strong className="text-text-primary">Persona:</strong>{" "}
            {persona.name} · {persona.voice} voice · {persona.language}
          </p>
          <p>
            <strong className="text-text-primary">Webhooks:</strong>{" "}
            {nodes
              .filter((n) => n.webhookUrl)
              .map((n) => n.webhookUrl)
              .join(", ") || "None configured"}
          </p>
          <p>
            <strong className="text-text-primary">Variables:</strong>{" "}
            {nodes.flatMap((n) => n.variables ?? []).length} total across pathway
          </p>
          <p>
            <strong className="text-text-primary">Guardrails:</strong>{" "}
            {guardrails.filter((g) => g.enabled).length} active rules
            ({guardrails.filter((g) => g.enabled && g.action === "block").length} block,{" "}
            {guardrails.filter((g) => g.enabled && g.action === "transfer").length} transfer,{" "}
            {guardrails.filter((g) => g.enabled && g.action === "warn").length} warn)
          </p>
        </div>
      </section>

      {/* API / Deployment Preview */}
      <section className="bg-white rounded-[3px] p-6 border border-border mb-5">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[11px] text-brand-blue font-bold uppercase tracking-wider font-mono">
            Deployment · API Preview
          </div>
          <button
            onClick={() => setShowApiPreview(!showApiPreview)}
            className="text-[11px] text-brand-blue hover:text-brand-blue/80 font-mono cursor-pointer"
          >
            {showApiPreview ? "Hide" : "Show Payload"}
          </button>
        </div>
        <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3 pl-3 border-l-2 border-brand-blue/15">
          One API call deploys the pathway. I show clients exactly what deployment looks like — no black boxes. The API is a single POST to /v1/calls.
        </p>

        {/* Endpoint */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-bold text-white bg-node-end px-2 py-0.5 rounded font-mono">
            POST
          </span>
          <code className="text-xs text-text-primary font-mono bg-surface-1 border border-border rounded-[3px] px-3 py-1.5 flex-1">
            https://api.example.com/v1/calls
          </code>
        </div>

        {/* Quick config */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-surface-1 rounded-[3px] p-2.5 text-center">
            <div className="text-[10px] text-text-dim font-mono">Voice</div>
            <div className="text-xs font-semibold text-text-primary font-mono">{persona.voice}</div>
          </div>
          <div className="bg-surface-1 rounded-[3px] p-2.5 text-center">
            <div className="text-[10px] text-text-dim font-mono">Language</div>
            <div className="text-xs font-semibold text-text-primary font-mono">{persona.language}</div>
          </div>
          <div className="bg-surface-1 rounded-[3px] p-2.5 text-center">
            <div className="text-[10px] text-text-dim font-mono">Max Duration</div>
            <div className="text-xs font-semibold text-text-primary font-mono">5 min</div>
          </div>
        </div>

        {/* JSON payload */}
        {showApiPreview && (
          <div className="bg-[#1e1e1e] rounded-[3px] p-4 overflow-x-auto">
            <pre className="text-xs text-emerald-400 font-mono leading-relaxed">
              {apiPayload}
            </pre>
          </div>
        )}
      </section>

      {/* Rollout Plan */}
      <section className="bg-white rounded-[3px] p-6 border border-border">
        <div className="text-[11px] text-node-global font-bold uppercase tracking-wider mb-2 font-mono">
          Rollout Plan
        </div>
        <p className="text-[11px] text-text-muted/70 italic leading-relaxed mb-3 pl-3 border-l-2 border-node-global/15">
          Phased rollout minimizes risk. Shadow mode first, then 20% traffic, then full deployment. I monitor KPIs daily at each stage before expanding.
        </p>
        {ROLLOUT.map((item, i) => (
          <div
            key={i}
            className={`flex gap-4 py-2.5 text-[13px] items-center ${
              i < ROLLOUT.length - 1 ? "border-b border-border" : ""
            }`}
          >
            <span className="text-[11px] min-w-[55px] text-text-dim font-mono">
              {item.week}
            </span>
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                item.status === "done"
                  ? "bg-node-end"
                  : item.status === "active"
                    ? "bg-node-prompt"
                    : "bg-border-accent"
              }`}
            />
            <span className="text-text-secondary flex-1">{item.task}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
