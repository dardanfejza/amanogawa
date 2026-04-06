"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Typewriter from "./Typewriter";

const STORAGE_KEY = "amanogawa-lang";

const englishDefinition =
  "the luminous river of stars that arcs across the summer night sky of Japan, known to the rest of the world as the Milky Way. In Japanese cosmology, the amanogawa is not merely an astronomical phenomenon but a sacred waterway — the celestial river that separates two eternal lovers. Each year on the seventh night of the seventh month, the weaver princess Orihime descends from her loom among the stars of Vega, and the cowherd Hikoboshi crosses from his place near Altair, meeting upon a bridge of magpies that spans the flowing light. The river itself is said to shimmer with the tears of their longing, each star a whispered promise carried on the current of heaven. To look upward on a clear night and trace its pale band is to witness the oldest love story ever told — written not in ink, but in light, across the infinite dark.";

const englishOrigin =
  "Japanese \u5929\u306E\u5DDD (ama-no-gawa), literally \u2018river of heaven.\u2019 From the Tanabata (\u4E03\u5915) festival legend: Orihime (\u7E54\u59EB, the star Vega), a weaver, and Hikoboshi (\u5F66\u661F, the star Altair), a cowherd, are lovers separated by the celestial river and permitted to meet only once a year, on the seventh day of the seventh lunar month.";

export default function Definition() {
  const [lang, setLang] = useState<string>("en");
  const [hasInteracted, setHasInteracted] = useState(false);
  const [titleRevealed, setTitleRevealed] = useState(false);

  // Load saved language preference
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved !== "en") {
      setLang(saved);
      setHasInteracted(true);
    }
  }, []);

  // Listen for language change events (Phase 6 will dispatch these)
  useEffect(() => {
    function handleLangChange(e: Event) {
      const detail = (e as CustomEvent<string>).detail;
      setHasInteracted(true);
      setLang(detail);
      if (detail === "en") {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, detail);
      }
    }
    window.addEventListener("lang-change", handleLangChange);
    return () => window.removeEventListener("lang-change", handleLangChange);
  }, []);

  // Title reveal: letter animation completes, then shimmer takes over
  // "a\u00B7ma\u00B7no\u00B7ga\u00B7wa" has 14 chars, at 50ms each = 700ms + buffer
  useEffect(() => {
    const timer = setTimeout(() => setTitleRevealed(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Phase 5: only English. Phase 6 will add translations data.
  const displayText = englishDefinition;
  const displayOrigin = englishOrigin;
  const displayDir = "ltr";

  const titleWord = "a\u00B7ma\u00B7no\u00B7ga\u00B7wa";
  const titleChars = titleWord.split("");

  return (
    <section className="relative pt-8 pb-24 md:pt-12 md:pb-32 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Dictionary header */}
        <motion.div
          initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          {/* Word — letter-by-letter reveal with spring stagger */}
          <h2
            className={`font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight ${titleRevealed ? "text-shimmer" : "text-foreground"}`}
          >
            {titleRevealed
              ? titleWord
              : titleChars.map((char, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 20,
                      delay: i * 0.05,
                    }}
                    className="inline-block"
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))}
          </h2>

          {/* Kanji secondary line */}
          <p className="font-display text-xl sm:text-2xl text-silver-dark/60 mt-2 tracking-wide">
            {"\u5929\u306E\u5DDD"}
          </p>

          {/* Pronunciation + part of speech */}
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mt-3">
            <span className="text-text-secondary font-body text-base sm:text-lg cursor-default">
              /\u02CCɑ\u02D0m\u0251\u02D0no\u02D0\u02C8\u0261\u0251\u02D0w\u0251\u02D0/
            </span>
            <span className="text-silver/60 font-display italic text-base sm:text-lg cursor-default">
              noun
            </span>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-white/10 mt-5" />
        </motion.div>

        {/* Definition body */}
        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={lang}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              dir={displayDir}
            >
              {!hasInteracted && lang === "en" ? (
                <Typewriter
                  text={displayText}
                  speed={18}
                  className="font-display text-xl sm:text-2xl md:text-3xl leading-relaxed text-foreground/90"
                />
              ) : (
                <p className="font-display text-xl sm:text-2xl md:text-3xl leading-relaxed text-foreground/90">
                  {displayText}
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Etymology / origin line */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 pt-5 border-t border-white/5"
          >
            <p
              className="text-text-secondary/60 font-body text-xs sm:text-sm leading-relaxed"
              dir={displayDir}
            >
              {displayOrigin}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
