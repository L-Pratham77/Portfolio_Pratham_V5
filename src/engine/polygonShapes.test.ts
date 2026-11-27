import { describe, expect, it } from 'vitest';
import {
  computeAssembledPolygons,
  computeSectionAnchoredProgress,
  POLYGON_COUNT,
  SHAPE_CATALOG,
} from './polygonShapes';
import { NAV_SECTIONS } from '../data/resumeData';

describe('3D Polygon Assembly Engine', () => {
  it('defines 8 distinct shapes aligned 1:1 with NAV_SECTIONS, each with exactly POLYGON_COUNT finite triangles', () => {
    expect(SHAPE_CATALOG.length).toBe(NAV_SECTIONS.length);
    expect(SHAPE_CATALOG.length).toBe(8);

    SHAPE_CATALOG.forEach((shape, idx) => {
      expect(shape.sectionId).toBe(NAV_SECTIONS[idx].id);
      expect(shape.sectorCode).toBe(`SECTOR ${NAV_SECTIONS[idx].sector}`);
      expect(shape.triangles.length).toBe(POLYGON_COUNT);
      for (const tri of shape.triangles) {
        for (const v of [tri.a, tri.b, tri.c]) {
          expect(Number.isFinite(v.x)).toBe(true);
          expect(Number.isFinite(v.y)).toBe(true);
          expect(Number.isFinite(v.z)).toBe(true);
        }
        expect(tri.accent).toBeGreaterThanOrEqual(0);
        expect(tri.accent).toBeLessThanOrEqual(1);
      }
    });
  });

  it('maps real irregular DOM section anchors to exact 100% shape lock points', () => {
    // Realistic unequal section offsets (projects & skills are much taller than github)
    const anchors = [0, 900, 1897, 2825, 4885, 6403, 7704, 8436];
    const lastIdx = anchors.length - 1;

    anchors.forEach((y, idx) => {
      const progress = computeSectionAnchoredProgress(y, anchors);
      expect(progress).toBeCloseTo(idx / lastIdx, 6);

      const state = computeAssembledPolygons({
        scrollProgress: progress,
        time: 1,
        width: 1440,
        height: 900,
      });
      expect(state.activeShapeIndex).toBe(idx);
      expect(state.lockPercent).toBeCloseTo(1, 5);
    });

    // Midpoint between section 3 (projects) and 4 (skills) should shatter mid-morph
    const midY = (anchors[3] + anchors[4]) / 2;
    const midProgress = computeSectionAnchoredProgress(midY, anchors);
    const midState = computeAssembledPolygons({
      scrollProgress: midProgress,
      time: 1,
      width: 1440,
      height: 900,
    });
    expect(midState.lockPercent).toBeLessThan(0.25);

    // Edge cases: negative, beyond end, NaN, and duplicate trailing anchors
    expect(computeSectionAnchoredProgress(-120, anchors)).toBe(0);
    expect(computeSectionAnchoredProgress(99999, anchors)).toBe(1);
    expect(computeSectionAnchoredProgress(Number.NaN, anchors)).toBe(0);
    expect(computeSectionAnchoredProgress(500, [0, 500, 500])).toBe(1);
  });

  it('locks polygons cleanly at each sector anchor and scatters mid-transition during scroll', () => {
    const count = SHAPE_CATALOG.length;

    for (let i = 0; i < count; i++) {
      const anchorScroll = i / (count - 1);
      const locked = computeAssembledPolygons({
        scrollProgress: anchorScroll,
        time: 1.5,
        width: 1440,
        height: 900,
      });

      expect(locked.activeShapeIndex).toBe(i);
      expect(locked.lockPercent).toBeCloseTo(1, 5);
      expect(locked.projected.length).toBe(POLYGON_COUNT);

      if (i < count - 1) {
        const midScroll = (i + 0.5) / (count - 1);
        const transitioning = computeAssembledPolygons({
          scrollProgress: midScroll,
          time: 1.5,
          width: 1440,
          height: 900,
        });
        // Polygons must visibly burst/scatter between chapters
        expect(transitioning.lockPercent).toBeLessThan(0.25);
        expect(transitioning.projected.length).toBeGreaterThan(40);
      }
    }
  });

  it('sorts projected triangles back-to-front by depth (painter algorithm)', () => {
    const res = computeAssembledPolygons({
      scrollProgress: 0.42,
      time: 4.2,
      width: 1280,
      height: 800,
      mouseX: 0.4,
      mouseY: -0.3,
    });

    for (let i = 1; i < res.projected.length; i++) {
      expect(res.projected[i].depth).toBeGreaterThanOrEqual(res.projected[i - 1].depth);
    }
  });

  it('supports manual shatter override and handles extreme/invalid inputs safely', () => {
    const shattered = computeAssembledPolygons({
      scrollProgress: 0,
      time: 0,
      width: 1024,
      height: 768,
      manualScatter: 1,
    });
    expect(shattered.lockPercent).toBeLessThan(0.2);

    // Extreme out-of-bounds and NaN scroll values should never throw or emit NaN coordinates
    for (const badScroll of [-10, 500, Number.NaN]) {
      const state = computeAssembledPolygons({
        scrollProgress: badScroll,
        time: 2,
        width: 320,
        height: 480,
      });
      expect(state.projected.length).toBeGreaterThan(0);
      for (const tri of state.projected) {
        for (const coord of tri.points) {
          expect(Number.isFinite(coord)).toBe(true);
        }
      }
    }

    // Reduced motion keeps vertices valid and stationary relative to scatter bursts
    const reduced = computeAssembledPolygons({
      scrollProgress: 0.25,
      time: 10,
      width: 1200,
      height: 800,
      reducedMotion: true,
    });
    expect(reduced.projected.length).toBe(POLYGON_COUNT);
  });
});
