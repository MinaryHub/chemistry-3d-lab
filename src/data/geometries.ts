import { AtomLocal, BondLocal } from '../types/chemistry';
import { ELEMENTS } from './elements';

export interface GeomResult {
  atoms: AtomLocal[];
  bonds: BondLocal[];
  bondAngleDeg?: number;
  bondLengthPm?: number;
  polar?: boolean;
}

function autoPartial(elA: string, elB: string): [number, number] {
  const enA = ELEMENTS[elA]?.eneg ?? 2.0;
  const enB = ELEMENTS[elB]?.eneg ?? 2.0;
  const diff = Math.max(-1, Math.min(1, (enB - enA) / 2.2));
  return [diff, -diff];
}

export function makeDiatomic(
  elA: string,
  elB: string,
  order: 1 | 2 | 3 = 1,
  style: 'covalent' | 'ionic' | 'metallic' = 'covalent',
  chargeA = '',
  chargeB = '',
  dist = 1.25,
  lengthPm = 128
): GeomResult {
  const [pA, pB] = autoPartial(elA, elB);
  const polar = elA !== elB && Math.abs(pA) > 0.15;
  return {
    atoms: [
      { el: elA, lx: -dist * 0.5, ly: 0, lz: 0, charge: chargeA, partialCharge: pA },
      { el: elB, lx:  dist * 0.5, ly: 0, lz: 0, charge: chargeB, partialCharge: pB }
    ],
    bonds: [{ a: 0, b: 1, order, style, lengthPm }],
    bondLengthPm: lengthPm,
    polar
  };
}

export function makeLinear3(
  center: string,
  side: string,
  order: 1 | 2 = 2,
  dist = 1.32,
  style: 'covalent' | 'ionic' = 'covalent',
  cC = '',
  cS = '',
  lengthPm = 116
): GeomResult {
  const [pC, pS] = autoPartial(center, side);
  return {
    atoms: [
      { el: center, lx: 0, ly: 0, lz: 0, charge: cC, partialCharge: pC },
      { el: side, lx: -dist, ly: 0, lz: 0, charge: cS, partialCharge: pS },
      { el: side, lx:  dist, ly: 0, lz: 0, charge: cS, partialCharge: pS }
    ],
    bonds: [
      { a: 0, b: 1, order, style, lengthPm },
      { a: 0, b: 2, order, style, lengthPm }
    ],
    bondAngleDeg: 180,
    bondLengthPm: lengthPm,
    polar: false
  };
}

export function makeBent3(
  center: string,
  side: string,
  angleDeg = 104.5,
  order: 1 | 2 = 1,
  dist = 1.18,
  style: 'covalent' | 'ionic' = 'covalent',
  cC = '',
  cS = '',
  lengthPm = 96
): GeomResult {
  const half = (angleDeg * Math.PI / 180) / 2;
  const sx = Math.sin(half) * dist;
  const sy = Math.cos(half) * dist;
  const [pC, pS] = autoPartial(center, side);
  return {
    atoms: [
      { el: center, lx: 0, ly: sy * 0.45, lz: 0, charge: cC, partialCharge: pC },
      { el: side, lx: -sx, ly: -sy * 0.55, lz: 0, charge: cS, partialCharge: pS },
      { el: side, lx:  sx, ly: -sy * 0.55, lz: 0, charge: cS, partialCharge: pS }
    ],
    bonds: [
      { a: 0, b: 1, order, style, lengthPm },
      { a: 0, b: 2, order, style, lengthPm }
    ],
    bondAngleDeg: angleDeg,
    bondLengthPm: lengthPm,
    polar: true
  };
}

export function makeTrigonalPlanar4(
  center: string,
  side: string,
  dist = 1.32,
  order: 1 | 2 = 1,
  style: 'covalent' | 'ionic' = 'covalent',
  cC = '',
  cS = '',
  lengthPm = 142
): GeomResult {
  const [pC, pS] = autoPartial(center, side);
  const atoms: AtomLocal[] = [{ el: center, lx: 0, ly: 0, lz: 0, charge: cC, partialCharge: pC }];
  const bonds: BondLocal[] = [];
  for (let i = 0; i < 3; i++) {
    const ang = (i * 2 * Math.PI) / 3;
    atoms.push({ el: side, lx: Math.cos(ang) * dist, ly: Math.sin(ang) * dist, lz: 0, charge: cS, partialCharge: pS });
    bonds.push({ a: 0, b: i + 1, order, style, lengthPm });
  }
  return { atoms, bonds, bondAngleDeg: 120, bondLengthPm: lengthPm, polar: false };
}

export function makePyramidal4(
  center: string,
  side: string,
  dist = 1.18,
  lift = 0.44,
  angleDeg = 107,
  lengthPm = 101
): GeomResult {
  const r = Math.sqrt(Math.max(0.2, dist * dist - lift * lift));
  const [pC, pS] = autoPartial(center, side);
  const atoms: AtomLocal[] = [{ el: center, lx: 0, ly: lift * 0.65, lz: 0, charge: '', partialCharge: pC }];
  const bonds: BondLocal[] = [];
  for (let i = 0; i < 3; i++) {
    const ang = (i * 2 * Math.PI) / 3;
    atoms.push({ el: side, lx: Math.cos(ang) * r, ly: -lift * 0.45, lz: Math.sin(ang) * r, charge: '', partialCharge: pS });
    bonds.push({ a: 0, b: i + 1, order: 1, style: 'covalent', lengthPm });
  }
  return { atoms, bonds, bondAngleDeg: angleDeg, bondLengthPm: lengthPm, polar: true };
}

export function makeSquarePlanar5(center: string, side: string, dist = 1.38, lengthPm = 195): GeomResult {
  const [pC, pS] = autoPartial(center, side);
  return {
    atoms: [
      { el: center, lx: 0, ly: 0, lz: 0, charge: '', partialCharge: pC },
      { el: side, lx:  dist, ly: 0, lz: 0, charge: '', partialCharge: pS },
      { el: side, lx: -dist, ly: 0, lz: 0, charge: '', partialCharge: pS },
      { el: side, lx: 0, ly: 0, lz:  dist, charge: '', partialCharge: pS },
      { el: side, lx: 0, ly: 0, lz: -dist, charge: '', partialCharge: pS }
    ],
    bonds: [
      { a: 0, b: 1, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 2, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 3, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 4, order: 1, style: 'covalent', lengthPm }
    ],
    bondAngleDeg: 90,
    bondLengthPm: lengthPm,
    polar: false
  };
}

export function makeTetrahedral5(center: string, side: string, dist = 1.28, lengthPm = 109): GeomResult {
  const k = dist / Math.sqrt(3);
  const [pC, pS] = autoPartial(center, side);
  return {
    atoms: [
      { el: center, lx: 0, ly: 0, lz: 0, charge: '', partialCharge: pC },
      { el: side, lx:  k, ly:  k, lz:  k, charge: '', partialCharge: pS },
      { el: side, lx:  k, ly: -k, lz: -k, charge: '', partialCharge: pS },
      { el: side, lx: -k, ly:  k, lz: -k, charge: '', partialCharge: pS },
      { el: side, lx: -k, ly: -k, lz:  k, charge: '', partialCharge: pS }
    ],
    bonds: [
      { a: 0, b: 1, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 2, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 3, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 4, order: 1, style: 'covalent', lengthPm }
    ],
    bondAngleDeg: 109.5,
    bondLengthPm: lengthPm,
    polar: false
  };
}

export function makeOctahedral7(center: string, side: string, dist = 1.38, lengthPm = 156): GeomResult {
  const [pC, pS] = autoPartial(center, side);
  return {
    atoms: [
      { el: center, lx: 0, ly: 0, lz: 0, charge: '', partialCharge: pC },
      { el: side, lx:  dist, ly: 0, lz: 0, charge: '', partialCharge: pS },
      { el: side, lx: -dist, ly: 0, lz: 0, charge: '', partialCharge: pS },
      { el: side, lx: 0, ly:  dist, lz: 0, charge: '', partialCharge: pS },
      { el: side, lx: 0, ly: -dist, lz: 0, charge: '', partialCharge: pS },
      { el: side, lx: 0, ly: 0, lz:  dist, charge: '', partialCharge: pS },
      { el: side, lx: 0, ly: 0, lz: -dist, charge: '', partialCharge: pS }
    ],
    bonds: [
      { a: 0, b: 1, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 2, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 3, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 4, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 5, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 6, order: 1, style: 'covalent', lengthPm }
    ],
    bondAngleDeg: 90,
    bondLengthPm: lengthPm,
    polar: false
  };
}

export function makeIonicLattice(
  cation: string,
  anion: string,
  cCharge = '+',
  aCharge = '−',
  pairs = 2,
  lengthPm = 282
): GeomResult {
  const d = 1.35;
  if (pairs >= 4) {
    const atoms: AtomLocal[] = [];
    const bonds: BondLocal[] = [];
    const idx = (x: number, y: number, z: number) => x * 4 + y * 2 + z;
    for (let x = 0; x < 2; x++) {
      for (let y = 0; y < 2; y++) {
        for (let z = 0; z < 2; z++) {
          const isCat = (x + y + z) % 2 === 0;
          atoms.push({
            el: isCat ? cation : anion,
            lx: (x - 0.5) * d,
            ly: (y - 0.5) * d,
            lz: (z - 0.5) * d,
            charge: isCat ? cCharge : aCharge,
            partialCharge: isCat ? 0.95 : -0.95
          });
        }
      }
    }
    for (let x = 0; x < 2; x++) {
      for (let y = 0; y < 2; y++) {
        for (let z = 0; z < 2; z++) {
          const i = idx(x, y, z);
          if (x === 0) bonds.push({ a: i, b: idx(1, y, z), order: 1, style: 'ionic', lengthPm });
          if (y === 0) bonds.push({ a: i, b: idx(x, 1, z), order: 1, style: 'ionic', lengthPm });
          if (z === 0) bonds.push({ a: i, b: idx(x, y, 1), order: 1, style: 'ionic', lengthPm });
        }
      }
    }
    return { atoms, bonds, bondAngleDeg: 90, bondLengthPm: lengthPm, polar: false };
  }
  if (pairs >= 2) {
    return {
      atoms: [
        { el: cation, lx: -d * 0.5, ly: -d * 0.5, lz: 0, charge: cCharge, partialCharge: 0.95 },
        { el: anion,  lx:  d * 0.5, ly: -d * 0.5, lz: 0, charge: aCharge, partialCharge: -0.95 },
        { el: anion,  lx: -d * 0.5, ly:  d * 0.5, lz: 0, charge: aCharge, partialCharge: -0.95 },
        { el: cation, lx:  d * 0.5, ly:  d * 0.5, lz: 0, charge: cCharge, partialCharge: 0.95 }
      ],
      bonds: [
        { a: 0, b: 1, order: 1, style: 'ionic', lengthPm },
        { a: 0, b: 2, order: 1, style: 'ionic', lengthPm },
        { a: 1, b: 3, order: 1, style: 'ionic', lengthPm },
        { a: 2, b: 3, order: 1, style: 'ionic', lengthPm }
      ],
      bondAngleDeg: 90,
      bondLengthPm: lengthPm,
      polar: false
    };
  }
  return makeDiatomic(cation, anion, 1, 'ionic', cCharge, aCharge, 1.35, lengthPm);
}

export function makeSesquioxide(metal: string, ox = 'O', mCharge = '³⁺', oCharge = '²⁻', lengthPm = 194): GeomResult {
  return {
    atoms: [
      { el: metal, lx: -1.1, ly: 0, lz: 0, charge: mCharge, partialCharge: 0.85 },
      { el: metal, lx:  1.1, ly: 0, lz: 0, charge: mCharge, partialCharge: 0.85 },
      { el: ox, lx: 0, ly: -0.75, lz:  0.55, charge: oCharge, partialCharge: -0.85 },
      { el: ox, lx: 0, ly:  0.75, lz:  0.55, charge: oCharge, partialCharge: -0.85 },
      { el: ox, lx: 0, ly:  0,    lz: -0.9,  charge: oCharge, partialCharge: -0.85 }
    ],
    bonds: [
      { a: 0, b: 2, order: 1, style: 'ionic', lengthPm }, { a: 1, b: 2, order: 1, style: 'ionic', lengthPm },
      { a: 0, b: 3, order: 1, style: 'ionic', lengthPm }, { a: 1, b: 3, order: 1, style: 'ionic', lengthPm },
      { a: 0, b: 4, order: 1, style: 'ionic', lengthPm }, { a: 1, b: 4, order: 1, style: 'ionic', lengthPm }
    ],
    bondAngleDeg: 96,
    bondLengthPm: lengthPm,
    polar: false
  };
}

export function makeSeesaw5(center: string, side: string, dist = 1.34, lengthPm = 160): GeomResult {
  // VSEPR AX4E (C2v): axial ~173 deg (bent slightly away from lone pair on +y), equatorial ~101.6 deg
  const axAngle = (86.5 * Math.PI) / 180;
  const eqHalf = (50.8 * Math.PI) / 180;
  const [pC, pS] = autoPartial(center, side);
  return {
    atoms: [
      { el: center, lx: 0, ly: 0.15, lz: 0, charge: '', partialCharge: pC },
      { el: side, lx:  Math.sin(axAngle) * dist, ly: 0.15 - Math.cos(axAngle) * dist, lz: 0, charge: '', partialCharge: pS },
      { el: side, lx: -Math.sin(axAngle) * dist, ly: 0.15 - Math.cos(axAngle) * dist, lz: 0, charge: '', partialCharge: pS },
      { el: side, lx: 0, ly: 0.15 - Math.cos(eqHalf) * dist, lz:  Math.sin(eqHalf) * dist, charge: '', partialCharge: pS },
      { el: side, lx: 0, ly: 0.15 - Math.cos(eqHalf) * dist, lz: -Math.sin(eqHalf) * dist, charge: '', partialCharge: pS }
    ],
    bonds: [
      { a: 0, b: 1, order: 1, style: 'covalent', lengthPm: lengthPm + 5 },
      { a: 0, b: 2, order: 1, style: 'covalent', lengthPm: lengthPm + 5 },
      { a: 0, b: 3, order: 1, style: 'covalent', lengthPm: lengthPm - 5 },
      { a: 0, b: 4, order: 1, style: 'covalent', lengthPm: lengthPm - 5 }
    ],
    bondAngleDeg: 101.6,
    bondLengthPm: lengthPm,
    polar: true
  };
}

export function makeSuperoxide(metal: string, lengthPm = 128): GeomResult {
  // M+ coordinated side-on to superoxide O2- (O-O bond order ~1.5, 128 pm)
  return {
    atoms: [
      { el: metal, lx: -1.3, ly: 0, lz: 0, charge: '+', partialCharge: 0.95 },
      { el: 'O', lx: 0.45, ly:  0.62, lz: 0, charge: '', partialCharge: -0.48 },
      { el: 'O', lx: 0.45, ly: -0.62, lz: 0, charge: '−', partialCharge: -0.48 }
    ],
    bonds: [
      { a: 1, b: 2, order: 2, style: 'covalent', lengthPm },
      { a: 0, b: 1, order: 1, style: 'ionic', lengthPm: 271 },
      { a: 0, b: 2, order: 1, style: 'ionic', lengthPm: 271 }
    ],
    bondAngleDeg: 27,
    bondLengthPm: lengthPm,
    polar: true
  };
}

export function makePeroxide(metal: string, lengthPm = 149): GeomResult {
  // 2 M+ with peroxide O2(2-) anion (O-O single bond, 149 pm)
  return {
    atoms: [
      { el: 'O', lx: -0.66, ly: 0, lz: 0, charge: '−', partialCharge: -0.85 },
      { el: 'O', lx:  0.66, ly: 0, lz: 0, charge: '−', partialCharge: -0.85 },
      { el: metal, lx: -1.9, ly:  0.35, lz: 0, charge: '+', partialCharge: 0.85 },
      { el: metal, lx:  1.9, ly: -0.35, lz: 0, charge: '+', partialCharge: 0.85 }
    ],
    bonds: [
      { a: 0, b: 1, order: 1, style: 'covalent', lengthPm },
      { a: 0, b: 2, order: 1, style: 'ionic', lengthPm: 230 },
      { a: 1, b: 3, order: 1, style: 'ionic', lengthPm: 230 }
    ],
    bondAngleDeg: 180,
    bondLengthPm: lengthPm,
    polar: false
  };
}

export function makeP4O6(): GeomResult {
  // Adamantane cage: 4 P + 6 bridging O (P-O 164 pm)
  const k = 0.95;
  return {
    atoms: [
      { el: 'P', lx:  k, ly:  k, lz:  k, charge: '', partialCharge: 0.45 },
      { el: 'P', lx:  k, ly: -k, lz: -k, charge: '', partialCharge: 0.45 },
      { el: 'P', lx: -k, ly:  k, lz: -k, charge: '', partialCharge: 0.45 },
      { el: 'P', lx: -k, ly: -k, lz:  k, charge: '', partialCharge: 0.45 },
      { el: 'O', lx:  k * 1.15, ly: 0, lz: 0, charge: '', partialCharge: -0.3 },
      { el: 'O', lx: -k * 1.15, ly: 0, lz: 0, charge: '', partialCharge: -0.3 },
      { el: 'O', lx: 0, ly:  k * 1.15, lz: 0, charge: '', partialCharge: -0.3 },
      { el: 'O', lx: 0, ly: -k * 1.15, lz: 0, charge: '', partialCharge: -0.3 },
      { el: 'O', lx: 0, ly: 0, lz:  k * 1.15, charge: '', partialCharge: -0.3 },
      { el: 'O', lx: 0, ly: 0, lz: -k * 1.15, charge: '', partialCharge: -0.3 }
    ],
    bonds: [
      { a: 0, b: 4, order: 1, style: 'covalent', lengthPm: 164 }, { a: 1, b: 4, order: 1, style: 'covalent', lengthPm: 164 },
      { a: 2, b: 5, order: 1, style: 'covalent', lengthPm: 164 }, { a: 3, b: 5, order: 1, style: 'covalent', lengthPm: 164 },
      { a: 0, b: 6, order: 1, style: 'covalent', lengthPm: 164 }, { a: 2, b: 6, order: 1, style: 'covalent', lengthPm: 164 },
      { a: 1, b: 7, order: 1, style: 'covalent', lengthPm: 164 }, { a: 3, b: 7, order: 1, style: 'covalent', lengthPm: 164 },
      { a: 0, b: 8, order: 1, style: 'covalent', lengthPm: 164 }, { a: 3, b: 8, order: 1, style: 'covalent', lengthPm: 164 },
      { a: 1, b: 9, order: 1, style: 'covalent', lengthPm: 164 }, { a: 2, b: 9, order: 1, style: 'covalent', lengthPm: 164 }
    ],
    bondAngleDeg: 109.5,
    bondLengthPm: 164,
    polar: false
  };
}

export function makeP4O10(): GeomResult {
  // Adamantane cage: 4 P + 6 bridging O (160 pm) + 4 terminal P=O oxygens (143 pm) = 14 atoms
  const k = 0.92;
  const t = k * 1.72;
  return {
    atoms: [
      { el: 'P', lx:  k, ly:  k, lz:  k, charge: '', partialCharge: 0.65 },
      { el: 'P', lx:  k, ly: -k, lz: -k, charge: '', partialCharge: 0.65 },
      { el: 'P', lx: -k, ly:  k, lz: -k, charge: '', partialCharge: 0.65 },
      { el: 'P', lx: -k, ly: -k, lz:  k, charge: '', partialCharge: 0.65 },
      { el: 'O', lx:  k * 1.15, ly: 0, lz: 0, charge: '', partialCharge: -0.4 },
      { el: 'O', lx: -k * 1.15, ly: 0, lz: 0, charge: '', partialCharge: -0.4 },
      { el: 'O', lx: 0, ly:  k * 1.15, lz: 0, charge: '', partialCharge: -0.4 },
      { el: 'O', lx: 0, ly: -k * 1.15, lz: 0, charge: '', partialCharge: -0.4 },
      { el: 'O', lx: 0, ly: 0, lz:  k * 1.15, charge: '', partialCharge: -0.4 },
      { el: 'O', lx: 0, ly: 0, lz: -k * 1.15, charge: '', partialCharge: -0.4 },
      { el: 'O', lx:  t, ly:  t, lz:  t, charge: '', partialCharge: -0.55 },
      { el: 'O', lx:  t, ly: -t, lz: -t, charge: '', partialCharge: -0.55 },
      { el: 'O', lx: -t, ly:  t, lz: -t, charge: '', partialCharge: -0.55 },
      { el: 'O', lx: -t, ly: -t, lz:  t, charge: '', partialCharge: -0.55 }
    ],
    bonds: [
      { a: 0, b: 4, order: 1, style: 'covalent', lengthPm: 160 }, { a: 1, b: 4, order: 1, style: 'covalent', lengthPm: 160 },
      { a: 2, b: 5, order: 1, style: 'covalent', lengthPm: 160 }, { a: 3, b: 5, order: 1, style: 'covalent', lengthPm: 160 },
      { a: 0, b: 6, order: 1, style: 'covalent', lengthPm: 160 }, { a: 2, b: 6, order: 1, style: 'covalent', lengthPm: 160 },
      { a: 1, b: 7, order: 1, style: 'covalent', lengthPm: 160 }, { a: 3, b: 7, order: 1, style: 'covalent', lengthPm: 160 },
      { a: 0, b: 8, order: 1, style: 'covalent', lengthPm: 160 }, { a: 3, b: 8, order: 1, style: 'covalent', lengthPm: 160 },
      { a: 1, b: 9, order: 1, style: 'covalent', lengthPm: 160 }, { a: 2, b: 9, order: 1, style: 'covalent', lengthPm: 160 },
      { a: 0, b: 10, order: 2, style: 'covalent', lengthPm: 143 },
      { a: 1, b: 11, order: 2, style: 'covalent', lengthPm: 143 },
      { a: 2, b: 12, order: 2, style: 'covalent', lengthPm: 143 },
      { a: 3, b: 13, order: 2, style: 'covalent', lengthPm: 143 }
    ],
    bondAngleDeg: 109.5,
    bondLengthPm: 160,
    polar: false
  };
}

export function makeAlkaliHydroxide(metal: string): GeomResult {
  return {
    atoms: [
      { el: metal, lx: -1.4, ly: 0, lz: 0, charge: '+', partialCharge: 0.95 },
      { el: 'O',   lx:  0.15, ly: 0, lz: 0, charge: '−', partialCharge: -0.8 },
      { el: 'H',   lx:  1.15, ly: 0, lz: 0, charge: '', partialCharge: 0.35 }
    ],
    bonds: [
      { a: 0, b: 1, order: 1, style: 'ionic', lengthPm: 193 },
      { a: 1, b: 2, order: 1, style: 'covalent', lengthPm: 96 }
    ],
    bondAngleDeg: 180,
    bondLengthPm: 145,
    polar: true
  };
}

export function makeDihydroxide(metal: string): GeomResult {
  return {
    atoms: [
      { el: metal, lx: 0, ly: 0, lz: 0, charge: '²⁺', partialCharge: 0.95 },
      { el: 'O', lx: -1.3, ly: 0, lz: 0, charge: '−', partialCharge: -0.75 },
      { el: 'H', lx: -2.2, ly: 0.3, lz: 0, charge: '', partialCharge: 0.35 },
      { el: 'O', lx:  1.3, ly: 0, lz: 0, charge: '−', partialCharge: -0.75 },
      { el: 'H', lx:  2.2, ly: 0.3, lz: 0, charge: '', partialCharge: 0.35 }
    ],
    bonds: [
      { a: 0, b: 1, order: 1, style: 'ionic', lengthPm: 210 },
      { a: 1, b: 2, order: 1, style: 'covalent', lengthPm: 96 },
      { a: 0, b: 3, order: 1, style: 'ionic', lengthPm: 210 },
      { a: 3, b: 4, order: 1, style: 'covalent', lengthPm: 96 }
    ],
    bondAngleDeg: 180,
    bondLengthPm: 153,
    polar: false
  };
}

export function makeCarbonicAcid(): GeomResult {
  return {
    atoms: [
      { el: 'C', lx: 0, ly: 0, lz: 0, charge: '', partialCharge: 0.6 },
      { el: 'O', lx: 0, ly: 1.2, lz: 0, charge: '', partialCharge: -0.6 },
      { el: 'O', lx: -1.1, ly: -0.65, lz: 0, charge: '', partialCharge: -0.5 },
      { el: 'O', lx:  1.1, ly: -0.65, lz: 0, charge: '', partialCharge: -0.5 },
      { el: 'H', lx: -1.9, ly: -0.15, lz: 0, charge: '', partialCharge: 0.45 },
      { el: 'H', lx:  1.9, ly: -0.15, lz: 0, charge: '', partialCharge: 0.45 }
    ],
    bonds: [
      { a: 0, b: 1, order: 2, style: 'covalent', lengthPm: 121 },
      { a: 0, b: 2, order: 1, style: 'covalent', lengthPm: 134 },
      { a: 0, b: 3, order: 1, style: 'covalent', lengthPm: 134 },
      { a: 2, b: 4, order: 1, style: 'covalent', lengthPm: 97 },
      { a: 3, b: 5, order: 1, style: 'covalent', lengthPm: 97 }
    ],
    bondAngleDeg: 120,
    bondLengthPm: 122,
    polar: true
  };
}

export function makeAcetylene(): GeomResult {
  return {
    atoms: [
      { el: 'C', lx: -0.62, ly: 0, lz: 0, charge: '', partialCharge: -0.15 },
      { el: 'C', lx:  0.62, ly: 0, lz: 0, charge: '', partialCharge: -0.15 },
      { el: 'H', lx: -1.62, ly: 0, lz: 0, charge: '', partialCharge: 0.15 },
      { el: 'H', lx:  1.62, ly: 0, lz: 0, charge: '', partialCharge: 0.15 }
    ],
    bonds: [
      { a: 0, b: 1, order: 3, style: 'covalent', lengthPm: 120 },
      { a: 0, b: 2, order: 1, style: 'covalent', lengthPm: 106 },
      { a: 1, b: 3, order: 1, style: 'covalent', lengthPm: 106 }
    ],
    bondAngleDeg: 180,
    bondLengthPm: 113,
    polar: false
  };
}
