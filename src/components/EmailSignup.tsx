"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { motion, useSpring } from "motion/react";
import { getUiStrings } from "@/data/ui-translations";
import { supabase } from "@/lib/supabase";

const STORAGE_KEY = "amanogawa-lang";

export default function EmailSignup() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [langCode, setLangCode] = useState("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setLangCode(saved);

    function onLangChange(e: Event) {
      setLangCode((e as CustomEvent).detail || "en");
    }
    window.addEventListener("lang-change", onLangChange);
    return () => window.removeEventListener("lang-change", onLangChange);
  }, []);

  const ui = getUiStrings(langCode);

  // Magnetic button
  const buttonRef = useRef<HTMLButtonElement>(null);
  const magnetX = useSpring(0, { stiffness: 200, damping: 20 });
  const magnetY = useSpring(0, { stiffness: 200, damping: 20 });

  useEffect(() => {
    if ("ontouchstart" in window) return;

    function handleMouse(e: MouseEvent) {
      if (!buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const threshold = 120;
      if (dist < threshold) {
        const strength = 1 - dist / threshold;
        magnetX.set(dx * strength * 0.3);
        magnetY.set(dy * strength * 0.3);
      } else {
        magnetX.set(0);
        magnetY.set(0);
      }
    }

    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, [magnetX, magnetY]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(ui.emailError);
      return;
    }

    setLoading(true);
    const { error: dbError } = await supabase
      .from("signups")
      .insert({ email, lang: langCode });
    setLoading(false);

    if (dbError) {
      if (dbError.code === "23505") {
        setIsDuplicate(true);
        setSubmitted(true);
        return;
      }
      setError("Something went wrong. Please try again.");
      return;
    }

    setSubmitted(true);
  }

  return (
    <section className="relative py-24 md:py-32 px-6">
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(4px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-md mx-auto text-center"
      >
        {submitted ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-silver text-lg font-display">{ui.thankYou}</p>
            {isDuplicate ? (
              <p className="text-silver/50 text-sm font-body mt-2">
                Already subscribed.
              </p>
            ) : (
              <p className="text-text-secondary text-sm font-body mt-2">
                {ui.followUp}
              </p>
            )}
          </motion.div>
        ) : (
          <>
            <p className="text-glow text-xs tracking-[0.3em] uppercase text-silver/70 font-body mb-6 cursor-default">
              {ui.stayInformed}
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ui.placeholder}
                className="input-focus-glow flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-foreground font-body text-sm placeholder:text-text-secondary/50 focus:outline-none focus:border-silver/40 transition-colors"
              />
              <motion.button
                ref={buttonRef}
                type="submit"
                disabled={loading}
                className="ripple-container px-6 py-3 bg-silver/10 border border-silver/30 rounded-lg text-silver text-sm font-body tracking-wide hover:bg-silver/20 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed sm:w-auto"
                style={{ x: magnetX, y: magnetY, animation: loading ? "none" : "pulse-silver 3s ease-in-out infinite" }}
              >
                {loading ? "Sending\u2026" : ui.signUp}
              </motion.button>
            </form>
            {error && (
              <p className="text-red-400 text-xs font-body mt-2">{error}</p>
            )}
          </>
        )}
      </motion.div>
    </section>
  );
}
