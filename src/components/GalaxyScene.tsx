"use client";

import { useSyncExternalStore } from "react";
import { debugFlags, subscribeDebug, getDebugVersion } from "@/lib/debug";
import NebulaLayer from "@/components/NebulaLayer";
import Starfield from "@/components/Starfield";
import Particles from "@/components/Particles";

import Spotlight from "@/components/Spotlight";
import DebugPanel from "@/components/DebugPanel";

export default function GalaxyScene() {
  useSyncExternalStore(subscribeDebug, getDebugVersion, getDebugVersion);
  const flags = debugFlags;

  return (
    <>
      {/* CSS nebula glow */}
      {flags.cssGlow && (
        <div className="nebula-glow" aria-hidden="true" />
      )}

      {/* Nebula clouds + galactic core — static Canvas 2D */}
      {flags.nebulaCanvas && <NebulaLayer />}

      {/* Floating particle orbs */}
      {flags.particles && <Particles />}

      {/* Generative starfield — Canvas 2D, animated */}
      <Starfield />


      {/* Cursor spotlight — CSS radial gradient, desktop only */}
      {flags.spotlight && <Spotlight />}

      {/* Debug toggle panel (dev only) */}
      <DebugPanel />
    </>
  );
}
