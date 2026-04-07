import Starfield from "@/components/Starfield";
import Particles from "@/components/Particles";
import Constellations from "@/components/Constellations";
import Spotlight from "@/components/Spotlight";
import Hero from "@/components/Hero";
import RevealSection from "@/components/RevealSection";
import Definition from "@/components/Definition";
import EmailSignup from "@/components/EmailSignup";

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

        {/* Definition section — dictionary layout with animated reveals */}
        <RevealSection>
          <Definition />
        </RevealSection>

        {/* Divider */}
        <div className="w-16 h-px bg-gradient-to-r from-transparent via-silver/30 to-transparent mx-auto" />

        {/* Email signup section */}
        <RevealSection>
          <EmailSignup />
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
