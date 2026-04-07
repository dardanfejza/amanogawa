"use client";

import { motion, useReducedMotion } from "motion/react";
import ScrollIndicator from "@/components/ScrollIndicator";

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-4">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 1.2, ease: "easeOut" }}
      >
        <h1 className="font-display text-4xl md:text-6xl lg:text-8xl text-foreground tracking-tight text-center">
          天の川
        </h1>
        <p className="mt-4 font-display text-lg md:text-xl text-silver italic text-center">
          amanogawa
        </p>
        <p className="mt-2 font-body text-sm text-text-secondary text-center">
          the river of heaven
        </p>
      </motion.div>

      <ScrollIndicator />
    </section>
  );
}
