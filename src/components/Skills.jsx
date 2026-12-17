import {
  FaAws, FaCss3Alt, FaDocker, FaGitAlt, FaGithub, FaHtml5, FaJava,
  FaJs, FaLinux, FaNodeJs, FaPython, FaReact,
} from "react-icons/fa";
import {
  SiC, SiCplusplus, SiDjango, SiExpress, SiFlask, SiGooglecloud, SiJenkins,
  SiJupyter, SiKeras, SiKubernetes, SiMongodb, SiMysql, SiNextdotjs,
  SiNumpy, SiPandas, SiPostgresql, SiPostman, SiScikitlearn, SiSqlite,
  SiStreamlit, SiTailwindcss, SiTensorflow, SiTerraform, SiVite,
} from "react-icons/si";
import { TbBrandAzure, TbBrandVscode } from "react-icons/tb";
import {
  FiBarChart2, FiCloud, FiCode, FiCpu, FiDatabase, FiLayers,
  FiMonitor, FiServer, FiTool, FiZap,
} from "react-icons/fi";
import { skillCategories } from "../data/portfolioKnowledge";

const categoryIcons = {
  "Frontend Development": FiMonitor,
  "Backend Development": FiServer,
  Databases: FiDatabase,
  "Cloud & DevOps": FiCloud,
  "AI & Machine Learning": FiCpu,
  "Programming & Tools": FiTool,
};

const skillIcons = {
  HTML5: FaHtml5,
  CSS3: FaCss3Alt,
  JavaScript: FaJs,
  "React.js": FaReact,
  "Next.js": SiNextdotjs,
  "Tailwind CSS": SiTailwindcss,
  Vite: SiVite,
  Python: FaPython,
  Django: SiDjango,
  "Django REST Framework": FiLayers,
  Flask: SiFlask,
  "Node.js": FaNodeJs,
  "Express.js": SiExpress,
  "REST APIs": FiZap,
  MySQL: SiMysql,
  PostgreSQL: SiPostgresql,
  SQLite: SiSqlite,
  MongoDB: SiMongodb,
  SQL: FiDatabase,
  Docker: FaDocker,
  Kubernetes: SiKubernetes,
  Terraform: SiTerraform,
  Jenkins: SiJenkins,
  AWS: FaAws,
  "Oracle Cloud (OCI)": FiCloud,
  "Google Cloud": SiGooglecloud,
  Azure: TbBrandAzure,
  Linux: FaLinux,
  TensorFlow: SiTensorflow,
  "Scikit-learn": SiScikitlearn,
  Pandas: SiPandas,
  NumPy: SiNumpy,
  Keras: SiKeras,
  Matplotlib: FiBarChart2,
  Streamlit: SiStreamlit,
  Java: FaJava,
  C: SiC,
  "C++": SiCplusplus,
  Git: FaGitAlt,
  GitHub: FaGithub,
  Postman: SiPostman,
  "VS Code": TbBrandVscode,
  Jupyter: SiJupyter,
};

function Skills() {
  return (
    <section className="skills" id="skills">
      <h2>My Skills</h2>

      <div className="skills-grid" data-aos="zoom-in">
        {skillCategories.map(({ title, skills }) => {
          const CategoryIcon = categoryIcons[title] ?? FiCode;
          return (
            <div className="skill-card" key={title}>
              <h3><CategoryIcon aria-hidden="true" />{title}</h3>
              <ul>
                {skills.map((skill) => {
                  const Icon = skillIcons[skill] ?? FiCode;
                  return (
                    <li key={skill}>
                      <Icon aria-hidden="true" />
                      {skill}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Skills;
