"use client";

import { useState, useSyncExternalStore } from "react";
import { debugFlags, setDebugFlag, subscribeDebug, getDebugVersion } from "@/lib/debug";
import type { DebugFlags } from "@/lib/debug";

const LABELS: { key: keyof DebugFlags; label: string }[] = [
  { key: "cssGlow", label: "CSS Glow" },
  { key: "nebulaCanvas", label: "Nebula Canvas" },
  { key: "bgFillStars", label: "BG Fill Stars" },
  { key: "bulgeStars", label: "Bulge Stars" },
  { key: "armStars", label: "Arm Stars" },
  { key: "diskStars", label: "Disk Stars" },
  { key: "particles", label: "Particles" },
  { key: "constellations", label: "Constellations" },
  { key: "spotlight", label: "Spotlight" },
];

export default function DebugPanel() {
  const [open, setOpen] = useState(false);
  // Subscribe to version counter for stable snapshot, read flags directly
  useSyncExternalStore(subscribeDebug, getDebugVersion, getDebugVersion);
  const flags = debugFlags;

  if (process.env.NODE_ENV !== "development") return null;

  return (
    <div className="fixed bottom-4 right-4 z-[200] font-body text-xs">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="bg-bg-card/80 border border-silver-dark/30 text-silver-dark px-2 py-1 rounded hover:text-foreground transition-colors"
        >
          Debug
        </button>
      ) : (
        <div className="bg-bg-card/90 backdrop-blur-sm border border-silver-dark/30 rounded-lg p-3 min-w-[160px]">
          <div className="flex justify-between items-center mb-2">
            <span className="text-silver font-medium">Layers</span>
            <button
              onClick={() => setOpen(false)}
              className="text-silver-dark hover:text-foreground"
            >
              ✕
            </button>
          </div>
          <div className="space-y-1">
            {LABELS.map(({ key, label }) => (
              <label
                key={key}
                className="flex items-center gap-2 cursor-pointer hover:text-foreground text-silver-dark transition-colors"
              >
                <input
                  type="checkbox"
                  checked={flags[key]}
                  onChange={(e) => setDebugFlag(key, e.target.checked)}
                  className="accent-silver"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
