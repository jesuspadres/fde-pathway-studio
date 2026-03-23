# FDE Pathway Studio

An interactive demo of the Forward Deployed Engineer workflow for building enterprise AI phone agents. Built with Next.js, TypeScript, and the Vercel AI SDK.

## What It Does

This app walks through the complete lifecycle of designing, testing, and monitoring a conversational AI phone agent for insurance claims intake (FNOL). It covers four steps:

1. **Strategize** — Client discovery, pain point mapping, problem-to-outcome contracts, and rollout planning
2. **Design** — Agent persona configuration, conversational node builder with branching logic, guardrails, and webhook integration
3. **Simulate** — Step-through debugging, pre-recorded call playback, and live AI-powered call simulation using Claude
4. **Analyze** — Per-node performance metrics, knowledge base gap resolution, compliance dashboard, and optimization logging

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Animations:** Motion (Framer Motion)
- **AI Simulation:** Vercel AI SDK + Anthropic Claude

## Getting Started

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/fde-pathway-studio.git
cd fde-pathway-studio

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your Anthropic API key

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | For AI simulation | API key from [Anthropic Console](https://console.anthropic.com/) |

The app works fully without an API key — the Strategize, Design, and Analyze steps use mock data. Only the AI-powered call simulation in the Simulate step requires a live key.

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── layout.tsx            # Root layout with fonts & context
│   ├── api/simulate/route.ts # Streaming AI simulation endpoint
│   ├── strategize/           # Step 1: Client discovery
│   ├── design/               # Step 2: Pathway builder
│   ├── simulate/             # Step 3: Testing & validation
│   └── analyze/              # Step 4: Analytics & monitoring
├── components/               # Reusable UI components
├── context/                  # React Context for global state
├── data/                     # Mock/demo data
└── types/                    # TypeScript type definitions
```

## Demo Scenario

The demo uses **AutoShield Insurance** as a fictional client with an 8-node FNOL (First Notice of Loss) claims intake pathway covering:

- Caller authentication and policy verification
- Incident classification with branching (minor/major/roadside)
- Variable extraction and webhook simulation
- SMS confirmation and warm transfers

## Inspiration

This project is inspired by [Bland AI](https://www.bland.ai) and their Conversational Pathways platform for building enterprise AI phone agents. It is not affiliated with or endorsed by Bland AI.

## Built By

**Jessy Padres**
