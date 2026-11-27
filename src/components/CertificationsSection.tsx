import React from 'react';
import { Award, ExternalLink, FolderOpen, ShieldCheck } from 'lucide-react';
import { ACHIEVEMENTS, CERTIFICATIONS, PROFILE } from '../data/resumeData';

export const CertificationsSection: React.FC = () => {
  return (
    <section id="certifications" className="section">
      <div className="container">
        <div className="section-header align-right-offset">
          <span className="section-tag">SECTOR 06 // HONORS &amp; CLEARANCE</span>
          <h2 className="section-title">Achievements &amp; Certifications</h2>
          <p className="section-subtitle">
            National drone technology honors, quantum machine learning credentials, data science, mobile, game development, and UI/UX certifications.
          </p>
        </div>

        {/* Key Achievement Beskar Spotlight */}
        {ACHIEVEMENTS.map((ach) => (
          <article key={ach.id} className="holo-panel honor-banner">
            <div className="honor-icon-wrap" aria-hidden="true">
              <Award size={32} />
            </div>
            <div className="honor-body">
              <span className="honor-tag">KEY ACHIEVEMENT // TOP DISTINCTION</span>
              <h3 className="honor-title">{ach.title}</h3>
              <p className="honor-event">{ach.event}</p>
              <p className="honor-desc">{ach.description}</p>
            </div>
            <a
              href={ach.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary honor-cta"
            >
              <span>Verify Award</span>
              <ExternalLink size={15} />
            </a>
          </article>
        ))}

        {/* Certifications Grid */}
        <div className="certs-grid">
          {CERTIFICATIONS.map((cert, idx) => (
            <article
              key={cert.id}
              className={`holo-panel cert-card ${cert.featured ? 'featured' : ''}`}
            >
              <div className="panel-header">
                <span className="panel-code">CERT // 0{idx + 1}</span>
                <ShieldCheck size={17} className="accent-icon" />
              </div>
              <h3 className="cert-title">{cert.title}</h3>
              <p className="cert-issuer">{cert.issuer}</p>
              <p className="cert-desc">{cert.description}</p>
              <a
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-inline accent cert-link"
              >
                <span>Open Credential</span>
                <ExternalLink size={13} />
              </a>
            </article>
          ))}
        </div>

        <div className="certs-footer-cta">
          <a
            href={PROFILE.certificatesFolder}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            <FolderOpen size={17} />
            <span>Browse Full Certificates Vault (Google Drive)</span>
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </section>
  );
};
