import { Component, lazy, Suspense, useEffect, useState } from "react";
import { FaDocker, FaGitAlt, FaJs, FaPython, FaReact } from "react-icons/fa";
import { SiDjango } from "react-icons/si";
import "./HeroAmbience.css";

const HeroNetwork = lazy(() => import("./HeroNetwork"));

const technologies = [
  ["python", FaPython],
  ["react", FaReact],
  ["docker", FaDocker],
  ["django", SiDjango],
  ["javascript", FaJs],
  ["git", FaGitAlt],
];

export function FloatingTechnologies() {
  return (
    <div className="hero-technologies" aria-hidden="true">
      {technologies.map(([name, Icon]) => (
        <span className={`hero-technology hero-technology--${name}`} key={name}><Icon /></span>
      ))}
    </div>
  );
}

class NetworkBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HeroAmbience({ heroRef, active, small, compact, reduced }) {
  const [canRender, setCanRender] = useState(null);

  useEffect(() => {
    if (!active || small || canRender !== null || !window.ResizeObserver) return;

    const prepare = () => {
      try {
        const gl = document.createElement("canvas").getContext("webgl2", {
          failIfMajorPerformanceCaveat: true,
          powerPreference: "low-power",
        });
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        setCanRender(Boolean(gl));
      } catch {
        setCanRender(false);
      }
    };

    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(prepare, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }

    const id = window.setTimeout(prepare, 200);
    return () => window.clearTimeout(id);
  }, [active, small, canRender]);

  return (
    <div className="hero-ambience" aria-hidden="true">
      {canRender && !small && !reduced && (
        <NetworkBoundary>
          <Suspense fallback={null}>
            <HeroNetwork heroRef={heroRef} active={active} compact={compact} />
          </Suspense>
        </NetworkBoundary>
      )}
    </div>
  );
}
