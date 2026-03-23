import type { SimulationMessage } from "@/types";

export const CALL_SIMULATION: SimulationMessage[] = [
  {
    speaker: "agent",
    text: "Thank you for calling AutoShield Insurance. My name is Alex. I'm sorry to hear you're dealing with an incident — I'm here to help. Can I get your full name and policy number to pull up your account?",
    node: "greeting",
    delay: 0,
  },
  {
    speaker: "caller",
    text: "Hi, yeah, this is Maria Santos. My policy number is... hold on... ASH-449271.",
    delay: 2800,
  },
  {
    speaker: "agent",
    text: "Thank you, Maria. Let me pull that up for you now.",
    node: "verify",
    delay: 1800,
  },
  {
    speaker: "system",
    text: "Webhook: POST /api/verify-policy → { policy: 'ASH-449271', status: 'active', coverage: 'Full', deductible: '$500' }",
    delay: 1200,
  },
  {
    speaker: "agent",
    text: "I've got your policy right here, Maria. You have Full Coverage with a $500 deductible. Now, can you tell me what happened?",
    delay: 2000,
  },
  {
    speaker: "caller",
    text: "Someone rear-ended me in the Costco parking lot about two hours ago. Nobody was hurt, but my bumper is pretty messed up. The other driver gave me their insurance info.",
    delay: 3200,
  },
  {
    speaker: "agent",
    text: "I'm glad nobody was hurt, Maria. Let me get the details. You said this happened about two hours ago at a Costco parking lot — do you know the cross streets or address?",
    node: "claim_type",
    delay: 2400,
  },
  {
    speaker: "caller",
    text: "It's the one on Grant and Swan, in Tucson.",
    delay: 1600,
  },
  {
    speaker: "agent",
    text: "Got it — Grant and Swan in Tucson. And you mentioned you have the other driver's insurance information. Can you share their name and insurance company?",
    node: "minor_claim",
    delay: 2200,
  },
  {
    speaker: "caller",
    text: "Yeah, the guy's name was David Chen and he has State Farm.",
    delay: 1800,
  },
  {
    speaker: "system",
    text: "Variables extracted: { incident_type: 'rear-end collision', incident_date: 'today ~2hrs ago', incident_location: 'Costco - Grant & Swan, Tucson AZ', injuries: 'none', other_party: 'David Chen', other_party_insurance: 'State Farm' }",
    delay: 1000,
  },
  {
    speaker: "agent",
    text: "Thank you, Maria. I've created claim number CLM-2026-08841 for you. You'll receive a text shortly with your claim details, your adjuster's direct line, and instructions for getting a damage estimate. The adjuster will reach out within 24 hours. Is there anything else I can help with?",
    node: "confirmation",
    delay: 3000,
  },
  {
    speaker: "caller",
    text: "No, that's everything. Thank you so much, that was really easy.",
    delay: 1600,
  },
  {
    speaker: "system",
    text: "Webhook: POST /api/send-sms → { to: '+1-520-555-0142', body: 'AutoShield Claim CLM-2026-08841 confirmed. Adjuster: Jamie Torres (555-0199). Next: Get estimate at any preferred shop.' }",
    delay: 1200,
  },
  {
    speaker: "agent",
    text: "You're very welcome, Maria. I hope the rest of your day goes smoothly. Take care!",
    node: "confirmation",
    delay: 1800,
  },
];
