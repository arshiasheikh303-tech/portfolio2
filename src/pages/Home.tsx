import { Hero } from "@/components/Hero";
import { WorkSection } from "@/components/WorkSection";
import { Skills } from "@/components/Skills";
import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { useDocumentMeta } from "@/lib/useDocumentMeta";
import { profile } from "@/content/profile";

export default function Home() {
  useDocumentMeta(`${profile.name} — ${profile.title}`, profile.tagline);
  return (
    <>
      <Hero />
      <WorkSection />
      <Skills />
      <About />
      <Contact />
    </>
  );
}
