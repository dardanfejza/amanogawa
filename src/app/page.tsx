import Starfield from "@/components/Starfield";
import Particles from "@/components/Particles";
import Constellations from "@/components/Constellations";
import Spotlight from "@/components/Spotlight";
import Hero from "@/components/Hero";
import RevealSection from "@/components/RevealSection";

export default function Home() {
  return (
    <>
      {/* Nebula glow — CSS radial gradient behind canvas */}
      <div className="nebula-glow" aria-hidden="true" />

      {/* Floating particle orbs — CSS-animated, z-0, behind starfield */}
      <Particles />

      {/* Generative starfield — Canvas 2D, fixed behind all content */}
      <Starfield />

      {/* Constellation lines — Canvas 2D, cursor-reveal on desktop */}
      <Constellations />

      {/* Cursor spotlight — CSS radial gradient, desktop only */}
      <Spotlight />

      <main className="relative z-10">
        {/* Hero section — entrance animation + scroll indicator */}
        <Hero />

        {/* Divider */}
        <div className="w-16 h-px bg-gradient-to-r from-transparent via-silver/30 to-transparent mx-auto" />

        {/* Definition placeholder */}
        <RevealSection>
          <section className="py-16 md:py-24 px-4 max-w-2xl mx-auto">
            <h2 className="font-display text-2xl md:text-3xl text-foreground mb-4">
              Definition
            </h2>
            <p className="font-body text-base md:text-lg text-text-secondary leading-relaxed">
              A poetic term for the Milky Way in Japanese — literally &ldquo;river of
              heaven&rdquo; (天の川). Rooted in the Tanabata legend of Orihime and
              Hikoboshi, two lovers separated by the celestial river.
            </p>
          </section>
        </RevealSection>

        {/* Divider */}
        <div className="w-16 h-px bg-gradient-to-r from-transparent via-silver/30 to-transparent mx-auto" />

        {/* Signup placeholder */}
        <RevealSection>
          <section className="py-16 md:py-24 px-4 max-w-md mx-auto text-center">
            <h2 className="font-display text-2xl md:text-3xl text-foreground mb-4">
              Stay Connected
            </h2>
            <p className="font-body text-base text-text-secondary mb-6">
              Email signup section — coming in Phase 7.
            </p>
          </section>
        </RevealSection>

        {/* Footer placeholder */}
        <RevealSection>
          <footer className="py-8 md:py-12 px-4 text-center border-t border-silver/10">
            <p className="font-body text-sm text-text-secondary">
              &copy; {new Date().getFullYear()} Amanogawa
            </p>
          </footer>
        </RevealSection>
      </main>
    </>
  );
}
