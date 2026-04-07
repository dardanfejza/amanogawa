"use client";

import { useState, useEffect } from "react";
import { getUiStrings } from "@/data/ui-translations";

const STORAGE_KEY = "amanogawa-lang";

export default function Marquee() {
  const [langCode, setLangCode] = useState("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setLangCode(saved);

    function onLangChange(e: Event) {
      setLangCode((e as CustomEvent<string>).detail || "en");
    }

    window.addEventListener("lang-change", onLangChange);
    return () => window.removeEventListener("lang-change", onLangChange);
  }, []);

  const text = getUiStrings(langCode).marquee;

  return (
    <div className="overflow-hidden border-y border-white/5 py-3">
      <div
        className="marquee-track whitespace-nowrap font-display text-sm tracking-[0.25em] text-silver-dark/50 uppercase"
        style={{ animation: "marquee-scroll 60s linear infinite" }}
      >
        <span>{text}</span>
        <span aria-hidden="true">{text}</span>
      </div>
    </div>
  );
}
