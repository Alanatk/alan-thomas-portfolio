
import {
  FaGithub,
  FaExternalLinkAlt,
  FaCode,
  FaLaptopCode,
} from "react-icons/fa";

import { projects } from "../data/portfolioKnowledge";

function tiltCard(event) {
  if (event.pointerType !== "mouse") return;

  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
  const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
  card.style.setProperty("--project-rotate-x", `${(0.5 - y) * 9}deg`);
  card.style.setProperty("--project-rotate-y", `${(x - 0.5) * 9}deg`);
}

function resetCard(event) {
  const { style } = event.currentTarget;
  style.removeProperty("--project-rotate-x");
  style.removeProperty("--project-rotate-y");
}

function Projects() {
  return (
    <section
      className="projects"
      id="projects"
      data-aos="fade-up"
    >
      <h2>Featured Projects</h2>

      <div className="projects-grid">
        {projects.map((project) => (
          <div
            className="project-tilt"
            key={project.title}
            onPointerMove={tiltCard}
            onPointerLeave={resetCard}
            onPointerCancel={resetCard}
          >
            <div className="project-card">
              <div className="project-icon">
                <FaLaptopCode />
              </div>

              <h3>{project.title}</h3>

              <p className="project-description">
                {project.description}
              </p>

              <div className="tech-stack">
                {project.tech.map((tech) => (
                  <span key={tech}>
                    <FaCode />
                    {tech}
                  </span>
                ))}
              </div>

              <div className="project-buttons">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${project.title} on GitHub`}
                >
                  <FaGithub />
                  GitHub
                </a>

                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View live demo of ${project.title}`}
                >
                  <FaExternalLinkAlt />
                  Live Demo
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Projects;
