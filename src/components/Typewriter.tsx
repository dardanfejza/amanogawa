"use client";

import { useState, useEffect, useRef } from "react";

interface TypewriterProps {
  text: string;
  speed?: number;
  className?: string;
  prefix?: React.ReactNode;
}

export default function Typewriter({
  text,
  speed = 18,
  className,
  prefix,
}: TypewriterProps) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    if (displayed.length >= text.length) return;

    const timeout = setTimeout(() => {
      setDisplayed(text.slice(0, displayed.length + 1));
    }, speed);

    return () => clearTimeout(timeout);
  }, [started, displayed, text, speed]);

  return (
    <div ref={ref} className="relative">
      {/* Invisible full text to reserve height */}
      <p className={className} aria-hidden="true" style={{ visibility: "hidden" }}>
        {prefix}
        {text}
      </p>
      {/* Visible typewriter overlay */}
      <p className={`${className} absolute inset-0`}>
        {prefix}
        {started ? displayed : "\u00A0"}
        {started && displayed.length < text.length && (
          <span className="inline-block w-[2px] h-[1em] bg-silver/60 align-middle ml-0.5 animate-pulse" />
        )}
      </p>
    </div>
  );
}
