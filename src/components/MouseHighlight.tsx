import React, { useEffect, useRef } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="tab"], [role="button"], [role="menuitemradio"], .holo-panel';

export const MouseHighlight: React.FC = () => {
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const spotlight = spotlightRef.current;
    const ring = ringRef.current;
    const tip = tipRef.current;
    if (!spotlight || !ring || !tip) return;

    const finePointer =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: fine)').matches
        : true;
    if (!finePointer) return;

    const reducedMotion =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;

    let targetX = -999;
    let targetY = -999;
    let ringX = -999;
    let ringY = -999;
    let visible = false;
    let hovering = false;
    let pressing = false;
    let rafId = 0;

    const syncClasses = () => {
      spotlight.classList.toggle('is-visible', visible);
      ring.classList.toggle('is-visible', visible);
      tip.classList.toggle('is-visible', visible);
      ring.classList.toggle('is-hovering', hovering);
      tip.classList.toggle('is-hovering', hovering);
      ring.classList.toggle('is-pressing', pressing);
      tip.classList.toggle('is-pressing', pressing);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (visible) {
          visible = false;
          syncClasses();
        }
        return;
      }

      if (!visible) {
        ringX = e.clientX;
        ringY = e.clientY;
        visible = true;
      }
      targetX = e.clientX;
      targetY = e.clientY;

      const el = e.target;
      hovering = el instanceof Element && Boolean(el.closest(INTERACTIVE_SELECTOR));

      tip.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      spotlight.style.setProperty('--mx', `${targetX}px`);
      spotlight.style.setProperty('--my', `${targetY}px`);

      if (reducedMotion) {
        ringX = targetX;
        ringY = targetY;
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }

      syncClasses();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pressing = true;
      syncClasses();
    };

    const onPointerUp = () => {
      if (!pressing) return;
      pressing = false;
      syncClasses();
    };

    const onMouseLeave = () => {
      visible = false;
      hovering = false;
      pressing = false;
      syncClasses();
    };

    const animate = () => {
      if (visible && !reducedMotion) {
        ringX += (targetX - ringX) * 0.18;
        ringY += (targetY - ringY) * 0.18;
        ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <div className="mouse-highlight-layer" aria-hidden="true">
      <div ref={spotlightRef} className="mouse-spotlight" />
      <div ref={ringRef} className="mouse-tip-ring" />
      <div ref={tipRef} className="mouse-tip-core" />
    </div>
  );
};
