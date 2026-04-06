import { seededRandom, r } from "@/lib/random";

// Demonstrate SSR-safe random: this value is identical on server and client
const demoSeed = r(seededRandom(42), 4);

export default function Home() {
  return (
    <main className="relative z-10">
      {/* Hero placeholder */}
      <section className="min-h-screen flex flex-col items-center justify-center px-4">
        <h1 className="font-display text-4xl md:text-6xl lg:text-8xl text-foreground tracking-tight">
          天の川
        </h1>
        <p className="mt-4 font-display text-lg md:text-xl text-silver italic">
          amanogawa
        </p>
        <p className="mt-2 font-body text-sm text-text-secondary">
          the river of heaven
        </p>
      </section>

      {/* Divider */}
      <div className="w-16 h-px bg-gradient-to-r from-transparent via-silver/30 to-transparent mx-auto" />

      {/* Definition placeholder */}
      <section className="py-16 md:py-24 px-4 max-w-2xl mx-auto">
        <h2 className="font-display text-2xl md:text-3xl text-foreground mb-4">
          Definition
        </h2>
        <p className="font-body text-base md:text-lg text-text-secondary leading-relaxed">
          A poetic term for the Milky Way in Japanese — literally &ldquo;river of
          heaven&rdquo; (天の川). Rooted in the Tanabata legend of Orihime and
          Hikoboshi, two lovers separated by the celestial river.
        </p>
        <p className="mt-4 font-body text-xs text-silver-dark">
          PRNG demo seed: {demoSeed}
        </p>
      </section>

      {/* Divider */}
      <div className="w-16 h-px bg-gradient-to-r from-transparent via-silver/30 to-transparent mx-auto" />

      {/* Signup placeholder */}
      <section className="py-16 md:py-24 px-4 max-w-md mx-auto text-center">
        <h2 className="font-display text-2xl md:text-3xl text-foreground mb-4">
          Stay Connected
        </h2>
        <p className="font-body text-base text-text-secondary mb-6">
          Email signup section — coming in Phase 7.
        </p>
      </section>

      {/* Footer placeholder */}
      <footer className="py-8 md:py-12 px-4 text-center border-t border-silver/10">
        <p className="font-body text-sm text-text-secondary">
          &copy; {new Date().getFullYear()} Amanogawa
        </p>
      </footer>
    </main>
  );
}
