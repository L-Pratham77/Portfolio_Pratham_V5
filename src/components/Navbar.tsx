import React, { useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import {
  KYBER_THEMES,
  NAV_SECTIONS,
  PROFILE,
  type KyberThemeId,
} from '../data/resumeData';

interface NavbarProps {
  activeSection: string;
  scrollPercent: number;
  kyberTheme: KyberThemeId;
  onSelectKyber: (theme: KyberThemeId) => void;
  lightMode: boolean;
  onToggleLightMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  scrollPercent,
  kyberTheme,
  onSelectKyber,
  lightMode,
  onToggleLightMode,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [kyberMenuOpen, setKyberMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const kyberRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setKyberMenuOpen(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (kyberRef.current && !kyberRef.current.contains(target)) {
        setKyberMenuOpen(false);
      }
      if (headerRef.current && !headerRef.current.contains(target)) {
        setMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth > 1080) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const currentKyber =
    KYBER_THEMES.find((t) => t.id === kyberTheme) ?? KYBER_THEMES[0];

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    setKyberMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="site-header" ref={headerRef}>
      {/* Lightsaber Plasma Scroll Progress Beam */}
      <div className="saber-track" aria-hidden="true">
        <div
          className="saber-blade"
          style={{ width: `${Math.max(2, scrollPercent)}%` }}
        />
      </div>

      <nav className="navbar container" aria-label="Primary navigation">
        <a
          href="#home"
          className="nav-brand"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
        >
          <span className="brand-logo-wrap">
            <img
              src="/logo.png"
              alt="Pratham Sharma Lightning P Logo"
              className="brand-logo-img"
              width={36}
              height={36}
            />
          </span>
          <span className="brand-name-group">
            <span className="brand-initials">{PROFILE.initials}</span>
            <span className="brand-callsign">{PROFILE.callsign}</span>
          </span>
        </a>

        <ul className="nav-links">
          {NAV_SECTIONS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
                aria-current={activeSection === item.id ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
              >
                <span className="nav-sector">{item.sector}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-controls">
          {/* Kyber Crystal Accent Selector */}
          <div className="kyber-picker-wrap" ref={kyberRef}>
            <button
              type="button"
              className="control-btn kyber-btn"
              onClick={() => setKyberMenuOpen((v) => !v)}
              aria-expanded={kyberMenuOpen}
              aria-haspopup="menu"
              aria-label="Change Kyber crystal accent color"
              title={`Kyber Crystal: ${currentKyber.label}`}
            >
              <Sparkles size={15} />
              <span
                className="kyber-swatch"
                style={{
                  backgroundColor: lightMode
                    ? currentKyber.lightPrimary
                    : currentKyber.primary,
                }}
              />
            </button>
            {kyberMenuOpen && (
              <div className="kyber-dropdown" role="menu" aria-label="Kyber Crystal themes">
                <div className="kyber-dropdown-title">KYBER CRYSTAL</div>
                {KYBER_THEMES.map((t) => {
                  const swatch = lightMode ? t.lightPrimary : t.primary;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={kyberTheme === t.id}
                      className={`kyber-option ${kyberTheme === t.id ? 'active' : ''}`}
                      onClick={() => {
                        onSelectKyber(t.id);
                        setKyberMenuOpen(false);
                      }}
                    >
                      <span
                        className="kyber-dot"
                        style={{
                          backgroundColor: swatch,
                          boxShadow: `0 0 10px ${swatch}`,
                        }}
                      />
                      <span className="kyber-option-text">
                        <strong>{t.label}</strong>
                        <small>{t.faction}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            className="control-btn"
            onClick={onToggleLightMode}
            aria-label={lightMode ? 'Switch to dark mode' : 'Switch to light mode'}
            title={lightMode ? 'Dark Side (Obsidian)' : 'Republic Archive (Light)'}
          >
            {lightMode ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <button
            type="button"
            className="control-btn mobile-menu-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <ul>
            {NAV_SECTIONS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`mobile-nav-link ${activeSection === item.id ? 'active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                >
                  <span className="nav-sector">{item.sector}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
};
