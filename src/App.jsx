import "./App.css";
import { useLayoutEffect } from "react";

import ChatWidget from "./components/ChatWidget";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Education from "./components/Education";
import Certificates from "./components/Certificates";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import Experience from "./components/Experience";

function App() {
  useLayoutEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Reveal each section once, then stop observing it.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.replace("awaiting-reveal", "revealed");
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -120px" });
    document.querySelectorAll("[data-aos]").forEach((section) => {
      section.classList.add("awaiting-reveal");
      observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Education />
      <Certificates />
      <Contact />
      <Footer />
      <ScrollToTop />
      <ChatWidget />
    </>
  );
}

export default App;
