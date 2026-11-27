import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { PolygonStage } from './components/PolygonStage';
import { MouseHighlight } from './components/MouseHighlight';
import { HeroSection } from './components/HeroSection';
import { AboutEducationSection } from './components/AboutEducationSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { CertificationsSection } from './components/CertificationsSection';
import { GithubSection } from './components/GithubSection';
import { ContactSection } from './components/ContactSection';
import { NAV_SECTIONS, type KyberThemeId } from './data/resumeData';

export const App: React.FC = () => {
  const [kyberTheme, setKyberTheme] = useState<KyberThemeId>(() => {
    try {
      const saved = window.localStorage.getItem('ps-kyber-theme') as KyberThemeId | null;
      if (saved && ['cyan', 'crimson', 'amber', 'emerald'].includes(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access failures
    }
    return 'cyan';
  });

  const [lightMode, setLightMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('ps-light-mode') === 'true';
    } catch {
      return false;
    }
  });

  const [activeSection, setActiveSection] = useState<string>('home');
  const [scrollPercent, setScrollPercent] = useState<number>(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-kyber', kyberTheme);
    try {
      window.localStorage.setItem('ps-kyber-theme', kyberTheme);
    } catch {
      // ignore
    }
  }, [kyberTheme]);

  useEffect(() => {
    document.documentElement.classList.toggle('light-theme', lightMode);
    try {
      window.localStorage.setItem('ps-light-mode', String(lightMode));
    } catch {
      // ignore
    }
  }, [lightMode]);

  useEffect(() => {
    const onScroll = () => {
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      setScrollPercent(pct);

      // Ensure bottom of document reliably activates the final section
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= docEl.scrollHeight - 24) {
        setActiveSection(NAV_SECTIONS[NAV_SECTIONS.length - 1].id);
        return;
      }

      // Determine active section by viewport midpoint
      const mid = window.scrollY + window.innerHeight * 0.36;
      let current: string = NAV_SECTIONS[0].id;
      for (const sec of NAV_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= mid) {
          current = sec.id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="app-shell">
      <PolygonStage kyberTheme={kyberTheme} lightMode={lightMode} />
      <MouseHighlight />

      <Navbar
        activeSection={activeSection}
        scrollPercent={scrollPercent}
        kyberTheme={kyberTheme}
        onSelectKyber={setKyberTheme}
        lightMode={lightMode}
        onToggleLightMode={() => setLightMode((v) => !v)}
      />

      <main className="main-content">
        <HeroSection />
        <AboutEducationSection />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <CertificationsSection />
        <GithubSection />
        <ContactSection />
      </main>
    </div>
  );
};

export default App;
