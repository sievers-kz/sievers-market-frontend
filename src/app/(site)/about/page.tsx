import type { Metadata } from "next";

import { AboutAudience } from "@/components/about/about-audience";
import { AboutFeedback } from "@/components/about/about-feedback";
import { AboutIntro } from "@/components/about/about-intro";
import { ABOUT_METADATA } from "@/components/about/about-labels";
import { AboutSteps } from "@/components/about/about-steps";
import { AboutVerification } from "@/components/about/about-verification";
import { Container } from "@/components/layout/container";

export const metadata: Metadata = {
  title: ABOUT_METADATA.title,
  description: ABOUT_METADATA.description,
  alternates: { canonical: "/about" },
};

/** «О нас» (`docs/pages/about.md`). Server Component, тексты в `about-labels.ts`. */
export default function AboutPage() {
  return (
    <main className="flex-1 bg-muted py-8 lg:py-12">
      <Container className="flex flex-col gap-8">
        <AboutIntro />
        <AboutSteps />
        <AboutAudience />
        <AboutVerification />
        <AboutFeedback />
      </Container>
    </main>
  );
}
