import type { ReactElement } from "react";

import { Navbar } from "../components/landing/Navbar";
import { HeroSection } from "../components/landing/HeroSection";
import { FeaturesSection } from "../components/landing/FeaturesSection";
import { HowItWorks } from "../components/landing/HowItWorks";
import { SuiteSection } from "../components/landing/SuiteSection";
import { DashboardPreviewSection } from "../components/landing/DashboardPreviewSection";
import { BenefitsSection } from "../components/landing/BenefitsSection";
import { TestimonialsSection } from "../components/landing/TestimonialsSection";
import { FAQSection } from "../components/landing/FAQSection";
import { CTASection } from "../components/landing/CTASection";
import { Footer } from "../components/landing/Footer";

export default function Landing(): ReactElement {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] overflow-x-hidden">
      <Navbar />
      <main className="bg-[var(--bg)]">
        <HeroSection />
        <FeaturesSection />
        <HowItWorks />
        <SuiteSection />
        <DashboardPreviewSection />
        <BenefitsSection />
        <TestimonialsSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
