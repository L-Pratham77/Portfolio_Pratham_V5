import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  computeAssembledPolygons,
  computeSectionAnchoredProgress,
  POLYGON_COUNT,
  SHAPE_CATALOG,
} from '../engine/polygonShapes';
import { KYBER_THEMES, type KyberThemeId } from '../data/resumeData';

interface PolygonStageProps {
  kyberTheme: KyberThemeId;
  lightMode: boolean;
  onActiveShapeChange?: (shapeIndex: number, lockPercent: number) => void;
}

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
  twinkleSpeed: number;
  twinklePhase: number;
}

const STAR_PALETTE = [
  '226, 240, 255', // blue-white giant
  '191, 219, 254', // ice sapphire
  '255, 255, 255', // crisp white star
  '216, 180, 254', // cosmic violet tint
  '254, 240, 199', // distant warm star
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function measureSectionAnchors(): number[] {
  const docEl = document.documentElement;
  const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
  const lastIdx = SHAPE_CATALOG.length - 1;

  return SHAPE_CATALOG.map((shape, idx) => {
    if (idx === 0) return 0;
    const el = document.getElementById(shape.sectionId);
    if (!el) {
      return (idx / lastIdx) * maxScroll;
    }
    const y = Math.max(0, Math.min(maxScroll, el.offsetTop));
    if (idx === lastIdx) {
      return Math.min(y, maxScroll);
    }
    return y;
  });
}

export const PolygonStage: React.FC<PolygonStageProps> = ({
  kyberTheme,
  lightMode,
  onActiveShapeChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hudState, setHudState] = useState(() => ({
    shapeIndex: 0,
    lockPercent: 100,
    shattered: false,
    collapsed: typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  }));

  const shatteredRef = useRef(false);
  const kyberRef = useRef(kyberTheme);
  const lightModeRef = useRef(lightMode);
  const callbackRef = useRef(onActiveShapeChange);

  kyberRef.current = kyberTheme;
  lightModeRef.current = lightMode;
  callbackRef.current = onActiveShapeChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mediaQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reducedMotion = mediaQuery?.matches ?? false;
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    mediaQuery?.addEventListener?.('change', onMotionChange);

    // Build deep-space multi-temperature parallax starfield
    const stars: Star[] = Array.from({ length: 190 }, (_, idx) => ({
      x: (Math.sin(idx * 91.7 + 1.3) + 1) / 2,
      y: (Math.cos(idx * 47.3 + 0.7) + 1) / 2,
      z: 0.2 + ((idx * 37) % 100) / 115,
      size: 0.65 + ((idx * 19) % 12) * 0.14,
      color: STAR_PALETTE[idx % STAR_PALETTE.length],
      twinkleSpeed: 1.1 + ((idx * 13) % 10) * 0.26,
      twinklePhase: idx * 0.87,
    }));

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let sectionAnchors: number[] = measureSectionAnchors();

    const computeCurrentProgress = () =>
      computeSectionAnchoredProgress(window.scrollY, sectionAnchors);

    let targetScroll = computeCurrentProgress();
    let smoothScroll = targetScroll;
    let scrollVelocity = 0;
    let mouseX = 0;
    let mouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    // Intro polygon assembly sweep: starts scattered and snaps together on load!
    let introScatter = reducedMotion ? 0 : 0.95;
    let manualScatterCurrent = 0;

    const syncAnchorsAndScroll = () => {
      sectionAnchors = measureSectionAnchors();
      targetScroll = computeCurrentProgress();
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncAnchorsAndScroll();
    };
    resize();
    window.addEventListener('resize', resize);

    const updateScrollTarget = () => {
      targetScroll = computeCurrentProgress();
    };
    window.addEventListener('scroll', updateScrollTarget, { passive: true });

    // Re-anchor immediately whenever filters/accordion change document height
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncAnchorsAndScroll();
      });
      resizeObserver.observe(document.body);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (width <= 0 || height <= 0) return;
      mouseX = (e.clientX / width) * 2 - 1;
      mouseY = (e.clientY / height) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastHudUpdate = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Damped scroll interpolation for cinematic polygon morphing
      const prevScroll = smoothScroll;
      smoothScroll += (targetScroll - smoothScroll) * Math.min(1, dt * 9.5);
      const instantVel = Math.abs(smoothScroll - prevScroll) / dt;
      scrollVelocity += (instantVel - scrollVelocity) * Math.min(1, dt * 7);

      smoothMouseX += (mouseX - smoothMouseX) * Math.min(1, dt * 5);
      smoothMouseY += (mouseY - smoothMouseY) * Math.min(1, dt * 5);

      // Decay intro assembly sweep smoothly
      if (introScatter > 0.001) {
        introScatter *= Math.pow(0.14, dt);
        if (introScatter < 0.004) introScatter = 0;
      }

      const targetManual = shatteredRef.current ? 0.86 : 0;
      manualScatterCurrent += (targetManual - manualScatterCurrent) * Math.min(1, dt * 6);

      const theme =
        KYBER_THEMES.find((t) => t.id === kyberRef.current) ?? KYBER_THEMES[0];
      const isLight = lightModeRef.current;
      const [pr, pg, pb] = hexToRgb(isLight ? theme.lightPrimary : theme.primary);
      const [sr, sg, sb] = hexToRgb(isLight ? theme.lightSecondary : theme.secondary);
      const isCompact = width < 960;

      ctx.clearRect(0, 0, width, height);

      // 0. Deep-space cosmic nebula clouds (dark mode only)
      if (!isLight) {
        const neb1X = width * 0.2 + smoothMouseX * -18;
        const neb1Y = height * 0.24 - smoothScroll * 90 + smoothMouseY * -14;
        const neb1 = ctx.createRadialGradient(neb1X, neb1Y, 10, neb1X, neb1Y, Math.max(width, height) * 0.48);
        neb1.addColorStop(0, 'rgba(79, 70, 229, 0.14)');
        neb1.addColorStop(0.5, 'rgba(30, 58, 138, 0.07)');
        neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = neb1;
        ctx.fillRect(0, 0, width, height);

        const neb2X = width * 0.82 + smoothMouseX * 22;
        const neb2Y = height * 0.68 - smoothScroll * 60 + smoothMouseY * 16;
        const neb2 = ctx.createRadialGradient(neb2X, neb2Y, 10, neb2X, neb2Y, Math.max(width, height) * 0.45);
        neb2.addColorStop(0, 'rgba(126, 34, 206, 0.13)');
        neb2.addColorStop(0.55, `rgba(${sr}, ${sg}, ${sb}, 0.06)`);
        neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = neb2;
        ctx.fillRect(0, 0, width, height);
      }

      // 1. Deep-space starfield with stellar twinkling & hyperspace scroll streaks
      const warpStreak = reducedMotion ? 0 : Math.min(48, scrollVelocity * 280);
      for (const star of stars) {
        const sx =
          ((star.x * width + smoothMouseX * -26 * star.z) % width + width) % width;
        const sy =
          ((star.y * height - smoothScroll * 460 * star.z) % height + height) % height;
        const twinkle = reducedMotion
          ? 1
          : 0.65 + 0.35 * Math.sin(elapsed * star.twinkleSpeed + star.twinklePhase);
        const alpha = (isLight ? 0.14 : 0.62 * twinkle) * star.z;
        if (warpStreak > 2.2) {
          ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${Math.min(0.7, alpha * 1.2)})`;
          ctx.lineWidth = star.size * 0.9;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx, sy + warpStreak * star.z);
          ctx.stroke();
        } else {
          ctx.fillStyle = isLight
            ? `rgba(${sr}, ${sg}, ${sb}, ${alpha})`
            : `rgba(${star.color}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Compute 3D assembled/morphing polygons
      const state = computeAssembledPolygons({
        scrollProgress: smoothScroll,
        time: elapsed,
        width,
        height,
        mouseX: smoothMouseX,
        mouseY: smoothMouseY,
        manualScatter: Math.max(introScatter, manualScatterCurrent),
        reducedMotion,
      });

      const [cx, cy] = state.center;
      const reticleRadius = Math.min(width, height) * (isCompact ? 0.27 : 0.25);
      // Soften canvas presence slightly on mobile so foreground copy stays crystal-clear
      const compactFade = isCompact ? 0.52 : 1.0;

      // 3. Holographic targeting reticle & ambient kyber halo behind sculpture
      const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, reticleRadius * 1.45);
      halo.addColorStop(
        0,
        `rgba(${pr}, ${pg}, ${pb}, ${(isLight ? 0.09 : 0.16 * state.lockPercent) * compactFade})`
      );
      halo.addColorStop(0.55, `rgba(${sr}, ${sg}, ${sb}, ${(isLight ? 0.035 : 0.06) * compactFade})`);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, reticleRadius * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Rotating dashed outer ring that tightens as polygons lock
      const ringExpand = 1 + (1 - state.lockPercent) * 0.34;
      const rRing = reticleRadius * ringExpand;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(reducedMotion ? 0 : elapsed * 0.12);
      ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${(isLight ? 0.14 : 0.22) * compactFade})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, rRing, 0, Math.PI * 2);
      ctx.stroke();

      // Inner precision ticks
      ctx.setLineDash([]);
      ctx.rotate(reducedMotion ? 0 : -elapsed * 0.24);
      for (let t = 0; t < 4; t++) {
        const ang = (t * Math.PI) / 2 + Math.PI / 4;
        const rIn = rRing * 0.88;
        const rOut = rRing * 1.05;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
        ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Render 64 3D faceted polygons with flat specular + kyber edge luminescence
      const baseHullR = isLight ? 206 : 15;
      const baseHullG = isLight ? 218 : 23;
      const baseHullB = isLight ? 234 : 42;

      for (const tri of state.projected) {
        const [x1, y1, x2, y2, x3, y3] = tri.points;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();

        // Blend armor hull color with kyber primary/secondary based on facet accent & lighting
        const acc = tri.accent;
        const lgt = tri.light;
        const mixPrimary = Math.min(1, acc * 0.82 + tri.rim * 0.35);

        const r = Math.round(
          (baseHullR * (1 - mixPrimary) + (pr * acc + sr * (1 - acc)) * mixPrimary) *
            (isLight ? 0.68 + lgt * 0.34 : 0.45 + lgt * 0.85)
        );
        const g = Math.round(
          (baseHullG * (1 - mixPrimary) + (pg * acc + sg * (1 - acc)) * mixPrimary) *
            (isLight ? 0.68 + lgt * 0.34 : 0.45 + lgt * 0.85)
        );
        const b = Math.round(
          (baseHullB * (1 - mixPrimary) + (pb * acc + sb * (1 - acc)) * mixPrimary) *
            (isLight ? 0.68 + lgt * 0.34 : 0.45 + lgt * 0.85)
        );

        const fillAlpha = (isLight ? tri.opacity * 0.48 : tri.opacity * 0.72) * compactFade;
        ctx.fillStyle = `rgba(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)}, ${fillAlpha.toFixed(3)})`;
        ctx.fill();

        // Luminous holographic wireframe edges (brighter on accent shards & during assembly lock!)
        const edgeAlpha =
          ((isLight ? 0.3 : 0.42) + acc * 0.38 + (1 - tri.lockFactor) * 0.25) * compactFade;
        ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${Math.min(0.95, edgeAlpha).toFixed(3)})`;
        ctx.lineWidth = acc > 0.75 ? 1.25 : 0.75;
        ctx.stroke();
      }

      // Throttle React HUD state updates to ~15fps so UI stays razor-fast
      if (now - lastHudUpdate > 70) {
        lastHudUpdate = now;
        const pct = Math.round(state.lockPercent * 100);
        setHudState((prev) =>
          prev.shapeIndex === state.activeShapeIndex && prev.lockPercent === pct
            ? prev
            : { ...prev, shapeIndex: state.activeShapeIndex, lockPercent: pct }
        );
        callbackRef.current?.(state.activeShapeIndex, pct);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('pointermove', onPointerMove);
      mediaQuery?.removeEventListener?.('change', onMotionChange);
      resizeObserver?.disconnect();
    };
  }, []);

  const activeShape = SHAPE_CATALOG[hudState.shapeIndex] ?? SHAPE_CATALOG[0];

  const handleToggleShatter = () => {
    shatteredRef.current = !shatteredRef.current;
    setHudState((prev) => ({ ...prev, shattered: shatteredRef.current }));
  };

  const handleToggleCollapsed = () => {
    setHudState((prev) => ({ ...prev, collapsed: !prev.collapsed }));
  };

  const handleSelectSector = (sectionId: string) => {
    if (shatteredRef.current) {
      shatteredRef.current = false;
      setHudState((prev) => ({ ...prev, shattered: false }));
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className="polygon-stage-canvas"
        aria-hidden="true"
      />
      <aside
        className={`holo-hud ${hudState.collapsed ? 'collapsed' : ''}`}
        aria-label="3D Polygon Assembly Telemetry"
      >
        {hudState.collapsed ? (
          <div className="holo-hud-pill">
            <button
              type="button"
              className="holo-pill-expand"
              onClick={handleToggleCollapsed}
              aria-expanded={false}
              aria-label="Expand 3D Polygon HUD"
              title="Expand 3D Polygon Telemetry HUD"
            >
              <span className="holo-sector-badge">{activeShape.sectorCode}</span>
              <span className="holo-pill-name">{activeShape.name}</span>
              <span className="holo-lock-val">{hudState.lockPercent}%</span>
              <ChevronUp size={14} />
            </button>
          </div>
        ) : (
          <>
            <div className="holo-hud-top">
              <div className="holo-hud-meta">
                <span className="holo-sector-badge">{activeShape.sectorCode}</span>
                <span className="holo-poly-count">{POLYGON_COUNT} POLYS</span>
              </div>
              <div className="holo-hud-actions">
                <button
                  type="button"
                  className={`holo-action-btn ${hudState.shattered ? 'active' : ''}`}
                  onClick={handleToggleShatter}
                  title="Explode or reassemble the 3D polygon shards"
                >
                  {hudState.shattered ? 'REASSEMBLE' : 'SHATTER'}
                </button>
                <button
                  type="button"
                  className="holo-collapse-btn"
                  onClick={handleToggleCollapsed}
                  aria-expanded={true}
                  aria-label="Minimize 3D Polygon HUD"
                  title="Minimize HUD"
                >
                  <ChevronDown size={13} />
                </button>
              </div>
            </div>

            <div className="holo-shape-name">{activeShape.name}</div>
            <div className="holo-shape-sub">{activeShape.subtitle}</div>

            <div className="holo-lock-row">
              <span className="holo-lock-label">POLY LOCK</span>
              <div
                className="holo-lock-track"
                role="progressbar"
                aria-label="Polygon assembly lock percentage"
                aria-valuenow={hudState.lockPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="holo-lock-fill"
                  style={{ width: `${hudState.lockPercent}%` }}
                />
              </div>
              <span className="holo-lock-val">{hudState.lockPercent}%</span>
            </div>

            <div className="holo-sector-dots" role="navigation" aria-label="Jump to polygon formation">
              {SHAPE_CATALOG.map((shape, index) => (
                <button
                  key={shape.id}
                  type="button"
                  className={`holo-dot ${index === hudState.shapeIndex ? 'active' : ''}`}
                  onClick={() => handleSelectSector(shape.sectionId)}
                  title={`${shape.sectorCode}: ${shape.name}`}
                  aria-label={`Jump to ${shape.name}`}
                  aria-current={index === hudState.shapeIndex ? 'step' : undefined}
                >
                  <span>0{index + 1}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </aside>
    </>
  );
};
