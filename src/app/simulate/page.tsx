"use client";

import StepLayout from "@/components/step-layout";
import SimulateTab from "@/components/simulate-tab";
import { STEPS } from "@/data/steps";

export default function SimulatePage() {
  return (
    <StepLayout step={STEPS.find((s) => s.slug === "simulate")!}>
      <SimulateTab />
    </StepLayout>
  );
}
