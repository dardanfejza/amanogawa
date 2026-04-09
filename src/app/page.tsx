import GalaxyScene from "@/components/GalaxyScene";
import Hero from "@/components/Hero";
import RevealSection from "@/components/RevealSection";
import Definition from "@/components/Definition";
import EmailSignup from "@/components/EmailSignup";
import Marquee from "@/components/Marquee";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      {/* Background layers — all canvas/CSS effects with debug toggles */}
      <GalaxyScene />

      <main className="relative z-10 text-glow-soft">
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

        {/* Marquee strip — thematic text, language-aware */}
        <Marquee />

        {/* Footer */}
        <Footer />
      </main>
    </>
  );
}
