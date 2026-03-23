import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import type { PathwayNode, Persona, Guardrail } from "@/types";

export const maxDuration = 60;

interface SimulateRequest {
  nodes: PathwayNode[];
  persona: Persona;
  globalPrompt: string;
  guardrails: Guardrail[];
  scenario: string;
}

function buildSystemPrompt(req: SimulateRequest): string {
  const nodesDesc = req.nodes
    .map((n) => {
      let desc = `- Node "${n.id}" (${n.label}, type: ${n.type})\n  Prompt: ${n.prompt}`;
      if (n.condition) desc += `\n  Condition to advance: ${n.condition}`;
      if (n.variables?.length) desc += `\n  Variables to extract: ${n.variables.join(", ")}`;
      if (n.webhookUrl) desc += `\n  Webhook: ${n.webhookUrl}`;
      if (n.webhookPayload) desc += `\n  Webhook payload: ${n.webhookPayload}`;
      if (n.transferTo) desc += `\n  Transfer to: ${n.transferTo}`;
      if (n.paths?.length) {
        desc += `\n  Branches:`;
        n.paths.forEach((p) => {
          desc += `\n    → "${p.to}" if: ${p.label}`;
        });
      }
      return desc;
    })
    .join("\n\n");

  const guardrailsDesc = req.guardrails
    .filter((g) => g.enabled)
    .map((g) => `- [${g.type.toUpperCase()}] ${g.rule} → action: ${g.action}`)
    .join("\n");

  return `You are simulating a realistic phone call between an AI agent and a caller. You generate BOTH sides of the conversation.

AGENT PERSONA:
- Name: ${req.persona.name}
- Role: ${req.persona.role}
- Voice style: ${req.persona.voice}
- Language: ${req.persona.language}

GLOBAL INSTRUCTIONS FOR THE AGENT:
${req.globalPrompt}

PATHWAY NODES (the agent must follow these in order):
${nodesDesc}

GUARDRAILS (rules the agent must obey):
${guardrailsDesc}

CALLER SCENARIO:
${req.scenario}

OUTPUT FORMAT RULES:
1. Output exactly one JSON object per line. No markdown, no backticks, no extra text.
2. Agent lines: {"speaker":"agent","text":"...","node":"<node_id>"}
3. Caller lines: {"speaker":"caller","text":"..."}
4. System lines (variable extraction or webhook simulation): {"speaker":"system","text":"...","node":"<node_id>","variables":{"key":"value"}}
5. Final line must be: {"speaker":"system","text":"Call ended","done":true}

SIMULATION RULES:
1. The AGENT must follow the pathway nodes in order. Only advance to the next node when the current node's condition is met.
2. The CALLER must behave naturally for the scenario — sometimes vague, sometimes emotional, sometimes providing info out of order. Make the caller feel like a real person, not a script.
3. When a node has variables, emit a system line with "variables" containing the extracted key-value pairs AFTER the caller provides the info.
4. When a node has a webhook, emit a system line simulating the webhook response.
5. When a node has branching paths, choose the correct branch based on the caller's responses.
6. When a node is a transfer type, simulate the transfer and end the call.
7. Respect all guardrails. If the caller asks for something forbidden, the agent must refuse per the guardrail rules.
8. Generate 15-25 turns total for a realistic call length.
9. Start the conversation with the first node's greeting. End with the final node's wrap-up.`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json(
        { error: "ANTHROPIC_API_KEY not configured. Add it to .env.local" },
        { status: 401 }
      );
    }

    if (
      !Array.isArray(body.nodes) ||
      !body.persona ||
      typeof body.globalPrompt !== "string" ||
      !Array.isArray(body.guardrails) ||
      typeof body.scenario !== "string"
    ) {
      return Response.json(
        { error: "Invalid request body. Required: nodes, persona, globalPrompt, guardrails, scenario" },
        { status: 400 }
      );
    }

    const systemPrompt = buildSystemPrompt(body);

    const result = streamText({
      model: anthropic("claude-3-haiku-20240307"),
      system: systemPrompt,
      prompt: `Simulate the phone call now. The caller is: ${body.scenario}\n\nBegin with the agent's greeting from the first pathway node. Output one JSON object per line.`,
    });

    // Stream raw LLM text to the client (no AI SDK protocol wrapper).
    // The client parses each line as a JSON object.
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.textStream) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  } catch (error) {
    console.error("Simulation error:", error);
    return Response.json(
      { error: "Failed to start simulation" },
      { status: 500 }
    );
  }
}
