import {
  FaCertificate,
  FaCloud,
  FaRobot,
  FaShieldAlt,
  FaEye,
} from "react-icons/fa";

import CertificatePreview from "./CertificatePreview";
import { certificateFiles } from "../data/portfolioAssets";
import { certificates } from "../data/portfolioKnowledge";

const icons = { oracle: FaCloud, ibm: FaRobot, cloud: FaCloud, cyber: FaShieldAlt, servicenow: FaCertificate };

function Certificates() {
  return (
    <section
      className="certificates"
      id="certificates"
      data-aos="zoom-in-up"
    >
      <h2>Certifications</h2>

      <div className="certificate-grid">
        {certificates.map((cert) => {
          const Icon = icons[cert.id];
          return (
            <div
              className="certificate-card"
              key={cert.title}
            >
              <div className="certificate-icon">
                <Icon />
              </div>

              <h3>{cert.title}</h3>

              <p>{cert.issuer}</p>

              <span className="certificate-year">
                {cert.year}
              </span>

              <CertificatePreview
                file={certificateFiles[cert.id]}
                title={cert.title}
                className="certificate-btn"
                label={`View ${cert.title} certificate`}
              >
                <FaEye aria-hidden="true" /> View Certificate
              </CertificatePreview>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Certificates;
