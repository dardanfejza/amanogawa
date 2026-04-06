"use client";

import { motion } from "motion/react";

export default function ScrollIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.5, duration: 1 }}
      className="absolute bottom-8"
    >
      <div
        className="w-5 h-8 rounded-full border-2 border-silver/40 flex items-start justify-center p-1"
        style={{ animation: "bounce-subtle 2s ease-in-out infinite" }}
      >
        <div className="w-1 h-2 rounded-full bg-silver/60" />
      </div>
    </motion.div>
  );
}
