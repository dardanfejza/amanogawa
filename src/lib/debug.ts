// Shared mutable debug state — read by canvas draw loops each frame,
// written by DebugPanel. No React re-renders needed for canvas toggles.

export type DebugFlags = {
  cssGlow: boolean;
  nebulaCanvas: boolean;
  bgFillStars: boolean;
  bulgeStars: boolean;
  armStars: boolean;
  diskStars: boolean;
  particles: boolean;
  constellations: boolean;
  spotlight: boolean;
};

export const debugFlags: DebugFlags = {
  cssGlow: true,
  nebulaCanvas: true,
  bgFillStars: true,
  bulgeStars: true,
  armStars: true,
  diskStars: true,
  particles: true,
  constellations: true,
  spotlight: true,
};

// Version counter — incremented on each flag change, used as stable snapshot
let version = 0;

// Listeners for JSX component toggles (need React re-render)
type Listener = () => void;
const listeners: Listener[] = [];

export function subscribeDebug(fn: Listener) {
  listeners.push(fn);
  return () => {
    const i = listeners.indexOf(fn);
    if (i >= 0) listeners.splice(i, 1);
  };
}

export function getDebugVersion() {
  return version;
}

export function setDebugFlag(key: keyof DebugFlags, value: boolean) {
  debugFlags[key] = value;
  version++;
  listeners.forEach((fn) => fn());
}
