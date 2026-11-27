import React from 'react';
import { Calendar, ExternalLink, Globe, Orbit, Radio } from 'lucide-react';
import { EXPERIENCE } from '../data/resumeData';

export const ExperienceSection: React.FC = () => {
  return (
    <section id="experience" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">SECTOR 03 // FIELD DEPLOYMENT</span>
          <h2 className="section-title">Professional Experience</h2>
          <p className="section-subtitle">
            Aerospace telemetry, autonomous control loops, CFD/FEA rocket fin analysis, and resilience systems engineering.
          </p>
        </div>

        <div className="experience-list">
          {EXPERIENCE.map((exp) => (
            <article key={exp.id} className="holo-panel experience-card">
              <div className="exp-top">
                <div>
                  <div className="exp-org-row">
                    <Orbit size={16} className="accent-icon" />
                    <a
                      href={exp.organizationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="exp-org-link"
                    >
                      {exp.organization}
                      <ExternalLink size={13} />
                    </a>
                  </div>
                  <h3 className="exp-role">{exp.role}</h3>
                </div>

                <div className="exp-badges">
                  <span className="meta-pill">
                    <Calendar size={13} /> {exp.period}
                  </span>
                  <span className="meta-pill">
                    <Globe size={13} /> {exp.mode}
                  </span>
                </div>
              </div>

              <div className="exp-highlights-grid">
                {exp.highlights.map((h) => (
                  <div key={h.label} className="exp-highlight-box">
                    <span className="exp-highlight-label">
                      <Radio size={12} /> {h.label}
                    </span>
                    <span className="exp-highlight-detail">{h.detail}</span>
                  </div>
                ))}
              </div>

              <ul className="tactical-list">
                {exp.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
