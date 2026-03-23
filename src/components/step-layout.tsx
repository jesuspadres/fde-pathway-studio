"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import NavBar from "./nav-bar";
import { STEPS } from "@/data/steps";
import type { Step } from "@/data/steps";

export default function StepLayout({
  step,
  children,
}: {
  step: Step;
  children: ReactNode;
}) {
  const stepIndex = STEPS.findIndex((s) => s.slug === step.slug);
  const prevStep = stepIndex > 0 ? STEPS[stepIndex - 1] : null;
  const nextStep = stepIndex < STEPS.length - 1 ? STEPS[stepIndex + 1] : null;

  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true });

  return (
    <div className="min-h-screen bg-surface-0">
      <NavBar />

      {/* Step Header */}
      <header
        ref={headerRef}
        className="pt-28 pb-16 px-8 bg-surface-1 border-b border-border"
      >
        <div className="max-w-5xl mx-auto">
          {/* Step indicator */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={headerInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-4 mb-6"
          >
            {STEPS.map((s, i) => (
              <Link
                key={s.slug}
                href={`/${s.slug}`}
                className="no-underline"
              >
                <div
                  className={`flex items-center gap-2 text-xs font-mono transition-colors ${
                    s.slug === step.slug
                      ? "font-bold"
                      : "text-text-dim hover:text-text-muted"
                  }`}
                  style={{
                    color: s.slug === step.slug ? s.color : undefined,
                  }}
                >
                  <span
                    className={`w-6 h-6 rounded-[3px] flex items-center justify-center text-[10px] font-bold transition-colors ${
                      s.slug === step.slug
                        ? "text-white"
                        : "bg-surface-3 text-text-dim"
                    }`}
                    style={{
                      backgroundColor:
                        s.slug === step.slug ? s.color : undefined,
                    }}
                  >
                    {s.number}
                  </span>
                  <span className="hidden sm:inline">{s.title}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="hidden" />
                )}
              </Link>
            ))}
          </motion.div>

          {/* Step number + title */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={headerInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-baseline gap-5 mb-4"
          >
            <span
              className="text-6xl md:text-7xl font-extrabold font-display leading-none"
              style={{ color: step.color }}
            >
              {step.number}
            </span>
            <div>
              <span
                className="text-xs font-bold uppercase tracking-[0.2em] font-mono"
                style={{ color: step.color }}
              >
                {step.title}
              </span>
              <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mt-1 tracking-tight">
                {step.heading}
              </h1>
            </div>
          </motion.div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={headerInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="text-base text-text-muted max-w-2xl leading-relaxed font-display"
          >
            {step.description}
          </motion.p>

          {/* Features */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={headerInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-wrap gap-6 mt-8"
          >
            {step.features.map((f, i) => (
              <motion.div
                key={f.name}
                initial={{ opacity: 0, y: 12 }}
                animate={headerInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.45 + i * 0.1, duration: 0.4 }}
                className="flex gap-2.5 max-w-xs"
              >
                <div
                  className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                  style={{ backgroundColor: step.color }}
                />
                <div>
                  <div className="text-[13px] font-semibold text-text-primary">
                    {f.name}
                  </div>
                  <div className="text-xs text-text-muted leading-relaxed">
                    {f.desc}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {children}
        </motion.div>
      </main>

      {/* Step Navigation */}
      <nav className="border-t border-border bg-surface-1">
        <div className="max-w-5xl mx-auto px-8 py-6 flex items-center justify-between">
          {prevStep ? (
            <Link
              href={`/${prevStep.slug}`}
              className="group flex items-center gap-3 no-underline"
            >
              <motion.span
                className="text-text-dim group-hover:text-text-primary transition-colors text-lg"
                whileHover={{ x: -4 }}
              >
                ←
              </motion.span>
              <div>
                <div className="text-[10px] text-text-dim font-mono uppercase tracking-wider">
                  Previous
                </div>
                <div
                  className="text-sm font-bold font-display"
                  style={{ color: prevStep.color }}
                >
                  {prevStep.number} {prevStep.title}
                </div>
              </div>
            </Link>
          ) : (
            <Link
              href="/"
              className="group flex items-center gap-3 no-underline"
            >
              <motion.span
                className="text-text-dim group-hover:text-text-primary transition-colors text-lg"
                whileHover={{ x: -4 }}
              >
                ←
              </motion.span>
              <div>
                <div className="text-[10px] text-text-dim font-mono uppercase tracking-wider">
                  Back to
                </div>
                <div className="text-sm font-bold font-display text-text-primary">
                  Home
                </div>
              </div>
            </Link>
          )}

          {nextStep ? (
            <Link
              href={`/${nextStep.slug}`}
              className="group flex items-center gap-3 text-right no-underline"
            >
              <div>
                <div className="text-[10px] text-text-dim font-mono uppercase tracking-wider">
                  Next
                </div>
                <div
                  className="text-sm font-bold font-display"
                  style={{ color: nextStep.color }}
                >
                  {nextStep.number} {nextStep.title}
                </div>
              </div>
              <motion.span
                className="text-text-dim group-hover:text-text-primary transition-colors text-lg"
                whileHover={{ x: 4 }}
              >
                →
              </motion.span>
            </Link>
          ) : (
            <Link
              href="/"
              className="group flex items-center gap-3 text-right no-underline"
            >
              <div>
                <div className="text-[10px] text-text-dim font-mono uppercase tracking-wider">
                  Back to
                </div>
                <div className="text-sm font-bold font-display text-text-primary">
                  Home
                </div>
              </div>
              <motion.span
                className="text-text-dim group-hover:text-text-primary transition-colors text-lg"
                whileHover={{ x: 4 }}
              >
                →
              </motion.span>
            </Link>
          )}
        </div>
      </nav>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-8 bg-surface-0">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 no-underline">
            <div className="w-7 h-7 rounded-[3px] bg-brand-red flex items-center justify-center text-white font-bold text-[10px] font-display">
              PS
            </div>
            <span className="text-sm text-text-muted font-display">
              FDE Pathway Studio
            </span>
          </Link>
          <div className="text-xs text-text-dim font-mono">
            Built by Jessy Padres
          </div>
        </div>
      </footer>
    </div>
  );
}
