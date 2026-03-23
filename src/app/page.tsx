"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView, useScroll } from "motion/react";
import NavBar from "@/components/nav-bar";
import { STEPS } from "@/data/steps";

/* ─── Floating decoration dots ───────────────────── */

const FLOATING_DOTS = [
  { color: "#CA071A", size: 14, left: "12%", top: "28%", delay: 0, duration: 9 },
  { color: "#F9A900", size: 9, left: "82%", top: "22%", delay: 1.8, duration: 11 },
  { color: "#1C54A5", size: 11, left: "68%", top: "68%", delay: 0.6, duration: 10 },
  { color: "#5E007E", size: 7, left: "22%", top: "62%", delay: 2.5, duration: 12 },
  { color: "#059669", size: 10, left: "88%", top: "48%", delay: 1.2, duration: 8 },
  { color: "#CA071A", size: 6, left: "45%", top: "18%", delay: 3.0, duration: 13 },
  { color: "#F9A900", size: 8, left: "35%", top: "75%", delay: 0.4, duration: 9.5 },
  { color: "#1C54A5", size: 5, left: "92%", top: "72%", delay: 2.0, duration: 11 },
];

/* ─── Step card component ───────────────────────── */

function StepCard({
  step,
  index,
}: {
  step: (typeof STEPS)[0];
  index: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 0.5,
        delay: index * 0.12,
        ease: [0.25, 0.1, 0.25, 1],
      }}
    >
      <Link
        href={`/${step.slug}`}
        className="group block bg-white border border-border rounded-[3px] p-8 no-underline transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
        style={{
          borderTopColor: step.color,
          borderTopWidth: "3px",
        }}
      >
        {/* Step number + title */}
        <div className="flex items-baseline gap-4 mb-4">
          <span
            className="text-5xl font-extrabold font-display leading-none"
            style={{ color: step.color }}
          >
            {step.number}
          </span>
          <span
            className="text-xs font-bold uppercase tracking-[0.15em] font-mono"
            style={{ color: step.color }}
          >
            {step.title}
          </span>
        </div>

        {/* Heading */}
        <h3 className="text-xl font-bold text-text-primary font-display mb-2">
          {step.heading}
        </h3>

        {/* Description */}
        <p className="text-sm text-text-muted leading-relaxed mb-6">
          {step.description}
        </p>

        {/* Features */}
        <div className="space-y-2.5">
          {step.features.map((f) => (
            <div key={f.name} className="flex gap-2.5">
              <div
                className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                style={{ backgroundColor: step.color }}
              />
              <div>
                <span className="text-[13px] font-semibold text-text-primary">
                  {f.name}
                </span>
                <span className="text-xs text-text-dim ml-1.5">{f.desc}</span>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-8 flex items-center gap-2">
          <span
            className="text-[13px] font-bold font-display transition-colors"
            style={{ color: step.color }}
          >
            Explore {step.title.charAt(0) + step.title.slice(1).toLowerCase()}
          </span>
          <motion.span
            className="text-sm"
            style={{ color: step.color }}
            whileHover={{ x: 4 }}
          >
            →
          </motion.span>
        </div>
      </Link>
    </motion.div>
  );
}

/* ─── Animated section wrapper ──────────────────── */

function AnimatedSection({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{
        duration: 0.7,
        delay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Main page ─────────────────────────────────── */

export default function Home() {
  const studioRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();

  const scrollToStudio = () => {
    studioRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen">
      {/* ─── Scroll progress bar ──────────────────── */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-brand-red z-[60] origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      {/* ─── Navigation ──────────────────────────── */}
      <NavBar />

      {/* ─── Hero Section ────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center hero-gradient grain overflow-hidden">
        {/* Floating decorative dots */}
        {FLOATING_DOTS.map((dot, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full opacity-20"
            style={{
              width: dot.size,
              height: dot.size,
              backgroundColor: dot.color,
              left: dot.left,
              top: dot.top,
            }}
            animate={{
              y: [0, -20, -10, -25, 0],
              x: [0, 8, -5, 10, 0],
              scale: [1, 1.1, 0.95, 1.05, 1],
            }}
            transition={{
              duration: dot.duration,
              delay: dot.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        <div className="relative max-w-4xl mx-auto px-8 text-center pt-20">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-border px-4 py-1.5 rounded-full mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse-dot" />
            <span className="text-xs font-semibold text-text-muted font-mono">
              Forward Deployed Engineer Demo
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.35,
              ease: [0.25, 0.1, 0.25, 1],
            }}
            className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-text-primary leading-[1.08] tracking-tight"
          >
            AI phone agents built for{" "}
            <span className="relative">
              <span className="relative z-10">real conversations</span>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: 0.6,
                  delay: 1.0,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                className="absolute bottom-1 left-0 right-0 h-3 bg-brand-red/10 -z-0 origin-left rounded-[3px]"
              />
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.55,
              ease: [0.25, 0.1, 0.25, 1],
            }}
            className="text-lg text-text-muted mt-6 max-w-2xl mx-auto leading-relaxed font-display"
          >
            See how a Conversational Pathway handles an insurance
            claims intake — from first greeting to claim resolution.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-10"
          >
            <button
              onClick={scrollToStudio}
              className="group px-8 py-3.5 bg-brand-red text-white text-[15px] font-bold font-display rounded-[3px] btn-glow cursor-pointer inline-flex items-center gap-2"
            >
              Explore the Studio
              <motion.span
                animate={{ y: [0, 4, 0] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="text-lg"
              >
                ↓
              </motion.span>
            </button>
          </motion.div>

          {/* Author credit */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.9 }}
            className="text-xs text-text-dim mt-8 font-mono"
          >
            Built by Jessy Padres
          </motion.p>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-6 h-10 rounded-full border-2 border-border-accent flex items-start justify-center p-1.5"
          >
            <motion.div
              animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-1.5 h-1.5 rounded-full bg-text-dim"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* ─── 4-Step Cards Section ────────────────── */}
      <section ref={studioRef} className="py-24 px-8 bg-surface-1">
        <div className="max-w-6xl mx-auto">
          {/* Section header */}
          <AnimatedSection className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-red font-mono">
              Agent Development Platform
            </span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-text-primary mt-4 tracking-tight">
              The complete agent lifecycle
            </h2>
            <p className="text-base text-text-muted mt-4 max-w-2xl mx-auto leading-relaxed font-display">
              Strategize, design, simulate, and analyze — the complete FDE
              workflow for building enterprise AI phone agents.
            </p>
          </AnimatedSection>

          {/* Step cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {STEPS.map((step, i) => (
              <StepCard key={step.slug} step={step} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── Integration logos section ───────────── */}
      <section className="py-20 px-8 bg-surface-0">
        <AnimatedSection className="max-w-5xl mx-auto text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-text-dim font-mono">
            Integrates With
          </span>
          <div className="flex flex-wrap justify-center gap-x-10 gap-y-6 mt-8">
            {[
              "Salesforce",
              "Twilio",
              "Slack",
              "HubSpot",
              "Zapier",
              "Guidewire",
            ].map((name, i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
                className="text-sm font-semibold text-text-dim/60 font-display hover:text-text-muted transition-colors"
              >
                {name}
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ─── Footer ─────────────────────────────── */}
      <footer className="border-t border-border py-12 px-8 bg-surface-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-[3px] bg-brand-red flex items-center justify-center text-white font-bold text-sm font-display">
              B
            </div>
            <span className="text-sm text-text-muted font-display">
              FDE Pathway Studio
            </span>
          </div>
          <div className="text-xs text-text-dim font-mono">
            Built by Jessy Padres
          </div>
        </div>
      </footer>
    </div>
  );
}
