"use client";

import { useEffect, useRef, useState } from "react";

export default function Spotlight() {
  const [isTouch, setIsTouch] = useState(false);
  const elRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);

  useEffect(() => {
    // Upfront touch detection
    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) {
      setIsTouch(true);
      return;
    }

    function handleTouch() {
      setIsTouch(true);
    }

    function handleMouse(e: MouseEvent) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        if (elRef.current) {
          elRef.current.style.setProperty("--spotlight-x", `${e.clientX}px`);
          elRef.current.style.setProperty("--spotlight-y", `${e.clientY}px`);
        }
      });
    }

    window.addEventListener("mousemove", handleMouse, { passive: true });
    window.addEventListener("touchstart", handleTouch, { once: true });

    return () => {
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("touchstart", handleTouch);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (isTouch) return null;

  return (
    <div
      ref={elRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[3]"
      style={{
        background: "radial-gradient(200px circle at var(--spotlight-x, -200px) var(--spotlight-y, -200px), rgba(192, 192, 208, 0.08), transparent 100%)",
      }}
    />
  );
}
