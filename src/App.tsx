import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import SparkleTrail from "@/components/SparkleTrail";
import Home from "@/pages/Home";
import CaseStudy from "@/pages/CaseStudy";

/** Scroll to #anchor on navigation, otherwise reset to top. */
function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (hash) {
      // wait a tick so the target page has rendered
      requestAnimationFrame(() =>
        document.querySelector(hash)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }),
      );
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-[#04101a]"
      >
        Skip to content
      </a>
      <ScrollToHash />
      <Nav />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="*" element={<CaseStudy />} />
        </Routes>
      </main>
      <Footer />
      <ChatWidget />
      <SparkleTrail />
    </>
  );
}
