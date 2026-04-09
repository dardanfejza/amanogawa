"use client";

import { useEffect, useRef, useCallback } from "react";

interface TypewriterProps {
  text: string;
  speed?: number;
  className?: string;
  prefix?: React.ReactNode;
}

export default function Typewriter({
  text,
  speed = 6,
  className,
  prefix,
}: TypewriterProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const textNodeRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const indexRef = useRef(0);
  const startedRef = useRef(false);
  const rafRef = useRef(0);
  const lastTickRef = useRef(0);

  const tick = useCallback(
    (timestamp: number) => {
      if (indexRef.current >= text.length) {
        // Done typing — hide cursor
        if (cursorRef.current) cursorRef.current.style.display = "none";
        return;
      }

      if (timestamp - lastTickRef.current >= speed) {
        lastTickRef.current = timestamp;
        indexRef.current++;
        if (textNodeRef.current) {
          textNodeRef.current.textContent = text.slice(0, indexRef.current);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    },
    [text, speed],
  );

  // Start typing when element enters viewport
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          observer.disconnect();
          if (cursorRef.current) cursorRef.current.style.display = "";
          lastTickRef.current = performance.now();
          rafRef.current = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [tick]);

  return (
    <div ref={wrapperRef} className="relative">
      {/* Invisible full text to reserve height */}
      <p
        className={className}
        aria-hidden="true"
        style={{ visibility: "hidden" }}
      >
        {prefix}
        {text}
      </p>
      {/* Visible typewriter overlay — direct DOM mutation, no React re-renders */}
      <p className={`${className} absolute inset-0`}>
        {prefix}
        <span ref={textNodeRef} />
        <span
          ref={cursorRef}
          className="inline-block w-[2px] h-[1em] bg-silver/60 align-middle ml-0.5 animate-pulse"
          style={{ display: "none" }}
        />
      </p>
    </div>
  );
}
