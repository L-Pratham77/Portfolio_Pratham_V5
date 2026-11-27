import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { SKILL_CATEGORIES, TOTAL_SKILL_COUNT } from '../data/resumeData';

export const SkillsSection: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [query, setQuery] = useState<string>('');

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILL_CATEGORIES.filter(
      (cat) => activeCategory === 'all' || cat.id === activeCategory
    )
      .map((cat) => ({
        ...cat,
        skills: q
          ? cat.skills.filter(
              (skill) =>
                skill.toLowerCase().includes(q) ||
                cat.title.toLowerCase().includes(q)
            )
          : cat.skills,
      }))
      .filter((cat) => cat.skills.length > 0);
  }, [activeCategory, query]);

  const visibleCount = filteredCategories.reduce(
    (sum, cat) => sum + cat.skills.length,
    0
  );

  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">SECTOR 05 // TACTICAL LOADOUT</span>
          <h2 className="section-title">Technical Arsenal</h2>
          <p className="section-subtitle">
            {TOTAL_SKILL_COUNT} engineering capabilities spanning software, AI/Quantum ML, ROS2 robotics, embedded silicon, cloud systems, and CAD/control simulation.
          </p>
        </div>

        <div className="skills-toolbar holo-panel">
          <div className="search-input-wrap">
            <Search size={16} className="search-icon" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Scan arsenal (e.g. STM32, ROS2, PyTorch, Qiskit, PID, Docker)..."
              aria-label="Filter technical skills"
              className="skills-search-input"
            />
            {query && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="skills-count-badge">
            <SlidersHorizontal size={13} />
            <span>
              SHOWING {visibleCount} / {TOTAL_SKILL_COUNT} MODULES
            </span>
          </div>
        </div>

        <div className="filter-bar" role="tablist" aria-label="Skill categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            className={`filter-pill ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            All Domains ({TOTAL_SKILL_COUNT})
          </button>
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.id}
              className={`filter-pill ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.code}: {cat.title.split('&')[0].trim()}
            </button>
          ))}
        </div>

        {filteredCategories.length === 0 ? (
          <div className="holo-panel empty-state">
            <p>
              No modules matched <strong>&ldquo;{query}&rdquo;</strong> in the active filter.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setQuery('');
                setActiveCategory('all');
              }}
            >
              Reset Scanner
            </button>
          </div>
        ) : (
          <div className="skills-grid">
            {filteredCategories.map((cat) => (
              <article key={cat.id} className="holo-panel skill-category-card">
                <div className="panel-header">
                  <span className="panel-code">{cat.code}</span>
                  <span className="skill-count-mini">{cat.skills.length} SKILLS</span>
                </div>
                <h3 className="skill-cat-title">{cat.title}</h3>
                <p className="skill-cat-desc">{cat.description}</p>
                <div className="skill-chip-cloud">
                  {cat.skills.map((skill) => (
                    <span key={skill} className="skill-chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
