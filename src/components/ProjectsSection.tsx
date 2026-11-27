import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Cpu,
  ExternalLink,
  Layers,
  Maximize2,
  X,
} from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/resumeData';

const FILTER_TABS = ['All', 'Robotics', 'Embedded', 'AI & Vision', 'Aerospace', 'Quantum'] as const;

export const ProjectsSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [inspectProject, setInspectProject] = useState<ProjectItem | null>(null);
  const modalCardRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!inspectProject) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectProject(null);
        return;
      }
      if (e.key === 'Tab' && modalCardRef.current) {
        const focusables = modalCardRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [inspectProject]);

  const handleInspect = (project: ProjectItem, trigger: HTMLElement | null) => {
    lastTriggerRef.current = trigger;
    setInspectProject(project);
  };

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.categories.includes(selectedCategory));
  }, [selectedCategory]);

  return (
    <section id="projects" className="section">
      <div className="container">
        <div className="section-header align-right-offset">
          <span className="section-tag">04 // PROJECTS</span>
          <h2 className="section-title">Featured Projects</h2>
          <p className="section-subtitle">
            Hardware-to-AI builds spanning real-time STM32 parallel robotics, ROS2 Explainable AI rovers, autonomous UAV flight control, and IBM Qiskit quantum ML.
          </p>
        </div>

        <div className="filter-bar" role="tablist" aria-label="Filter projects by domain">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={selectedCategory === tab}
              className={`filter-pill ${selectedCategory === tab ? 'active' : ''}`}
              onClick={() => setSelectedCategory(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <article key={project.id} className="holo-panel project-card">
              <button
                type="button"
                className="project-media"
                onClick={(e) => handleInspect(project, e.currentTarget)}
                aria-label={`Open full details for ${project.title}`}
              >
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  loading="lazy"
                  width={1200}
                  height={675}
                />
                <span className="project-media-vignette" aria-hidden="true" />
                <span className="project-media-badge">
                  <Maximize2 size={11} />
                  <span>Preview</span>
                </span>
              </button>

              <div className="panel-header">
                <span className="panel-code">{project.codename}</span>
                <span className="project-period">
                  <Calendar size={12} /> {project.period}
                </span>
              </div>

              <h3 className="project-title">{project.title}</h3>
              <p className="project-subtitle">
                <Cpu size={13} /> {project.subtitle}
              </p>

              <div className="metrics-strip">
                {project.metrics.map((m) => (
                  <div key={m.label} className="metric-box">
                    <span className="metric-val">{m.value}</span>
                    <span className="metric-lbl">{m.label}</span>
                  </div>
                ))}
              </div>

              <ul className="tactical-list compact">
                {project.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>

              <div className="tag-row">
                {project.tags.map((tag) => (
                  <span key={tag} className="tech-tag">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="project-footer">
                <button
                  type="button"
                  className="btn-inline"
                  onClick={(e) => handleInspect(project, e.currentTarget)}
                >
                  <Maximize2 size={14} />
                  <span>View Details</span>
                </button>
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-inline accent"
                  >
                    <span>{project.linkLabel ?? 'View Link'}</span>
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      {inspectProject && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-project-title"
          onClick={() => setInspectProject(null)}
        >
          <div
            ref={modalCardRef}
            className="holo-panel modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-top">
              <span className="panel-code">
                <Layers size={13} /> {inspectProject.codename} // {inspectProject.period}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className="control-btn"
                onClick={() => setInspectProject(null)}
                aria-label="Close project details modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-media">
              <img
                src={inspectProject.image}
                alt={inspectProject.imageAlt}
                width={1200}
                height={675}
              />
            </div>

            <h3 id="modal-project-title" className="modal-title">
              {inspectProject.title}
            </h3>
            <p className="project-subtitle">{inspectProject.subtitle}</p>

            <div className="metrics-strip">
              {inspectProject.metrics.map((m) => (
                <div key={m.label} className="metric-box">
                  <span className="metric-val">{m.value}</span>
                  <span className="metric-lbl">{m.label}</span>
                </div>
              ))}
            </div>

            <ul className="tactical-list">
              {inspectProject.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>

            <div className="tag-row">
              {inspectProject.tags.map((tag) => (
                <span key={tag} className="tech-tag">
                  {tag}
                </span>
              ))}
            </div>

            {inspectProject.link && (
              <div className="modal-actions">
                <a
                  href={inspectProject.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  <span>{inspectProject.linkLabel ?? 'Open External Link'}</span>
                  <ExternalLink size={15} />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
