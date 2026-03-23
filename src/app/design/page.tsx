"use client";

import StepLayout from "@/components/step-layout";
import PathwayTab from "@/components/pathway-tab";
import { STEPS } from "@/data/steps";

export default function DesignPage() {
  return (
    <StepLayout step={STEPS.find((s) => s.slug === "design")!}>
      <PathwayTab />
    </StepLayout>
  );
}
