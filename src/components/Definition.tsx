"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { translations, type Translation } from "@/data/translations";
import Typewriter from "./Typewriter";

const STORAGE_KEY = "amanogawa-lang";

const enTranslation = translations.find((t) => t.code === "en")!;

export default function Definition() {
  const [lang, setLang] = useState<Translation | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [titleRevealed, setTitleRevealed] = useState(false);

  // Load saved language preference
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const found = translations.find((t) => t.code === saved);
      if (found && found.code !== "en") {
        setLang(found);
        setHasInteracted(true);
      }
    }
  }, []);

  // Listen for language change events from other components
  useEffect(() => {
    function handleLangChange(e: Event) {
      const code = (e as CustomEvent<string>).detail;
      setHasInteracted(true);
      if (code === "en") {
        setLang(null);
        localStorage.removeItem(STORAGE_KEY);
      } else {
        const found = translations.find((t) => t.code === code);
        if (found) {
          setLang(found);
          localStorage.setItem(STORAGE_KEY, code);
        }
      }
    }
    window.addEventListener("lang-change", handleLangChange);
    return () => window.removeEventListener("lang-change", handleLangChange);
  }, []);

  // Outside-click dismiss for language picker
  useEffect(() => {
    if (!menuOpen) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  // Auto-focus search input when menu opens
  useEffect(() => {
    if (menuOpen) searchRef.current?.focus();
  }, [menuOpen]);

  // Title reveal: letter animation completes, then shimmer takes over
  // "a·ma·no·ga·wa" has 14 chars, at 50ms each = 700ms + buffer
  useEffect(() => {
    const timer = setTimeout(() => setTitleRevealed(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  function selectLang(t: Translation) {
    setHasInteracted(true);
    if (t.code === "en") {
      setLang(null);
      localStorage.removeItem(STORAGE_KEY);
    } else {
      setLang(t);
      localStorage.setItem(STORAGE_KEY, t.code);
    }
    window.dispatchEvent(new CustomEvent("lang-change", { detail: t.code }));
    setMenuOpen(false);
    setSearch("");
  }

  const displayText = lang ? lang.text : enTranslation.text;
  const displayDir = lang ? lang.direction : "ltr";
  const displayOrigin = lang ? lang.origin : enTranslation.origin;
  const currentName = lang ? lang.nativeName : "English";

  const filtered = translations.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.nativeName.toLowerCase().includes(search.toLowerCase())
  );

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
              key={lang?.code ?? "en"}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              dir={displayDir}
            >
              {!hasInteracted && !lang ? (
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

          {/* Language selector trigger - bottom right, half visible */}
          <div className="relative flex justify-end mt-6">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-white/20 hover:text-white/50 transition-colors text-sm font-body tracking-wide cursor-pointer select-none min-h-[44px] min-w-[44px] flex items-start justify-end"
              style={{
                clipPath: "inset(0 0 40% 0)",
                paddingBottom: "0.6em",
              }}
            >
              {currentName}
            </button>

            {/* Language picker dropdown */}
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  ref={menuRef}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute bottom-full right-0 mb-2 w-72 max-h-80 bg-[#0A0A12] border border-white/10 rounded-xl shadow-2xl shadow-black/60 overflow-hidden z-50"
                >
                  <div className="p-3 border-b border-white/5">
                    <input
                      ref={searchRef}
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search languages..."
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-foreground text-sm font-body placeholder:text-white/20 focus:outline-none focus:border-silver/30"
                    />
                  </div>

                  <div className="overflow-y-auto max-h-60 overscroll-contain">
                    {filtered.map((t) => (
                      <button
                        key={t.code}
                        onClick={() => selectLang(t)}
                        className={`w-full px-4 py-2.5 flex items-center gap-3 text-left hover:bg-white/5 transition-colors cursor-pointer ${
                          (lang?.code ?? "en") === t.code
                            ? "bg-silver/10 text-silver"
                            : "text-foreground/70"
                        }`}
                      >
                        <span className="text-base">{t.flag}</span>
                        <span className="text-sm font-body flex-1">
                          {t.name}
                        </span>
                        <span className="text-xs text-white/30 font-body">
                          {t.nativeName}
                        </span>
                      </button>
                    ))}
                    {filtered.length === 0 && (
                      <p className="px-4 py-6 text-center text-white/20 text-sm font-body">
                        No languages found
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
