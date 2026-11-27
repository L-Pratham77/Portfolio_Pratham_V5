import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Cpu,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  MapPin,
  Printer,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import {
  CERTIFICATIONS,
  PROFILE,
  PROJECTS,
  TOTAL_SKILL_COUNT,
} from '../data/resumeData';

export const HeroSection: React.FC = () => {
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PROFILE.roles.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section id="home" className="section hero-section">
      <div className="container hero-grid">
        <div className="hero-content">
          <div className="status-pill">
            <span className="status-pulse" aria-hidden="true" />
            <span>{PROFILE.status}</span>
          </div>

          <p className="hero-kicker">
            HOLONET DOSSIER // SECTOR 01 — {PROFILE.location.toUpperCase()}
          </p>

          <h1 className="hero-title">
            <span className="hero-greeting">HELLO, I&apos;M</span>
            <span className="hero-name">{PROFILE.name}</span>
          </h1>

          <div className="hero-role-bar">
            <span className="role-prompt">&gt;_</span>
            <span className="role-value" key={roleIndex}>
              {PROFILE.roles[roleIndex]}
            </span>
          </div>

          <p className="hero-summary">{PROFILE.summary}</p>

          <div className="hero-actions">
            <a href="#projects" className="btn btn-primary">
              <Rocket size={17} />
              <span>Explore Missions</span>
            </a>
            <a
              href={PROFILE.resumePdfUrl}
              download="Pratham_Sharma_Resume.pdf"
              className="btn btn-secondary"
            >
              <Download size={17} />
              <span>Download CV (PDF)</span>
            </a>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => window.print()}
              title="Print clean CV layout"
            >
              <Printer size={16} />
              <span>Print CV</span>
            </button>
          </div>

          <div className="hero-socials">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="social-chip"
            >
              <Github size={15} />
              <span>GitHub</span>
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="social-chip"
            >
              <Linkedin size={15} />
              <span>LinkedIn</span>
            </a>
            <a
              href={PROFILE.certificatesFolder}
              target="_blank"
              rel="noopener noreferrer"
              className="social-chip"
            >
              <ShieldCheck size={15} />
              <span>Certificates</span>
              <ExternalLink size={12} />
            </a>
            <span className="social-chip static">
              <MapPin size={15} />
              <span>{PROFILE.location}</span>
            </span>
          </div>

          <div className="hero-stats">
            <div className="stat-cell holo-panel">
              <span className="stat-value">{PROJECTS.length}</span>
              <span className="stat-label">Flagship Builds</span>
            </div>
            <div className="stat-cell holo-panel">
              <span className="stat-value">{TOTAL_SKILL_COUNT}+</span>
              <span className="stat-label">Tech Arsenal</span>
            </div>
            <div className="stat-cell holo-panel">
              <span className="stat-value">{CERTIFICATIONS.length}</span>
              <span className="stat-label">Certifications</span>
            </div>
            <div className="stat-cell holo-panel">
              <span className="stat-value">#1</span>
              <span className="stat-label">DFTA Honor</span>
            </div>
          </div>
        </div>

        {/* Right visual framing spacer so the 3D Holocron shines on desktop */}
        <div className="hero-visual-callout" aria-hidden="true">
          <div className="holo-callout-badge">
            <Cpu size={14} />
            <span>LIVE 3D POLYGON ENGINE // SCROLL TO MORPH</span>
          </div>
        </div>
      </div>

      <a href="#about" className="scroll-cue" aria-label="Scroll down to watch polygons morph">
        <span>SCROLL TO ASSEMBLE NEXT SCHEMATIC</span>
        <ChevronDown size={18} />
      </a>
    </section>
  );
};
