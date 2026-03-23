"use client";

import StepLayout from "@/components/step-layout";
import BriefTab from "@/components/brief-tab";
import { STEPS } from "@/data/steps";

export default function StrategizePage() {
  return (
    <StepLayout step={STEPS.find((s) => s.slug === "strategize")!}>
      <BriefTab />
    </StepLayout>
  );
}
