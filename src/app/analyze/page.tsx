"use client";

import StepLayout from "@/components/step-layout";
import KPIsTab from "@/components/kpis-tab";
import { STEPS } from "@/data/steps";

export default function AnalyzePage() {
  return (
    <StepLayout step={STEPS.find((s) => s.slug === "analyze")!}>
      <KPIsTab />
    </StepLayout>
  );
}
