export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Tri3D {
  a: Vec3;
  b: Vec3;
  c: Vec3;
  /** 0 = dark hull / armor, 0.5 = mid structural, 1 = glowing kyber/accent facet */
  accent: number;
}

export interface ProjectedTri {
  points: [number, number, number, number, number, number];
  depth: number;
  light: number;
  rim: number;
  accent: number;
  opacity: number;
  lockFactor: number;
}

export interface ShapeDefinition {
  id: string;
  sectionId: string;
  sectorCode: string;
  name: string;
  subtitle: string;
  /** Base 3D orientation [rotX, rotY, rotZ] in radians */
  baseRotation: Vec3;
  /** Subtle idle spin speed */
  spinSpeed: number;
  /** Normalized stage center offset X in viewport fraction (-0.5..0.5) */
  stageOffsetX: number;
  triangles: Tri3D[];
}

export const POLYGON_COUNT = 64;

// --- Vector math utilities ---
export function vec3(x: number, y: number, z: number): Vec3 {
  return { x, y, z };
}

export function add(u: Vec3, v: Vec3): Vec3 {
  return { x: u.x + v.x, y: u.y + v.y, z: u.z + v.z };
}

export function sub(u: Vec3, v: Vec3): Vec3 {
  return { x: u.x - v.x, y: u.y - v.y, z: u.z - v.z };
}

export function scale(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-6) return { x: 0, y: 0, z: 1 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function rotateEuler(v: Vec3, rx: number, ry: number, rz: number): Vec3 {
  // Rotate around X
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y1 = v.y * cx - v.z * sx;
  const z1 = v.y * sx + v.z * cx;
  const x1 = v.x;

  // Rotate around Y
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x2 = x1 * cy + z1 * sy;
  const z2 = -x1 * sy + z1 * cy;
  const y2 = y1;

  // Rotate around Z
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  return {
    x: x2 * cz - y2 * sz,
    y: x2 * sz + y2 * cz,
    z: z2,
  };
}

export function rotateAroundAxis(v: Vec3, axis: Vec3, angle: number): Vec3 {
  const k = normalize(axis);
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const kCrossV = cross(k, v);
  const kDotV = dot(k, v);
  return {
    x: v.x * cosA + kCrossV.x * sinA + k.x * kDotV * (1 - cosA),
    y: v.y * cosA + kCrossV.y * sinA + k.y * kDotV * (1 - cosA),
    z: v.z * cosA + kCrossV.z * sinA + k.z * kDotV * (1 - cosA),
  };
}

export function triCentroid(t: Tri3D): Vec3 {
  return {
    x: (t.a.x + t.b.x + t.c.x) / 3,
    y: (t.a.y + t.b.y + t.c.y) / 3,
    z: (t.a.z + t.b.z + t.c.z) / 3,
  };
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function smoothstep(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

// --- Geometry helper builders ---
function pushQuad(list: Tri3D[], p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, accent = 0.2): void {
  list.push({ a: p0, b: p1, c: p2, accent });
  list.push({ a: p0, b: p2, c: p3, accent });
}

function pushPrism(
  list: Tri3D[],
  center: Vec3,
  rx: number,
  ry: number,
  rz: number,
  accent = 0.25
): void {
  const x0 = center.x - rx;
  const x1 = center.x + rx;
  const y0 = center.y - ry;
  const y1 = center.y + ry;
  const z0 = center.z - rz;
  const z1 = center.z + rz;

  const v000 = vec3(x0, y0, z0);
  const v100 = vec3(x1, y0, z0);
  const v110 = vec3(x1, y1, z0);
  const v010 = vec3(x0, y1, z0);
  const v001 = vec3(x0, y0, z1);
  const v101 = vec3(x1, y0, z1);
  const v111 = vec3(x1, y1, z1);
  const v011 = vec3(x0, y1, z1);

  pushQuad(list, v001, v101, v111, v011, accent); // front
  pushQuad(list, v100, v000, v010, v110, accent); // back
  pushQuad(list, v011, v111, v110, v010, accent); // top
  pushQuad(list, v000, v100, v101, v001, accent); // bottom
  pushQuad(list, v101, v100, v110, v111, accent); // right
  pushQuad(list, v000, v001, v011, v010, accent); // left
}

function triArea2(t: Tri3D): number {
  const ab = sub(t.b, t.a);
  const ac = sub(t.c, t.a);
  const cr = cross(ab, ac);
  return cr.x * cr.x + cr.y * cr.y + cr.z * cr.z;
}

function subdivideToCount(tris: Tri3D[], targetCount: number): Tri3D[] {
  const out = tris.slice(0, targetCount);
  // Subdivide the largest-area triangles cleanly so facet density stays balanced
  while (out.length < targetCount && out.length > 0) {
    let bestIdx = 0;
    let bestArea = -1;
    for (let i = 0; i < out.length; i++) {
      const a2 = triArea2(out[i]);
      if (a2 > bestArea) {
        bestArea = a2;
        bestIdx = i;
      }
    }
    const t = out[bestIdx];
    const mab = lerpVec3(t.a, t.b, 0.5);
    const mbc = lerpVec3(t.b, t.c, 0.5);
    const mca = lerpVec3(t.c, t.a, 0.5);
    const needed = targetCount - out.length;
    if (needed >= 3) {
      out[bestIdx] = { a: t.a, b: mab, c: mca, accent: t.accent };
      out.push(
        { a: mab, b: t.b, c: mbc, accent: t.accent },
        { a: mca, b: mbc, c: t.c, accent: t.accent },
        { a: mab, b: mbc, c: mca, accent: Math.min(1, t.accent + 0.15) }
      );
    } else {
      out[bestIdx] = { a: t.a, b: mab, c: t.c, accent: t.accent };
      out.push({ a: mab, b: t.b, c: t.c, accent: t.accent });
    }
  }
  return out.slice(0, targetCount);
}

// =========================================================================
// SHAPE 1: KYBER HOLOCRON CORE (Hero)
// Beveled Jedi/Sith Holocron frame + levitating Kyber octahedral crystal core
// =========================================================================
function buildHolocron(): Tri3D[] {
  const tris: Tri3D[] = [];
  const s = 0.92;
  const inner = 0.52;

  // Inner glowing Kyber crystal (bipyramid / octahedron: 8 faces -> 16 split or 8)
  const top = vec3(0, 0.62, 0);
  const bot = vec3(0, -0.62, 0);
  const ring = [
    vec3(0.42, 0, 0),
    vec3(0, 0, 0.42),
    vec3(-0.42, 0, 0),
    vec3(0, 0, -0.42),
  ];
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    tris.push({ a: top, b: ring[i], c: ring[n], accent: 1.0 });
    tris.push({ a: bot, b: ring[n], c: ring[i], accent: 0.95 });
  }

  // Outer Holocron armored cube faces with glowing window cutouts (6 faces * 8 triangles = 48)
  const faceBasis: Array<{ n: Vec3; u: Vec3; v: Vec3 }> = [
    { n: vec3(0, 0, 1), u: vec3(1, 0, 0), v: vec3(0, 1, 0) },
    { n: vec3(0, 0, -1), u: vec3(-1, 0, 0), v: vec3(0, 1, 0) },
    { n: vec3(1, 0, 0), u: vec3(0, 0, -1), v: vec3(0, 1, 0) },
    { n: vec3(-1, 0, 0), u: vec3(0, 0, 1), v: vec3(0, 1, 0) },
    { n: vec3(0, 1, 0), u: vec3(1, 0, 0), v: vec3(0, 0, -1) },
    { n: vec3(0, -1, 0), u: vec3(1, 0, 0), v: vec3(0, 0, 1) },
  ];

  const pt = (b: { n: Vec3; u: Vec3; v: Vec3 }, uu: number, vv: number, depth: number): Vec3 =>
    add(add(scale(b.n, depth), scale(b.u, uu)), scale(b.v, vv));

  for (const b of faceBasis) {
    const o0 = pt(b, -s, -s, s);
    const o1 = pt(b, s, -s, s);
    const o2 = pt(b, s, s, s);
    const o3 = pt(b, -s, s, s);

    const i0 = pt(b, -inner, -inner, s * 0.94);
    const i1 = pt(b, inner, -inner, s * 0.94);
    const i2 = pt(b, inner, inner, s * 0.94);
    const i3 = pt(b, -inner, inner, s * 0.94);

    // 4 beveled border trapezoids = 8 triangles per face
    pushQuad(tris, o0, o1, i1, i0, 0.18);
    pushQuad(tris, o1, o2, i2, i1, 0.28);
    pushQuad(tris, o2, o3, i3, i2, 0.18);
    pushQuad(tris, o3, o0, i0, i3, 0.28);
  }

  // Corner energy chevrons (8 triangles) -> 8 + 48 + 8 = 64 exact!
  for (let i = 0; i < 8; i++) {
    const sx = i & 1 ? 1 : -1;
    const sy = i & 2 ? 1 : -1;
    const sz = i & 4 ? 1 : -1;
    const tip = vec3(sx * 1.14, sy * 1.14, sz * 1.14);
    const a = vec3(sx * 0.92, sy * 0.72, sz * 0.92);
    const b = vec3(sx * 0.72, sy * 0.92, sz * 0.92);
    tris.push({ a: tip, b, c: a, accent: 0.78 });
  }

  return subdivideToCount(tris, POLYGON_COUNT);
}

// =========================================================================
// SHAPE 2: X-WING INTERCEPTOR STARFIGHTER (About & Education)
// Sleek pointed fuselage + canopy + 4 swept S-foils in attack X-formation
// =========================================================================
function buildStarfighter(): Tri3D[] {
  const tris: Tri3D[] = [];

  // Nose cone (tip at z = +1.65, base ring at z = +0.55)
  const noseTip = vec3(0, -0.02, 1.65);
  const noseRing = [
    vec3(0, 0.16, 0.55),
    vec3(0.2, 0.02, 0.55),
    vec3(0.14, -0.16, 0.55),
    vec3(-0.14, -0.16, 0.55),
    vec3(-0.2, 0.02, 0.55),
  ];
  for (let i = 0; i < 5; i++) {
    const n = (i + 1) % 5;
    tris.push({ a: noseTip, b: noseRing[i], c: noseRing[n], accent: 0.25 });
  }

  // Mid fuselage (z = +0.55 to -0.95)
  const aftRing = [
    vec3(0, 0.24, -0.95),
    vec3(0.28, 0.06, -0.95),
    vec3(0.22, -0.22, -0.95),
    vec3(-0.22, -0.22, -0.95),
    vec3(-0.28, 0.06, -0.95),
  ];
  for (let i = 0; i < 5; i++) {
    const n = (i + 1) % 5;
    pushQuad(tris, noseRing[i], aftRing[i], aftRing[n], noseRing[n], 0.22);
  }

  // Rear thruster plate (glowing kyber core)
  const aftCenter = vec3(0, 0, -1.05);
  for (let i = 0; i < 5; i++) {
    const n = (i + 1) % 5;
    tris.push({ a: aftCenter, b: aftRing[n], c: aftRing[i], accent: 0.95 });
  }

  // Cockpit canopy (glowing glass prism on top)
  const cFront = vec3(0, 0.26, 0.42);
  const cMid = vec3(0, 0.42, -0.05);
  const cBack = vec3(0, 0.28, -0.58);
  const cLeft = vec3(-0.17, 0.14, -0.05);
  const cRight = vec3(0.17, 0.14, -0.05);
  tris.push({ a: cFront, b: cMid, c: cLeft, accent: 0.88 });
  tris.push({ a: cFront, b: cRight, c: cMid, accent: 0.88 });
  tris.push({ a: cBack, b: cLeft, c: cMid, accent: 0.78 });
  tris.push({ a: cBack, b: cMid, c: cRight, accent: 0.78 });

  // Four S-foil wings locked in attack X-position (each wing = top + bottom + laser tip)
  const wingConfigs = [
    { sx: 1, sy: 1 },
    { sx: 1, sy: -1 },
    { sx: -1, sy: 1 },
    { sx: -1, sy: -1 },
  ];

  for (const w of wingConfigs) {
    const rootFront = vec3(w.sx * 0.24, w.sy * 0.06, -0.18);
    const rootBack = vec3(w.sx * 0.26, w.sy * 0.06, -0.92);
    const tipFront = vec3(w.sx * 1.48, w.sy * 0.62, -0.52);
    const tipBack = vec3(w.sx * 1.42, w.sy * 0.58, -0.96);

    // Upper & lower surfaces of S-foil
    pushQuad(tris, rootFront, tipFront, tipBack, rootBack, 0.34);

    // Wing engine nacelle triangle
    const engFront = vec3(w.sx * 0.45, w.sy * 0.22, -0.12);
    const engBack = vec3(w.sx * 0.45, w.sy * 0.22, -1.04);
    const engOut = vec3(w.sx * 0.6, w.sy * 0.2, -0.55);
    tris.push({ a: engFront, b: engOut, c: engBack, accent: 0.68 });
    tris.push({ a: rootBack, b: engBack, c: engOut, accent: 0.85 });

    // Wingtip laser cannon spear
    const laserBase = vec3(w.sx * 1.45, w.sy * 0.61, -0.56);
    const laserTip = vec3(w.sx * 1.48, w.sy * 0.63, 0.25);
    const laserSide = vec3(w.sx * 1.37, w.sy * 0.56, -0.52);
    tris.push({ a: laserBase, b: laserTip, c: laserSide, accent: 0.98 });
  }

  return subdivideToCount(tris, POLYGON_COUNT);
}

// =========================================================================
// SHAPE 3: ORBITAL CANSAT & ROCKET FIN ASSEMBLY (Experience — India Space Lab)
// Aerodynamic nosecone, telemetry cylinder, 4 swept rocket fins, upper dish
// =========================================================================
function buildCanSatRocket(): Tri3D[] {
  const tris: Tri3D[] = [];
  const segs = 6;
  const rBody = 0.35;
  const yTip = 1.48;
  const yShoulder = 0.72;
  const yMid = 0.05;
  const yBase = -0.95;

  const ringAt = (y: number, r: number): Vec3[] => {
    const pts: Vec3[] = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(vec3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return pts;
  };

  const rShoulder = ringAt(yShoulder, rBody);
  const rMid = ringAt(yMid, rBody * 1.06);
  const rBase = ringAt(yBase, rBody * 0.92);
  const rNozzle = ringAt(yBase - 0.34, rBody * 0.58);
  const tip = vec3(0, yTip, 0);

  // Nosecone (6 tris)
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    tris.push({ a: tip, b: rShoulder[i], c: rShoulder[n], accent: 0.85 });
  }

  // Upper payload bay (12 tris)
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    pushQuad(tris, rShoulder[i], rMid[i], rMid[n], rShoulder[n], i % 2 === 0 ? 0.38 : 0.24);
  }

  // Lower stage fuselage (12 tris)
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    pushQuad(tris, rMid[i], rBase[i], rBase[n], rMid[n], 0.24);
  }

  // Closed thruster bell (12 tris — full quads, no triangular holes)
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    pushQuad(tris, rBase[i], rNozzle[i], rNozzle[n], rBase[n], 0.96);
  }

  // 4 Swept Structural Rocket Fins (SimScale CFD/FEA nod! 4 * 4 = 16 tris)
  for (let f = 0; f < 4; f++) {
    const a = (f / 4) * Math.PI * 2 + Math.PI / 4;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const px = -dz * 0.04;
    const pz = dx * 0.04;

    const rootTop = vec3(dx * rBody, -0.18, dz * rBody);
    const rootBot = vec3(dx * rBody * 0.92, -0.92, dz * rBody * 0.92);
    const tipTop = vec3(dx * 1.18, -0.68, dz * 1.18);
    const tipBot = vec3(dx * 1.14, -1.16, dz * 1.14);

    // Two angled faces per fin for 3D airfoil thickness
    const midRidge = vec3(dx * 0.72 + px, -0.65, dz * 0.72 + pz);
    const midBack = vec3(dx * 0.72 - px, -0.65, dz * 0.72 - pz);

    tris.push({ a: rootTop, b: tipTop, c: midRidge, accent: 0.55 });
    tris.push({ a: midRidge, b: tipTop, c: tipBot, accent: 0.75 });
    tris.push({ a: rootBot, b: midBack, c: tipBot, accent: 0.38 });
    tris.push({ a: rootTop, b: rootBot, c: midBack, accent: 0.42 });
  }

  return subdivideToCount(tris, POLYGON_COUNT);
}

// =========================================================================
// SHAPE 4: 3-DOF DELTA PARALLEL ROBOT (Projects — STM32 Flagship)
// Top actuator housing + 3 articulated upper arms + parallel linkages + effector
// =========================================================================
function buildDeltaRobot(): Tri3D[] {
  const tris: Tri3D[] = [];

  // Top hexagonal actuator base plate (y = +0.92..+1.12)
  const topY = 1.05;
  const botY = 0.84;
  const rTop = 0.95;
  const topCenter = vec3(0, topY + 0.14, 0);
  const topRing: Vec3[] = [];
  const botRing: Vec3[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    topRing.push(vec3(Math.cos(a) * rTop, topY, Math.sin(a) * rTop));
    botRing.push(vec3(Math.cos(a) * rTop * 0.92, botY, Math.sin(a) * rTop * 0.92));
  }
  for (let i = 0; i < 6; i++) {
    const n = (i + 1) % 6;
    tris.push({ a: topCenter, b: topRing[i], c: topRing[n], accent: 0.32 });
    pushQuad(tris, topRing[i], botRing[i], botRing[n], topRing[n], i % 2 === 0 ? 0.58 : 0.25);
  }

  // Lower moving end-effector platform (y = -0.78)
  const effY = -0.78;
  const effR = 0.34;
  const effTip = vec3(0, -1.16, 0);
  const effRing: Vec3[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    effRing.push(vec3(Math.cos(a) * effR, effY, Math.sin(a) * effR));
  }
  for (let i = 0; i < 6; i++) {
    const n = (i + 1) % 6;
    tris.push({ a: effTip, b: effRing[n], c: effRing[i], accent: 0.98 });
  }

  // 3 Kinematic Delta Arms spaced at 120 deg
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const tx = -dz;
    const tz = dx;

    // Shoulder joint on base -> elbow outward -> dual parallel rods to effector
    const shoulder = vec3(dx * 0.78, 0.84, dz * 0.78);
    const elbow = vec3(dx * 1.32, 0.24, dz * 1.32);
    const wrist = vec3(dx * effR, effY, dz * effR);

    const wArm = 0.09;
    const sL = vec3(shoulder.x + tx * wArm, shoulder.y, shoulder.z + tz * wArm);
    const sR = vec3(shoulder.x - tx * wArm, shoulder.y, shoulder.z - tz * wArm);
    const eL = vec3(elbow.x + tx * wArm, elbow.y, elbow.z + tz * wArm);
    const eR = vec3(elbow.x - tx * wArm, elbow.y, elbow.z - tz * wArm);
    const eTop = vec3(elbow.x, elbow.y + 0.11, elbow.z);

    // Upper bicep actuator arm (4 tris)
    pushQuad(tris, sL, eL, eR, sR, 0.66);
    tris.push({ a: sL, b: eTop, c: eL, accent: 0.45 });
    tris.push({ a: sR, b: eR, c: eTop, accent: 0.45 });

    // Dual parallel forearm linkages (parallelogram rods: 4 tris)
    const rodSep = 0.12;
    const wL = vec3(wrist.x + tx * rodSep, wrist.y, wrist.z + tz * rodSep);
    const wR = vec3(wrist.x - tx * rodSep, wrist.y, wrist.z - tz * rodSep);
    const eRodL = vec3(elbow.x + tx * rodSep, elbow.y, elbow.z + tz * rodSep);
    const eRodR = vec3(elbow.x - tx * rodSep, elbow.y, elbow.z - tz * rodSep);

    tris.push({
      a: eRodL,
      b: wL,
      c: vec3((eRodL.x + wL.x) / 2, (eRodL.y + wL.y) / 2 + 0.05, (eRodL.z + wL.z) / 2),
      accent: 0.9,
    });
    tris.push({
      a: eRodR,
      b: wR,
      c: vec3((eRodR.x + wR.x) / 2, (eRodR.y + wR.y) / 2 + 0.05, (eRodR.z + wR.z) / 2),
      accent: 0.9,
    });
    // Cross brace connecting parallelogram
    pushQuad(tris, eRodL, eRodR, wR, wL, 0.24);
  }

  return subdivideToCount(tris, POLYGON_COUNT);
}

// =========================================================================
// SHAPE 5: HYPERDRIVE GEODESIC REACTOR (Skills Arsenal)
// Icosahedron core + equatorial orbital shield ring
// =========================================================================
function buildHyperdriveMatrix(): Tri3D[] {
  const tris: Tri3D[] = [];
  const phi = (1 + Math.sqrt(5)) / 2;
  const r = 0.78;
  const normScale = r / Math.hypot(1, phi);

  const verts: Vec3[] = [
    vec3(-1, phi, 0),
    vec3(1, phi, 0),
    vec3(-1, -phi, 0),
    vec3(1, -phi, 0),
    vec3(0, -1, phi),
    vec3(0, 1, phi),
    vec3(0, -1, -phi),
    vec3(0, 1, -phi),
    vec3(phi, 0, -1),
    vec3(phi, 0, 1),
    vec3(-phi, 0, -1),
    vec3(-phi, 0, 1),
  ].map((v) => scale(v, normScale));

  const faces = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];

  // 20 icosahedron faces -> split each into 2 = 40 facets
  for (let i = 0; i < faces.length; i++) {
    const [ia, ib, ic] = faces[i];
    const a = verts[ia];
    const b = verts[ib];
    const c = verts[ic];
    const m = scale(normalize(lerpVec3(a, b, 0.5)), r * 1.03);
    tris.push({ a, b: m, c, accent: i % 3 === 0 ? 0.85 : 0.3 });
    tris.push({ a: m, b, c, accent: i % 2 === 0 ? 0.45 : 0.22 });
  }

  // Tilted equatorial energy ring (12 segments * 2 = 24 facets -> 40 + 24 = 64 exact!)
  const ringSegs = 12;
  const rIn = 1.04;
  const rOut = 1.32;
  for (let i = 0; i < ringSegs; i++) {
    const a0 = (i / ringSegs) * Math.PI * 2;
    const a1 = ((i + 0.72) / ringSegs) * Math.PI * 2;
    const p0 = rotateEuler(vec3(Math.cos(a0) * rIn, 0.04, Math.sin(a0) * rIn), 0.35, 0, -0.25);
    const p1 = rotateEuler(vec3(Math.cos(a0) * rOut, -0.04, Math.sin(a0) * rOut), 0.35, 0, -0.25);
    const p2 = rotateEuler(vec3(Math.cos(a1) * rOut, -0.04, Math.sin(a1) * rOut), 0.35, 0, -0.25);
    const p3 = rotateEuler(vec3(Math.cos(a1) * rIn, 0.04, Math.sin(a1) * rIn), 0.35, 0, -0.25);
    pushQuad(tris, p0, p1, p2, p3, i % 2 === 0 ? 0.96 : 0.6);
  }

  return subdivideToCount(tris, POLYGON_COUNT);
}

// =========================================================================
// SHAPE 6: BESKAR HONOR CREST / MANDALORIAN SHIELD (Certifications & Award)
// Faceted ceremonial crest with sculpted angular T-visor geometry
// =========================================================================
function buildBeskarShield(): Tri3D[] {
  const tris: Tri3D[] = [];

  // Symmetric outer shield contour (right half mirrored to left)
  const zFront = 0.26;
  const zEdge = -0.14;

  const crown = vec3(0, 1.32, zEdge);
  const crownInner = vec3(0, 1.04, zFront + 0.06);
  const chin = vec3(0, -1.32, zEdge);
  const chinInner = vec3(0, -0.96, zFront);
  const centerBridge = vec3(0, 0.22, zFront + 0.14);
  const lowerCenter = vec3(0, -0.35, zFront + 0.08);

  for (const sx of [1, -1]) {
    const oTop = vec3(sx * 0.72, 1.02, zEdge);
    const oShoulder = vec3(sx * 1.05, 0.38, zEdge);
    const oJaw = vec3(sx * 0.84, -0.52, zEdge);
    const oChinSide = vec3(sx * 0.36, -1.06, zEdge);

    const iBrow = vec3(sx * 0.62, 0.56, zFront);
    const iCheek = vec3(sx * 0.72, -0.06, zFront + 0.04);
    const iJaw = vec3(sx * 0.44, -0.66, zFront + 0.02);

    // Visor T-bar accents (glowing kyber/beskar slit!)
    const vMidTop = vec3(0, 0.44, zFront + 0.18);
    const vOutTop = vec3(sx * 0.66, 0.38, zFront + 0.08);
    const vOutBot = vec3(sx * 0.58, 0.16, zFront + 0.1);
    const vMidBot = vec3(sx * 0.11, 0.16, zFront + 0.16);
    const vStemBot = vec3(sx * 0.09, -0.78, zFront + 0.12);

    // Glowing T-visor (4 tris per side = 8)
    pushQuad(tris, vMidTop, vOutTop, vOutBot, vMidBot, 0.98);
    pushQuad(tris, vMidBot, lowerCenter, chinInner, vStemBot, 0.95);

    // Forehead & dome plates
    tris.push({ a: crown, b: oTop, c: crownInner, accent: 0.35 });
    tris.push({ a: crownInner, b: oTop, c: iBrow, accent: 0.45 });
    tris.push({ a: crownInner, b: iBrow, c: vMidTop, accent: 0.52 });
    tris.push({ a: oTop, b: oShoulder, c: iBrow, accent: 0.25 });

    // Cheek armor bevels
    tris.push({ a: oShoulder, b: iCheek, c: iBrow, accent: 0.32 });
    tris.push({ a: oShoulder, b: oJaw, c: iCheek, accent: 0.22 });
    tris.push({ a: iCheek, b: vOutBot, c: iBrow, accent: 0.42 });
    tris.push({ a: iCheek, b: iJaw, c: vOutBot, accent: 0.38 });
    tris.push({ a: iJaw, b: vStemBot, c: vOutBot, accent: 0.48 });

    // Lower jaw & chin guard
    tris.push({ a: oJaw, b: oChinSide, c: iJaw, accent: 0.24 });
    tris.push({ a: oChinSide, b: chin, c: chinInner, accent: 0.36 });
    tris.push({ a: oChinSide, b: chinInner, c: iJaw, accent: 0.3 });

    // Center crest ridge
    tris.push({ a: centerBridge, b: vMidTop, c: vMidBot, accent: 0.85 });

    // Back shield structural bevel
    tris.push({ a: crown, b: vec3(0, 0, -0.36), c: oShoulder, accent: 0.16 });
    tris.push({ a: oShoulder, b: vec3(0, 0, -0.36), c: oJaw, accent: 0.16 });
    tris.push({ a: oJaw, b: vec3(0, 0, -0.36), c: chin, accent: 0.16 });
  }

  // Top floating honor star crest
  pushPrism(tris, vec3(0, 1.48, 0.05), 0.14, 0.14, 0.08, 0.92);

  return subdivideToCount(tris, POLYGON_COUNT);
}

// =========================================================================
// SHAPE 7: R2 ASTROMECH DROID CORE (GitHub Open-Source Archive)
// Faceted hemisphere dome + optical radar eye + cylindrical hull + tripod legs
// =========================================================================
function buildAstromechDroid(): Tri3D[] {
  const tris: Tri3D[] = [];
  const segs = 8;
  const rBody = 0.62;

  const ring = (y: number, r: number): Vec3[] => {
    const pts: Vec3[] = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(vec3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    return pts;
  };

  const domeApex = vec3(0, 1.24, 0);
  const domeMid = ring(0.98, rBody * 0.74);
  const domeBase = ring(0.56, rBody);
  const bodyBot = ring(-0.56, rBody * 0.96);
  const bellyTip = vec3(0, -0.96, 0);

  // Domed head (8 cap + 16 mid band = 24 tris)
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    tris.push({ a: domeApex, b: domeMid[i], c: domeMid[n], accent: i % 2 === 0 ? 0.85 : 0.45 });
    pushQuad(tris, domeMid[i], domeBase[i], domeBase[n], domeMid[n], i === 1 || i === 2 ? 0.96 : 0.36);
  }

  // Cylindrical astromech body (16 tris)
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    pushQuad(tris, domeBase[i], bodyBot[i], bodyBot[n], domeBase[n], i === 1 ? 0.78 : 0.24);
  }

  // Glowing front holoprojector eye prism (2 tris)
  pushQuad(
    tris,
    vec3(-0.14, 0.94, rBody * 0.84),
    vec3(0.14, 0.94, rBody * 0.84),
    vec3(0.12, 0.72, rBody * 0.94),
    vec3(-0.12, 0.72, rBody * 0.94),
    1.0
  );

  // Center tapered chassis foot (6 tris)
  for (let i = 0; i < 6; i++) {
    const idx = i;
    const next = (i + 1) % segs;
    tris.push({ a: bellyTip, b: bodyBot[next], c: bodyBot[idx], accent: 0.48 });
  }

  // Two heavy side legs + angled treads (2 * 8 = 16 tris -> 24+16+2+6+16 = 64 exact!)
  for (const sx of [1, -1]) {
    const xIn = sx * (rBody + 0.04);
    const xOut = sx * (rBody + 0.28);
    // Outer leg shaft (front, back, side)
    pushQuad(
      tris,
      vec3(xOut, 0.44, 0.16),
      vec3(xOut, 0.44, -0.16),
      vec3(xOut + sx * 0.04, -0.96, -0.16),
      vec3(xOut + sx * 0.04, -0.96, 0.16),
      0.56
    );
    pushQuad(
      tris,
      vec3(xIn, 0.44, 0.16),
      vec3(xOut, 0.44, 0.16),
      vec3(xOut + sx * 0.04, -0.96, 0.16),
      vec3(xIn, -0.96, 0.16),
      0.32
    );
    // Angled trapezoid foot wedge (4 tris)
    pushQuad(
      tris,
      vec3(xIn - sx * 0.04, -0.92, 0.28),
      vec3(xOut + sx * 0.08, -0.92, 0.28),
      vec3(xOut + sx * 0.12, -1.24, 0.36),
      vec3(xIn - sx * 0.08, -1.24, 0.36),
      0.86
    );
    pushQuad(
      tris,
      vec3(xOut + sx * 0.08, -0.92, 0.28),
      vec3(xOut + sx * 0.08, -0.92, -0.28),
      vec3(xOut + sx * 0.12, -1.24, -0.34),
      vec3(xOut + sx * 0.12, -1.24, 0.36),
      0.44
    );
  }

  return subdivideToCount(tris, POLYGON_COUNT);
}

// =========================================================================
// SHAPE 8: HOLONET COMMS RELAY BEACON (Contact & Subspace Link)
// Complete symmetric parabolic dish + glowing transceiver spire + tripod anchor
// =========================================================================
function buildCommsBeacon(): Tri3D[] {
  const tris: Tri3D[] = [];
  const segs = 10;
  const rInner = 0.28;
  const rMid = 0.74;
  const rOuter = 1.2;

  const tilt = (v: Vec3): Vec3 => rotateEuler(v, -0.42, 0.18, 0);

  const ringIn: Vec3[] = [];
  const ringMid: Vec3[] = [];
  const ringOut: Vec3[] = [];
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    ringIn.push(tilt(vec3(Math.cos(a) * rInner, 0.15, Math.sin(a) * rInner)));
    ringMid.push(tilt(vec3(Math.cos(a) * rMid, 0.34, Math.sin(a) * rMid)));
    ringOut.push(tilt(vec3(Math.cos(a) * rOuter, 0.68, Math.sin(a) * rOuter)));
  }

  // Complete symmetric parabolic dish (10 inner + 20 mid + 20 outer = 50 tris)
  const dishApex = tilt(vec3(0, 0.02, 0));
  for (let i = 0; i < segs; i++) {
    const n = (i + 1) % segs;
    tris.push({ a: dishApex, b: ringIn[i], c: ringIn[n], accent: 0.85 });
    pushQuad(tris, ringIn[i], ringMid[i], ringMid[n], ringIn[n], i % 2 === 0 ? 0.38 : 0.25);
    pushQuad(tris, ringMid[i], ringOut[i], ringOut[n], ringMid[n], i % 2 === 0 ? 0.56 : 0.42);
  }

  // Central transceiver spire + glowing focal emitter (6 tris)
  const focalTip = tilt(vec3(0, 1.36, 0));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const baseA = tilt(vec3(Math.cos(a) * 0.42, 0.24, Math.sin(a) * 0.42));
    const baseB = tilt(vec3(Math.cos(a + 0.26) * 0.42, 0.24, Math.sin(a + 0.26) * 0.42));
    const emitterMid = tilt(vec3(Math.cos(a + 0.13) * 0.16, 1.04, Math.sin(a + 0.13) * 0.16));
    tris.push({ a: focalTip, b: baseA, c: emitterMid, accent: 0.98 });
    tris.push({ a: focalTip, b: emitterMid, c: baseB, accent: 0.92 });
  }

  // Ground tripod pedestal (6 tris)
  const hub = vec3(0, -0.18, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const foot = vec3(Math.cos(a) * 0.84, -1.16, Math.sin(a) * 0.84);
    const sideL = vec3(Math.cos(a + 0.22) * 0.32, -0.58, Math.sin(a + 0.22) * 0.32);
    const sideR = vec3(Math.cos(a - 0.22) * 0.32, -0.58, Math.sin(a - 0.22) * 0.32);
    tris.push({ a: hub, b: foot, c: sideL, accent: 0.44 });
    tris.push({ a: hub, b: sideR, c: foot, accent: 0.34 });
  }

  return subdivideToCount(tris, POLYGON_COUNT);
}

// =========================================================================
// EXPORTED SHAPE CATALOGUE (1:1 aligned with all 8 portfolio sectors)
// =========================================================================
export const SHAPE_CATALOG: ShapeDefinition[] = [
  {
    id: 'holocron',
    sectionId: 'home',
    sectorCode: 'SECTOR 01',
    name: 'KYBER HOLOCRON CORE',
    subtitle: 'Identity & Telemetry Core',
    baseRotation: vec3(0.32, 0.45, 0.08),
    spinSpeed: 0.28,
    stageOffsetX: 0.22,
    triangles: buildHolocron(),
  },
  {
    id: 'starfighter',
    sectionId: 'about',
    sectorCode: 'SECTOR 02',
    name: 'T-65 INTERCEPTOR',
    subtitle: 'Academic Flight Dossier',
    baseRotation: vec3(0.38, -0.55, -0.12),
    spinSpeed: 0.22,
    stageOffsetX: -0.24,
    triangles: buildStarfighter(),
  },
  {
    id: 'cansat',
    sectionId: 'experience',
    sectorCode: 'SECTOR 03',
    name: 'ORBITAL CANSAT // FIN',
    subtitle: 'India Space Lab Mission',
    baseRotation: vec3(0.24, 0.3, -0.22),
    spinSpeed: 0.34,
    stageOffsetX: 0.24,
    triangles: buildCanSatRocket(),
  },
  {
    id: 'delta-robot',
    sectionId: 'projects',
    sectorCode: 'SECTOR 04',
    name: '3-DOF DELTA MECHANISM',
    subtitle: 'STM32 Parallel Robotics',
    baseRotation: vec3(0.28, 0.2, 0.04),
    spinSpeed: 0.26,
    stageOffsetX: -0.24,
    triangles: buildDeltaRobot(),
  },
  {
    id: 'hyperdrive',
    sectionId: 'skills',
    sectorCode: 'SECTOR 05',
    name: 'HYPERDRIVE MATRIX',
    subtitle: '6-Domain Tech Arsenal',
    baseRotation: vec3(0.22, 0.4, 0.1),
    spinSpeed: 0.3,
    stageOffsetX: 0.24,
    triangles: buildHyperdriveMatrix(),
  },
  {
    id: 'beskar-shield',
    sectionId: 'certifications',
    sectorCode: 'SECTOR 06',
    name: 'BESKAR HONOR CREST',
    subtitle: 'DFTA Honor & Credentials',
    baseRotation: vec3(0.14, -0.25, 0),
    spinSpeed: 0.2,
    stageOffsetX: -0.24,
    triangles: buildBeskarShield(),
  },
  {
    id: 'astromech',
    sectionId: 'github',
    sectorCode: 'SECTOR 07',
    name: 'R2 ASTROMECH CORE',
    subtitle: 'Open-Source Archive',
    baseRotation: vec3(0.22, -0.35, 0.04),
    spinSpeed: 0.24,
    stageOffsetX: 0.24,
    triangles: buildAstromechDroid(),
  },
  {
    id: 'comms-beacon',
    sectionId: 'contact',
    sectorCode: 'SECTOR 08',
    name: 'HOLONET COMMS RELAY',
    subtitle: 'Subspace Transmission',
    baseRotation: vec3(0.2, 0.35, 0.04),
    spinSpeed: 0.25,
    stageOffsetX: -0.22,
    triangles: buildCommsBeacon(),
  },
];

/**
 * Maps a real scrollY pixel position onto a normalized 0..1 progress value
 * anchored exactly to DOM section Y coordinates so every section locks its
 * corresponding 3D polygon sculpture at 100% regardless of section height or
 * active filters.
 */
export function computeSectionAnchoredProgress(
  scrollY: number,
  sectionAnchors: number[]
): number {
  const n = sectionAnchors.length;
  if (n <= 1 || !Number.isFinite(scrollY)) {
    return 0;
  }

  // Enforce non-decreasing anchors in case late sections clamp to maxScroll
  const anchors: number[] = new Array(n);
  anchors[0] = Number.isFinite(sectionAnchors[0]) ? sectionAnchors[0] : 0;
  for (let i = 1; i < n; i++) {
    const raw = Number.isFinite(sectionAnchors[i]) ? sectionAnchors[i] : anchors[i - 1];
    anchors[i] = Math.max(anchors[i - 1], raw);
  }

  if (scrollY <= anchors[0]) return 0;
  if (scrollY >= anchors[n - 1]) return 1;

  for (let i = 0; i < n - 1; i++) {
    const start = anchors[i];
    const end = anchors[i + 1];
    if (scrollY <= end) {
      const span = end - start;
      const localFrac = span > 1e-3 ? clamp((scrollY - start) / span, 0, 1) : 1;
      return (i + localFrac) / (n - 1);
    }
  }

  return 1;
}

// Deterministic per-polygon shatter / orbital physics metadata
interface ShardPhysics {
  scatterDir: Vec3;
  spinAxis: Vec3;
  spinAmount: number;
  phaseOffset: number;
  radialBoost: number;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const SHARD_PHYSICS: ShardPhysics[] = Array.from({ length: POLYGON_COUNT }, (_, i) => {
  const theta = seededRand(i * 3 + 1) * Math.PI * 2;
  const phi = Math.acos(2 * seededRand(i * 3 + 2) - 1);
  const scatterDir = vec3(
    Math.sin(phi) * Math.cos(theta),
    Math.sin(phi) * Math.sin(theta),
    Math.cos(phi)
  );
  const spinAxis = normalize(
    vec3(
      seededRand(i * 7 + 3) - 0.5,
      seededRand(i * 7 + 4) - 0.5,
      seededRand(i * 7 + 5) - 0.5
    )
  );
  return {
    scatterDir,
    spinAxis,
    spinAmount: 1.8 + seededRand(i * 11 + 6) * 2.8,
    phaseOffset: (seededRand(i * 13 + 9) - 0.5) * 0.26,
    radialBoost: 1.15 + seededRand(i * 17 + 2) * 1.45,
  };
});

export interface AssemblyState {
  activeShapeIndex: number;
  nextShapeIndex: number;
  activeShape: ShapeDefinition;
  /** 0 = maximally scattered shards, 1 = cleanly locked polygon sculpture */
  lockPercent: number;
  /** Projected 2D triangles sorted back-to-front */
  projected: ProjectedTri[];
  /** Screen-space center [cx, cy] of the 3D assembly */
  center: [number, number];
}

export interface ComputeAssemblyOptions {
  /** Normalized scroll progress 0..1 across the document */
  scrollProgress: number;
  /** Elapsed time in seconds */
  time: number;
  /** Viewport width in CSS px */
  width: number;
  /** Viewport height in CSS px */
  height: number;
  /** Pointer offset normalized -1..1 */
  mouseX?: number;
  mouseY?: number;
  /** Manual shatter override 0..1 (e.g. intro animation or Shatter button) */
  manualScatter?: number;
  /** Respect reduced motion */
  reducedMotion?: boolean;
}

const LIGHT_KEY = normalize(vec3(0.55, 0.72, 0.82));
const LIGHT_RIM = normalize(vec3(-0.75, -0.35, -0.55));

export function computeAssembledPolygons(opts: ComputeAssemblyOptions): AssemblyState {
  const {
    scrollProgress,
    time,
    width,
    height,
    mouseX = 0,
    mouseY = 0,
    manualScatter = 0,
    reducedMotion = false,
  } = opts;

  const shapeCount = SHAPE_CATALOG.length;
  const clampedScroll = clamp(Number.isFinite(scrollProgress) ? scrollProgress : 0, 0, 1);
  const scaled = clampedScroll * (shapeCount - 1);
  const idxA = Math.min(Math.floor(scaled), shapeCount - 1);
  const idxB = Math.min(idxA + 1, shapeCount - 1);
  const rawU = idxA === idxB ? 0 : scaled - idxA;

  const shapeA = SHAPE_CATALOG[idxA];
  const shapeB = SHAPE_CATALOG[idxB];
  const activeShapeIndex = rawU < 0.5 ? idxA : idxB;
  const activeShape = SHAPE_CATALOG[activeShapeIndex];

  // Global transition scatter bell curve (peaks cleanly at u = 0.5 between sections!)
  const transitionScatter = idxA === idxB ? 0 : Math.pow(Math.sin(rawU * Math.PI), 1.25);
  const combinedScatter = clamp(
    Math.max(transitionScatter, clamp(manualScatter, 0, 1)),
    0,
    1
  );
  const lockPercent = clamp(1 - combinedScatter * 0.88, 0, 1);

  // Smooth stage horizontal center interpolation (shifts subtly left/right on desktop to frame content)
  const smoothU = smoothstep(rawU);
  const isCompact = width < 960;
  const offsetXFrac = isCompact
    ? 0
    : shapeA.stageOffsetX + (shapeB.stageOffsetX - shapeA.stageOffsetX) * smoothU;
  const cx = width * (0.5 + offsetXFrac);
  const cy = height * (isCompact ? 0.52 : 0.5);

  // Global rotation combining base angle + continuous gentle orbit + mouse tilt + scroll twist
  const spinRate = shapeA.spinSpeed + (shapeB.spinSpeed - shapeA.spinSpeed) * smoothU;
  const idleT = reducedMotion ? 0 : time;
  const baseRx = shapeA.baseRotation.x + (shapeB.baseRotation.x - shapeA.baseRotation.x) * smoothU;
  const baseRy = shapeA.baseRotation.y + (shapeB.baseRotation.y - shapeA.baseRotation.y) * smoothU;
  const baseRz = shapeA.baseRotation.z + (shapeB.baseRotation.z - shapeA.baseRotation.z) * smoothU;

  const rotX = baseRx + mouseY * 0.32 + Math.sin(idleT * 0.5) * 0.08;
  const rotY = baseRy + idleT * spinRate + mouseX * 0.48 + rawU * Math.PI * 0.65;
  const rotZ = baseRz + Math.cos(idleT * 0.35) * 0.05;

  const minDim = Math.max(1, Math.min(width, height));
  const modelScale = minDim * (isCompact ? 0.25 : 0.31);
  const cameraZ = 4.6;
  const fov = modelScale * 3.15;

  const projected: ProjectedTri[] = [];

  for (let i = 0; i < POLYGON_COUNT; i++) {
    const tA = shapeA.triangles[i];
    const tB = shapeB.triangles[i];
    const phys = SHARD_PHYSICS[i];

    // Staggered per-polygon morph progress so shards peel & combine organically!
    const localU = smoothstep(clamp((rawU - phys.phaseOffset) / (1 - Math.abs(phys.phaseOffset) * 0.5), 0, 1));
    const localScatter = clamp(
      Math.max(
        idxA === idxB ? 0 : Math.pow(Math.sin(localU * Math.PI), 1.15),
        clamp(manualScatter, 0, 1)
      ),
      0,
      1
    );

    const a0 = lerpVec3(tA.a, tB.a, localU);
    const b0 = lerpVec3(tA.b, tB.b, localU);
    const c0 = lerpVec3(tA.c, tB.c, localU);
    const accent = tA.accent + (tB.accent - tA.accent) * localU;

    const cen = triCentroid({ a: a0, b: b0, c: c0, accent });

    // Local tumbling rotation + outward radial/vortex shard burst while transitioning
    let a1 = a0;
    let b1 = b0;
    let c1 = c0;

    if (localScatter > 0.002 && !reducedMotion) {
      const spinAngle = localScatter * phys.spinAmount;
      const ra = add(cen, rotateAroundAxis(sub(a0, cen), phys.spinAxis, spinAngle));
      const rb = add(cen, rotateAroundAxis(sub(b0, cen), phys.spinAxis, spinAngle));
      const rc = add(cen, rotateAroundAxis(sub(c0, cen), phys.spinAxis, spinAngle));

      // Outward radial + subtle helical swirl displacement
      const burstMag = localScatter * phys.radialBoost * 1.45;
      const swirlAngle = localScatter * 1.35;
      const burstDir = rotateEuler(phys.scatterDir, 0, swirlAngle, 0);
      const offset = scale(burstDir, burstMag);

      a1 = add(ra, offset);
      b1 = add(rb, offset);
      c1 = add(rc, offset);
    }

    // Apply global 3D object rotation
    const wa = rotateEuler(a1, rotX, rotY, rotZ);
    const wb = rotateEuler(b1, rotX, rotY, rotZ);
    const wc = rotateEuler(c1, rotX, rotY, rotZ);

    // Compute world normal & lighting (double-sided so floating scattered shards catch light!)
    const n = normalize(cross(sub(wb, wa), sub(wc, wa)));
    const key = Math.abs(dot(n, LIGHT_KEY));
    const rim = Math.max(0, Math.abs(dot(n, LIGHT_RIM)) - 0.35);

    const za = cameraZ - wa.z;
    const zb = cameraZ - wb.z;
    const zc = cameraZ - wc.z;
    if (za <= 0.3 || zb <= 0.3 || zc <= 0.3) {
      continue;
    }

    const paX = cx + (wa.x * fov) / za;
    const paY = cy - (wa.y * fov) / za;
    const pbX = cx + (wb.x * fov) / zb;
    const pbY = cy - (wb.y * fov) / zb;
    const pcX = cx + (wc.x * fov) / zc;
    const pcY = cy - (wc.y * fov) / zc;

    const avgDepth = (wa.z + wb.z + wc.z) / 3;
    const shardLock = 1 - localScatter;

    projected.push({
      points: [paX, paY, pbX, pbY, pcX, pcY],
      depth: avgDepth,
      light: 0.24 + key * 0.76,
      rim,
      accent,
      opacity: 0.42 + shardLock * 0.44,
      lockFactor: shardLock,
    });
  }

  // Painter's algorithm: farthest first (smaller z is farther from camera at +cameraZ)
  projected.sort((p, q) => p.depth - q.depth);

  return {
    activeShapeIndex,
    nextShapeIndex: idxB,
    activeShape,
    lockPercent,
    projected,
    center: [cx, cy],
  };
}
