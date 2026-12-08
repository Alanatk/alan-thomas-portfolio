import { useEffect, useRef, useState } from "react";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import { TypeAnimation } from "react-type-animation";
import profile from "../assets/alan.png";
import { resume } from "../data/portfolioAssets";
import HeroAmbience, { FloatingTechnologies } from "./HeroAmbience";

function useHeroMotion(heroRef) {
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [small, setSmall] = useState(() => window.matchMedia("(max-width: 600px)").matches);
  const [compact, setCompact] = useState(() => window.matchMedia("(max-width: 1024px), (pointer: coarse)").matches);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const smallQuery = window.matchMedia("(max-width: 600px)");
    const compactQuery = window.matchMedia("(max-width: 1024px), (pointer: coarse)");
    const syncPreferences = () => {
      setReduced(reducedQuery.matches);
      setSmall(smallQuery.matches);
      setCompact(compactQuery.matches);
    };
    const syncVisibility = () => setVisible(!document.hidden);
    syncPreferences();
    syncVisibility();
    reducedQuery.addEventListener("change", syncPreferences);
    smallQuery.addEventListener("change", syncPreferences);
    compactQuery.addEventListener("change", syncPreferences);
    document.addEventListener("visibilitychange", syncVisibility);

    const observer = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
      : null;
    observer?.observe(heroRef.current);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
      reducedQuery.removeEventListener("change", syncPreferences);
      smallQuery.removeEventListener("change", syncPreferences);
      compactQuery.removeEventListener("change", syncPreferences);
    };
  }, [heroRef]);

  return { active: inView && visible && !reduced, reduced, small, compact };
}

function Hero() {
  const heroRef = useRef(null);
  const motion = useHeroMotion(heroRef);

  return (
    <section className="hero" id="home" data-aos="fade-up" ref={heroRef} data-motion-active={motion.active}>
      <HeroAmbience heroRef={heroRef} {...motion} />

      {/* Left Side */}
      <div className="hero-text">

        <p className="hello"> Hello, I'm</p>

        <h1>Alan Thomas</h1>

        {motion.reduced ? <h2 className="typing">MCA Student</h2> : <TypeAnimation
          sequence={[
            "MCA Student",
            2000,
            "Cloud Enthusiast",
            2000,
            "DevOps Learner",
            2000,
            "Full Stack Developer",
            2000,
            "Cyber Security Enthusiast",
            2000,
          ]}
          wrapper="h2"
          speed={50}
          repeat={Infinity}
          className="typing"
        />}

        <p className="description">
          Passionate about Cloud Computing, DevOps, Cyber Security,
          and Full-Stack Web Development. I enjoy building modern
          web applications and continuously learning new technologies.
        </p>

        {/* Buttons */}
        <div className="buttons">
         <a
            href={resume}
            download="ALAN THOMAS.pdf"
            className="btn"
         >
           Download Resume
        </a>

         <a href="#projects" className="btn outline">
            View Projects
        </a>
        </div>

        {/* Social Icons */}
        <div className="social-icons">

          <a
            href="https://github.com/Alanatk"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaGithub />
          </a>

          <a
            href="https://www.linkedin.com/in/alan-thomas-b30885276/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaLinkedin />
          </a>

          <a href="mailto:alanthomask77@gmail.com">
            <FaEnvelope />
          </a>

        </div>

      </div>

      {/* Right Side */}
      <div className="hero-image">
        <div className="hero-portrait">
          <img src={profile} alt="Alan Thomas" />
          <FloatingTechnologies />
        </div>
      </div>

    </section>
  );
}

export default Hero;
