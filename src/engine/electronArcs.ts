import * as THREE from 'three';
import { ELEMENTS } from '../data/elements';
import { MoleculeInstance } from '../types/chemistry';

export type ElectronArcKind = 'sigma' | 'pi' | 'ionic' | 'metallic' | 'lonepair';

export interface ElectronCoreOrb {
  mesh: THREE.Mesh;
  halo: THREE.Mesh;
  phaseOffset: number;
}

export interface BondElectronArc {
  kind: ElectronArcKind;
  curve: THREE.Curve<THREE.Vector3>;
  tubeMesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  orbs: ElectronCoreOrb[];
  phase: number;
  speed: number;
  enBias: number; // [-0.85, +0.85]: + favors p2 (t near 0/1 on figure-8), - favors p1 (t near 0.5)
  oneWay: boolean;
  acceptorLocalPos?: THREE.Vector3;
  impactFired: boolean;
}

export interface MoleculeElectronSystem {
  group: THREE.Group;
  arcs: BondElectronArc[];
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] };
}

const ARC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ARC_FRAG = /* glsl */ `
  precision mediump float;
  varying vec2 vUv;

  uniform float uPhase;
  uniform vec3 uColor;
  uniform vec3 uColorHot;
  uniform float uBias;
  uniform float uBaseOpacity;
  uniform float uPulseIntensity;
  uniform float uPairCount;
  uniform float uOneWay;
  uniform float uFade;

  float pulseAt(float x, float head, float oneWay) {
    float dBehind;
    float dAhead;
    if (oneWay > 0.5) {
      dBehind = head - x;
      dAhead = x - head;
      if (dBehind < 0.0) return exp(-max(0.0, dAhead) * 28.0) * 0.75;
      return exp(-dBehind * 4.5) * smoothstep(0.62, 0.0, dBehind);
    } else {
      dBehind = mod(head - x + 1.0, 1.0);
      dAhead = mod(x - head + 1.0, 1.0);
      float tail = exp(-dBehind * 5.4) * smoothstep(0.52, 0.0, dBehind);
      float lead = exp(-dAhead * 32.0) * 0.75;
      return max(tail, lead);
    }
  }

  void main() {
    float p = pulseAt(vUv.x, uPhase, uOneWay);
    if (uPairCount > 1.5) {
      float p2 = pulseAt(vUv.x, fract(uPhase + 0.5), uOneWay);
      p = max(p, p2);
    }
    if (uPairCount > 2.5) {
      float p3 = pulseAt(vUv.x, fract(uPhase + 0.333), uOneWay);
      float p4 = pulseAt(vUv.x, fract(uPhase + 0.666), uOneWay);
      p = max(p, max(p3, p4));
    }

    // Electronegativity polarity glow modulation (cos = +1 at atom B, -1 at atom A)
    float polarityMod = 1.0 + uBias * 0.42 * cos(vUv.x * 6.2831853);
    float endTaper = uOneWay > 0.5 ? sin(clamp(vUv.x, 0.0, 1.0) * 3.1415926) : 1.0;

    float alpha = (uBaseOpacity + p * 0.95 * uPulseIntensity) * polarityMod * endTaper * uFade;
    vec3 col = mix(uColor, uColorHot, clamp(p * 1.15, 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
  }
`;

// Shared lightweight sphere geometries for electron cores & halos
const sharedCoreGeo = new THREE.SphereGeometry(0.088, 10, 8);
const sharedHaloGeo = new THREE.SphereGeometry(0.195, 10, 8);

interface PaletteEntry {
  base: number;
  hot: number;
  core: number;
}

function getArcPalette(kind: ElectronArcKind, isLight: boolean): PaletteEntry {
  if (isLight) {
    switch (kind) {
      case 'sigma':    return { base: 0x0284c7, hot: 0x0369a1, core: 0x0284c7 };
      case 'pi':       return { base: 0x7c3aed, hot: 0x5b21b6, core: 0x7c3aed };
      case 'ionic':    return { base: 0xd97706, hot: 0xb45309, core: 0xd97706 };
      case 'metallic': return { base: 0xea580c, hot: 0xc2410c, core: 0xea580c };
      case 'lonepair': return { base: 0x0d9488, hot: 0x0f766e, core: 0x0d9488 };
    }
  }
  switch (kind) {
    case 'sigma':    return { base: 0x38bdf8, hot: 0xe0f2fe, core: 0x7dd3fc };
    case 'pi':       return { base: 0xa78bfa, hot: 0xf3e8ff, core: 0xc4b5fd };
    case 'ionic':    return { base: 0xfacc15, hot: 0xffffff, core: 0xfef08a };
    case 'metallic': return { base: 0xfb923c, hot: 0xfef3c7, core: 0xfdba74 };
    case 'lonepair': return { base: 0x2dd4bf, hot: 0xccfbf1, core: 0x5eead4 };
  }
}

function createArcMaterial(
  kind: ElectronArcKind,
  isLight: boolean,
  enBias: number,
  pairCount: number,
  oneWay: boolean,
  dense: boolean
): THREE.ShaderMaterial {
  const pal = getArcPalette(kind, isLight);
  return new THREE.ShaderMaterial({
    vertexShader: ARC_VERT,
    fragmentShader: ARC_FRAG,
    transparent: true,
    depthWrite: false,
    blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
    uniforms: {
      uPhase: { value: Math.random() },
      uColor: { value: new THREE.Color(pal.base) },
      uColorHot: { value: new THREE.Color(pal.hot) },
      uBias: { value: enBias },
      uBaseOpacity: { value: dense ? 0.14 : (isLight ? 0.30 : 0.24) },
      uPulseIntensity: { value: dense ? 0.85 : 1.05 },
      uPairCount: { value: pairCount },
      uOneWay: { value: oneWay ? 1.0 : 0.0 },
      uFade: { value: 1.0 }
    }
  });
}

function makeLocalFrame(p1: THREE.Vector3, p2: THREE.Vector3): {
  mid: THREE.Vector3;
  axis: THREE.Vector3;
  perp1: THREE.Vector3;
  perp2: THREE.Vector3;
  len: number;
} {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = Math.max(0.05, dir.length());
  const axis = dir.clone().divideScalar(len);
  const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

  const ref = Math.abs(axis.z) < 0.85 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
  const perp1 = new THREE.Vector3().crossVectors(axis, ref).normalize();
  const perp2 = new THREE.Vector3().crossVectors(axis, perp1).normalize();
  return { mid, axis, perp1, perp2, len };
}

/**
 * 3D Gerono Lemniscate (Figure-8) wrapping cleanly outside both atoms p1 and p2
 * and crossing through the shared covalent bonding midpoint.
 */
function buildSigmaFigure8Curve(
  mid: THREE.Vector3,
  axis: THREE.Vector3,
  perp1: THREE.Vector3,
  perp2: THREE.Vector3,
  len: number,
  r1: number,
  r2: number,
  enBias: number
): THREE.CatmullRomCurve3 {
  const rMax = Math.max(r1, r2);
  const halfSpan = len * 0.5 + rMax * 1.18;
  const bulge = Math.max(rMax * 1.08, len * 0.62);
  const shift = enBias * len * 0.13;
  const pts: THREE.Vector3[] = [];
  const N = 36;
  for (let i = 0; i < N; i++) {
    const theta = (i / N) * Math.PI * 2;
    const x = halfSpan * Math.cos(theta) + shift;
    const y = bulge * Math.sin(2 * theta);
    const z = bulge * 0.28 * Math.sin(theta);
    const pt = mid.clone()
      .addScaledVector(axis, x)
      .addScaledVector(perp1, y)
      .addScaledVector(perp2, z);
    pts.push(pt);
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
}

/**
 * Double-arch closed pi-orbital loop arching cleanly above (+archAxis) and below (-archAxis)
 * the sigma bond axis outside the atom spheres.
 */
function buildPiDoubleArchCurve(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  archAxis: THREE.Vector3,
  sideAxis: THREE.Vector3,
  len: number,
  archHeight: number
): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const halfN = 16;
  // Upper arch: p1 -> p2
  for (let i = 0; i < halfN; i++) {
    const u = i / halfN;
    const base = new THREE.Vector3().lerpVectors(p1, p2, u);
    const h = (0.18 + 0.82 * Math.sin(u * Math.PI)) * archHeight;
    const twist = Math.sin(u * Math.PI) * len * 0.08;
    pts.push(base.addScaledVector(archAxis, h).addScaledVector(sideAxis, twist));
  }
  // Lower arch: p2 -> p1
  for (let i = 0; i < halfN; i++) {
    const u = i / halfN;
    const base = new THREE.Vector3().lerpVectors(p2, p1, u);
    const h = (0.18 + 0.82 * Math.sin(u * Math.PI)) * archHeight;
    const twist = Math.sin(u * Math.PI) * len * 0.08;
    pts.push(base.addScaledVector(archAxis, -h).addScaledVector(sideAxis, -twist));
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
}

/**
 * One-way 3D parabolic Bezier arc leaping cleanly outside the cation shell into the anion shell.
 */
function buildIonicTransferCurve(
  donorPos: THREE.Vector3,
  acceptorPos: THREE.Vector3,
  perp1: THREE.Vector3,
  perp2: THREE.Vector3,
  len: number,
  donorR: number,
  acceptorR: number,
  arcAngleOffset: number
): THREE.QuadraticBezierCurve3 {
  const liftDir = perp1.clone().multiplyScalar(Math.cos(arcAngleOffset))
    .addScaledVector(perp2, Math.sin(arcAngleOffset))
    .normalize();
  const rMax = Math.max(donorR, acceptorR);
  const start = donorPos.clone().addScaledVector(liftDir, donorR * 0.85);
  const end = acceptorPos.clone().addScaledVector(liftDir, acceptorR * 0.85);
  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const apex = mid.addScaledVector(liftDir, Math.max(0.75, rMax * 0.85 + len * 0.35));
  return new THREE.QuadraticBezierCurve3(start, apex, end);
}

/**
 * Wide delocalized 3D wave loop orbiting clearly outside both metal atoms (electron sea).
 */
function buildMetallicSeaCurve(
  mid: THREE.Vector3,
  axis: THREE.Vector3,
  perp1: THREE.Vector3,
  perp2: THREE.Vector3,
  len: number,
  rMax: number
): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const N = 36;
  const rx = len * 0.5 + rMax * 1.45;
  const ry = Math.max(rMax * 1.45, len * 0.92);
  const rz = Math.max(rMax * 1.05, len * 0.68);
  for (let i = 0; i < N; i++) {
    const theta = (i / N) * Math.PI * 2;
    const x = rx * Math.cos(theta);
    const y = ry * Math.sin(2 * theta) * 0.72 + ry * 0.3 * Math.sin(theta);
    const z = rz * Math.sin(theta + 0.65);
    pts.push(
      mid.clone()
        .addScaledVector(axis, x)
        .addScaledVector(perp1, y)
        .addScaledVector(perp2, z)
    );
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
}

/**
 * Teardrop lone-pair orbital lobe extending cleanly outside central atom along lobeDir.
 */
function buildLonePairCurve(
  origin: THREE.Vector3,
  lobeDir: THREE.Vector3,
  perp1: THREE.Vector3,
  perp2: THREE.Vector3,
  atomR: number
): THREE.CatmullRomCurve3 {
  const reach = atomR * 1.98;
  const width = atomR * 0.68;
  const pts: THREE.Vector3[] = [];
  const N = 24;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const axial = reach * (0.48 + 0.52 * Math.cos(t));
    const lateral = width * Math.sin(t) * (0.68 + 0.32 * Math.cos(t * 0.5));
    const depth = width * 0.28 * Math.sin(2 * t);
    pts.push(
      origin.clone()
        .addScaledVector(lobeDir, Math.max(atomR * 0.55, axial))
        .addScaledVector(perp1, lateral)
        .addScaledVector(perp2, depth)
    );
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
}

function createElectronOrbs(
  parent: THREE.Group,
  kind: ElectronArcKind,
  isLight: boolean,
  count: number,
  dense: boolean,
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] }
): ElectronCoreOrb[] {
  const pal = getArcPalette(kind, isLight);
  const coreMat = new THREE.MeshBasicMaterial({
    color: isLight ? pal.core : 0xffffff,
    transparent: true,
    opacity: 0.95
  });
  const haloMat = new THREE.MeshBasicMaterial({
    color: pal.core,
    transparent: true,
    opacity: isLight ? 0.35 : 0.42,
    depthWrite: false,
    blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending
  });
  disposables.materials.push(coreMat, haloMat);

  const scale = dense ? 0.78 : 1.0;
  const orbs: ElectronCoreOrb[] = [];
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(sharedCoreGeo, coreMat);
    const halo = new THREE.Mesh(sharedHaloGeo, haloMat);
    mesh.scale.setScalar(scale);
    halo.scale.setScalar(scale);
    parent.add(mesh);
    parent.add(halo);
    orbs.push({ mesh, halo, phaseOffset: i / Math.max(1, count) });
  }
  return orbs;
}

type LonePairMode = 'bent2' | 'single1' | 'axial2' | 'equatorial3';

const LONE_PAIR_CONFIG: Record<string, { mode: LonePairMode; pairs: number; electronsPerLobe: number }> = {
  H2O: { mode: 'bent2', pairs: 2, electronsPerLobe: 2 },
  H2S: { mode: 'bent2', pairs: 2, electronsPerLobe: 2 },
  SF2: { mode: 'bent2', pairs: 2, electronsPerLobe: 2 },
  NH3: { mode: 'single1', pairs: 1, electronsPerLobe: 2 },
  SF4: { mode: 'single1', pairs: 1, electronsPerLobe: 2 },
  SO2: { mode: 'single1', pairs: 1, electronsPerLobe: 2 },
  NO2: { mode: 'single1', pairs: 1, electronsPerLobe: 1 },
  XeF4: { mode: 'axial2', pairs: 2, electronsPerLobe: 2 },
  XeF2: { mode: 'equatorial3', pairs: 3, electronsPerLobe: 2 }
};

export function buildMoleculeElectronArcs(
  mol: MoleculeInstance,
  isLight: boolean
): MoleculeElectronSystem {
  const group = new THREE.Group();
  const arcs: BondElectronArc[] = [];
  const disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] } = {
    geometries: [],
    materials: []
  };

  const dense = mol.bonds.length > 6;
  const tubeSegs = dense ? 24 : 44;
  const tubeRadSegs = dense ? 4 : 6;

  // 1. Inter-atomic bond arcs
  mol.bonds.forEach((b, bondIdx) => {
    const a1 = mol.atoms[b.a];
    const a2 = mol.atoms[b.b];
    if (!a1 || !a2) return;

    const p1 = new THREE.Vector3(a1.lx, a1.ly, a1.lz);
    const p2 = new THREE.Vector3(a2.lx, a2.ly, a2.lz);
    const frame = makeLocalFrame(p1, p2);
    if (frame.len < 0.08) return;

    const el1 = ELEMENTS[a1.el];
    const el2 = ELEMENTS[a2.el];
    const r1 = el1?.r ?? 0.58;
    const r2 = el2?.r ?? 0.58;
    const en1 = el1?.eneg ?? 2.0;
    const en2 = el2?.eneg ?? 2.0;
    const enBias = Math.max(-0.85, Math.min(0.85, (en2 - en1) / 2.2));

    if (b.style === 'ionic') {
      // Donor (lower EN / cation) -> Acceptor (higher EN / anion)
      const a1IsDonor = en1 <= en2;
      const donorPos = a1IsDonor ? p1 : p2;
      const acceptorPos = a1IsDonor ? p2 : p1;
      const donorR = a1IsDonor ? r1 : r2;
      const acceptorR = a1IsDonor ? r2 : r1;
      const arcAngle = (bondIdx % 4) * (Math.PI * 0.5) + 0.35;
      const curve = buildIonicTransferCurve(donorPos, acceptorPos, frame.perp1, frame.perp2, frame.len, donorR, acceptorR, arcAngle);

      const tubeGeo = new THREE.TubeGeometry(curve, dense ? 20 : 30, dense ? 0.032 : 0.046, tubeRadSegs, false);
      const mat = createArcMaterial('ionic', isLight, 0, 1, true, dense);
      disposables.geometries.push(tubeGeo);
      disposables.materials.push(mat);

      const tubeMesh = new THREE.Mesh(tubeGeo, mat);
      group.add(tubeMesh);

      const orbs = createElectronOrbs(group, 'ionic', isLight, 1, dense, disposables);
      arcs.push({
        kind: 'ionic',
        curve,
        tubeMesh,
        material: mat,
        orbs,
        phase: (bondIdx * 0.23) % 1,
        speed: 0.72,
        enBias: 0,
        oneWay: true,
        acceptorLocalPos: acceptorPos.clone(),
        impactFired: false
      });
      return;
    }

    if (b.style === 'metallic') {
      const curve = buildMetallicSeaCurve(frame.mid, frame.axis, frame.perp1, frame.perp2, frame.len, Math.max(r1, r2));
      const tubeGeo = new THREE.TubeGeometry(curve, 44, 0.04, 6, true);
      const mat = createArcMaterial('metallic', isLight, 0, 3, false, false);
      disposables.geometries.push(tubeGeo);
      disposables.materials.push(mat);

      const tubeMesh = new THREE.Mesh(tubeGeo, mat);
      group.add(tubeMesh);

      const orbs = createElectronOrbs(group, 'metallic', isLight, 3, false, disposables);
      arcs.push({
        kind: 'metallic',
        curve,
        tubeMesh,
        material: mat,
        orbs,
        phase: 0,
        speed: 0.58,
        enBias: 0,
        oneWay: false,
        impactFired: true
      });
      return;
    }

    // Covalent sigma figure-8 arc
    const rMax = Math.max(r1, r2);
    const sigmaCurve = buildSigmaFigure8Curve(frame.mid, frame.axis, frame.perp1, frame.perp2, frame.len, r1, r2, enBias);
    const sigmaGeo = new THREE.TubeGeometry(sigmaCurve, tubeSegs, dense ? 0.026 : 0.038, tubeRadSegs, true);
    const sigmaMat = createArcMaterial('sigma', isLight, enBias, dense ? 1 : 2, false, dense);
    disposables.geometries.push(sigmaGeo);
    disposables.materials.push(sigmaMat);

    const sigmaMesh = new THREE.Mesh(sigmaGeo, sigmaMat);
    group.add(sigmaMesh);

    const sigmaOrbs = createElectronOrbs(group, 'sigma', isLight, dense ? 1 : 2, dense, disposables);
    arcs.push({
      kind: 'sigma',
      curve: sigmaCurve,
      tubeMesh: sigmaMesh,
      material: sigmaMat,
      orbs: sigmaOrbs,
      phase: (bondIdx * 0.19) % 1,
      speed: 0.42,
      enBias,
      oneWay: false,
      impactFired: true
    });

    // Double bond: add upper/lower pi double-arch loop cleanly outside atom spheres
    if (b.order >= 2 && !dense) {
      const piCurve1 = buildPiDoubleArchCurve(p1, p2, frame.perp1, frame.perp2, frame.len, Math.max(rMax * 1.38, frame.len * 0.78));
      const piGeo1 = new THREE.TubeGeometry(piCurve1, 40, 0.036, 6, true);
      const piMat1 = createArcMaterial('pi', isLight, enBias * 0.7, 2, false, false);
      disposables.geometries.push(piGeo1);
      disposables.materials.push(piMat1);

      const piMesh1 = new THREE.Mesh(piGeo1, piMat1);
      group.add(piMesh1);

      const piOrbs1 = createElectronOrbs(group, 'pi', isLight, 2, false, disposables);
      arcs.push({
        kind: 'pi',
        curve: piCurve1,
        tubeMesh: piMesh1,
        material: piMat1,
        orbs: piOrbs1,
        phase: 0.15,
        speed: 0.54,
        enBias: enBias * 0.7,
        oneWay: false,
        impactFired: true
      });
    }

    // Triple bond: add orthogonal pi_z double-arch loop (90 deg rotated around bond axis)
    if (b.order === 3 && !dense) {
      const piCurve2 = buildPiDoubleArchCurve(p1, p2, frame.perp2, frame.perp1, frame.len, Math.max(rMax * 1.48, frame.len * 0.84));
      const piGeo2 = new THREE.TubeGeometry(piCurve2, 40, 0.034, 6, true);
      const piMat2 = createArcMaterial('pi', isLight, enBias * 0.7, 2, false, false);
      disposables.geometries.push(piGeo2);
      disposables.materials.push(piMat2);

      const piMesh2 = new THREE.Mesh(piGeo2, piMat2);
      group.add(piMesh2);

      const piOrbs2 = createElectronOrbs(group, 'pi', isLight, 2, false, disposables);
      arcs.push({
        kind: 'pi',
        curve: piCurve2,
        tubeMesh: piMesh2,
        material: piMat2,
        orbs: piOrbs2,
        phase: 0.4,
        speed: 0.62,
        enBias: enBias * 0.7,
        oneWay: false,
        impactFired: true
      });
    }
  });

  // 2. VSEPR Lone Pair orbital lobes on central atom 0 for bent/pyramidal/seesaw molecules
  const lpCfg = LONE_PAIR_CONFIG[mol.baseFormula];
  if (lpCfg && mol.atoms.length >= 3) {
    const centerAtom = mol.atoms[0];
    const centerPos = new THREE.Vector3(centerAtom.lx, centerAtom.ly, centerAtom.lz);
    const avgBond = new THREE.Vector3();
    for (let i = 1; i < mol.atoms.length; i++) {
      avgBond.add(new THREE.Vector3(mol.atoms[i].lx - centerAtom.lx, mol.atoms[i].ly - centerAtom.ly, mol.atoms[i].lz - centerAtom.lz).normalize());
    }
    const antiDir = avgBond.lengthSq() > 0.001 ? avgBond.normalize().negate() : new THREE.Vector3(0, 1, 0);
    // Out-of-plane vector for splitting 2 tetrahedral lone pairs (e.g. H2O, H2S, SF2)
    const v1 = new THREE.Vector3(mol.atoms[1].lx - centerAtom.lx, mol.atoms[1].ly - centerAtom.ly, mol.atoms[1].lz - centerAtom.lz).normalize();
    let outPlane = new THREE.Vector3().crossVectors(antiDir, v1);
    if (outPlane.lengthSq() < 0.01) outPlane.set(0, 0, 1);
    outPlane.normalize();
    const inPlanePerp = new THREE.Vector3().crossVectors(antiDir, outPlane).normalize();

    const centerR = ELEMENTS[centerAtom.el]?.r ?? 0.58;
    const dirs: THREE.Vector3[] = [];
    if (lpCfg.mode === 'single1') {
      dirs.push(antiDir);
    } else if (lpCfg.mode === 'axial2') {
      // Square planar AX4E2 (XeF4): pick a non-collinear second ligand vector for a stable normal
      let v2 = new THREE.Vector3(mol.atoms[2].lx - centerAtom.lx, mol.atoms[2].ly - centerAtom.ly, mol.atoms[2].lz - centerAtom.lz).normalize();
      let normal = new THREE.Vector3().crossVectors(v1, v2);
      if (normal.lengthSq() < 0.05) {
        for (let i = 3; i < mol.atoms.length; i++) {
          const cand = new THREE.Vector3(mol.atoms[i].lx - centerAtom.lx, mol.atoms[i].ly - centerAtom.ly, mol.atoms[i].lz - centerAtom.lz).normalize();
          const c = new THREE.Vector3().crossVectors(v1, cand);
          if (c.lengthSq() >= 0.05) {
            v2 = cand;
            normal = c;
            break;
          }
        }
      }
      if (normal.lengthSq() < 0.01) normal.set(0, 1, 0);
      normal.normalize();
      dirs.push(normal.clone(), normal.clone().negate());
    } else if (lpCfg.mode === 'equatorial3') {
      // Linear AX2E3 (XeF2): 3 equatorial lone pairs 120 deg apart perpendicular to bond axis v1
      const ref = Math.abs(v1.y) < 0.85 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      const eq1 = new THREE.Vector3().crossVectors(v1, ref).normalize();
      const eq2 = new THREE.Vector3().crossVectors(v1, eq1).normalize();
      for (let k = 0; k < 3; k++) {
        const ang = (k * 2 * Math.PI) / 3;
        dirs.push(
          eq1.clone().multiplyScalar(Math.cos(ang)).addScaledVector(eq2, Math.sin(ang)).normalize()
        );
      }
    } else {
      // bent2: split 2 lone pairs ±52 deg out of the molecular plane (tetrahedral sp3 geometry)
      const tilt = (52 * Math.PI) / 180;
      dirs.push(antiDir.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(outPlane, Math.sin(tilt)).normalize());
      dirs.push(antiDir.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(outPlane, -Math.sin(tilt)).normalize());
    }

    dirs.forEach((lobeDir, idx) => {
      let pA = new THREE.Vector3().crossVectors(lobeDir, inPlanePerp);
      if (pA.lengthSq() < 0.01) pA = new THREE.Vector3().crossVectors(lobeDir, v1);
      if (pA.lengthSq() < 0.01) pA.set(1, 0, 0);
      pA.normalize();
      const pB = new THREE.Vector3().crossVectors(lobeDir, pA).normalize();

      const lpCurve = buildLonePairCurve(centerPos, lobeDir, pA, pB, centerR);
      const lpGeo = new THREE.TubeGeometry(lpCurve, 28, 0.030, 5, true);
      const lpMat = createArcMaterial('lonepair', isLight, 0, lpCfg.electronsPerLobe, false, false);
      disposables.geometries.push(lpGeo);
      disposables.materials.push(lpMat);

      const lpMesh = new THREE.Mesh(lpGeo, lpMat);
      group.add(lpMesh);

      const lpOrbs = createElectronOrbs(group, 'lonepair', isLight, lpCfg.electronsPerLobe, false, disposables);
      arcs.push({
        kind: 'lonepair',
        curve: lpCurve,
        tubeMesh: lpMesh,
        material: lpMat,
        orbs: lpOrbs,
        phase: idx / Math.max(1, dirs.length),
        speed: 0.78,
        enBias: 0,
        oneWay: false,
        impactFired: true
      });
    });
  }

  return { group, arcs, disposables };
}

export function disposeElectronSystem(sys: MoleculeElectronSystem): void {
  for (const g of sys.disposables.geometries) g.dispose();
  for (const m of sys.disposables.materials) m.dispose();
}

export function updateElectronSystem(
  sys: MoleculeElectronSystem,
  mol: MoleculeInstance,
  molGroup: THREE.Group,
  dt: number,
  showSteadyFlow: boolean,
  onIonicImpact?: (worldPos: THREE.Vector3) => void,
  espDim = false
): void {
  const isForming = mol.transitionTimer > 0.01;
  const visible = showSteadyFlow || isForming;
  sys.group.visible = visible;
  if (!visible) return;

  // Formation progress 0 -> 1 over 1.4s
  const formProg = isForming ? Math.max(0, Math.min(1, 1 - mol.transitionTimer / 1.4)) : 1;
  // Smooth fade-out if user disabled steady flow and only watching formation transition
  const fade = (showSteadyFlow ? 1.0 : Math.min(1.0, mol.transitionTimer * 2.5)) * (espDim ? 0.42 : 1.0);
  const boost = isForming ? 1.0 + Math.sin(formProg * Math.PI) * 1.35 : 1.0;

  for (const arc of sys.arcs) {
    if (arc.oneWay && isForming) {
      // Dramatic ease-in-out one-way ionic electron jump during bond formation
      const eased = formProg < 0.5
        ? 2 * formProg * formProg
        : 1 - Math.pow(-2 * formProg + 2, 2) / 2;
      arc.phase = eased;
      if (!arc.impactFired && eased >= 0.88 && arc.acceptorLocalPos) {
        arc.impactFired = true;
        if (onIonicImpact) {
          const wp = arc.acceptorLocalPos.clone().applyMatrix4(molGroup.matrixWorld);
          onIonicImpact(wp);
        }
      }
    } else {
      // Velocity modulation by electronegativity polarity: lingers near higher-EN atom!
      const polaritySlowdown = arc.enBias !== 0
        ? Math.max(0.38, 1.0 - 0.52 * arc.enBias * Math.cos(arc.phase * Math.PI * 2))
        : 1.0;
      const speedMult = isForming ? 1.75 : 1.0;
      arc.phase = (arc.phase + dt * arc.speed * speedMult * polaritySlowdown) % 1;
      if (arc.phase < 0) arc.phase += 1;
    }

    arc.material.uniforms.uPhase.value = arc.phase;
    arc.material.uniforms.uPulseIntensity.value = boost;
    arc.material.uniforms.uFade.value = fade;

    // Position glowing core electron orbs along the 3D curve
    for (const orb of arc.orbs) {
      const t = arc.oneWay
        ? Math.max(0.01, Math.min(0.99, arc.phase))
        : (arc.phase + orb.phaseOffset) % 1;
      const pos = arc.curve.getPointAt(t);
      orb.mesh.position.copy(pos);
      orb.halo.position.copy(pos);

      // Slight size/brightness swell when electron visits the high-EN (delta-) side or during formation
      const enSwell = arc.enBias !== 0 ? 1.0 + 0.22 * arc.enBias * Math.cos(t * Math.PI * 2) : 1.0;
      const formSwell = isForming ? 1.25 : 1.0;
      const endFade = arc.oneWay ? Math.sin(t * Math.PI) : 1.0;
      const orbScale = Math.max(0.01, enSwell * formSwell * (0.45 + 0.55 * endFade) * fade);
      orb.mesh.scale.setScalar(orbScale);
      orb.halo.scale.setScalar(orbScale * (isForming ? 1.35 : 1.05));
    }
  }
}
