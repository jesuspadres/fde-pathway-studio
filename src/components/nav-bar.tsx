"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";

export default function NavBar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/90 backdrop-blur-md shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <div className="w-9 h-9 rounded-[3px] bg-brand-red flex items-center justify-center text-white font-bold text-base font-display">
            PS
          </div>
          <div>
            <span className="text-[15px] font-bold text-text-primary font-display">
              FDE Pathway Studio
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/strategize"
            className="text-[13px] text-text-muted hover:text-text-primary transition-colors font-display hidden md:block no-underline"
          >
            Strategize
          </Link>
          <Link
            href="/design"
            className="text-[13px] text-text-muted hover:text-text-primary transition-colors font-display hidden md:block no-underline"
          >
            Design
          </Link>
          <Link
            href="/simulate"
            className="text-[13px] text-text-muted hover:text-text-primary transition-colors font-display hidden md:block no-underline"
          >
            Simulate
          </Link>
          <Link
            href="/analyze"
            className="text-[13px] text-text-muted hover:text-text-primary transition-colors font-display hidden md:block no-underline"
          >
            Analyze
          </Link>
          <a
            href="https://www.bland.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2 bg-brand-red text-white text-[13px] font-bold font-display rounded-[3px] btn-glow cursor-pointer no-underline"
          >
            About Bland AI
          </a>
        </div>
      </div>
    </motion.nav>
  );
}
