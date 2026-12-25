import { ELEMENTS } from '../data/elements';
import { makeDiatomic, makeIonicLattice } from '../data/geometries';
import { ALLOY_NAMES, REACTIONS } from '../data/reactions';
import {
  IndicatorType,
  Lang,
  MoleculeInstance,
  MoleculeSpec,
  ReactionDef,
  ReactionRecord,
  ReactionVFX
} from '../types/chemistry';

export interface ReactionOutcome {
  record: ReactionRecord;
  vfx: ReactionVFX;
  center: { x: number; y: number; z: number };
  created: MoleculeInstance[];
  consumed: MoleculeInstance[];
}

function normalizeSubscripts(s: string): string {
  return s.replace(/[₀-₉]/g, d => String(d.charCodeAt(0) - 0x2080));
}

function cloneMoleculeSnapshot(m: MoleculeInstance): MoleculeInstance {
  return {
    ...m,
    atoms: m.atoms.map(a => ({ ...a })),
    bonds: m.bonds.map(b => ({ ...b }))
  };
}

export interface PendingHint {
  titleKo: string;
  titleEn: string;
  descKo: string;
  descEn: string;
  actionType?: 'spark' | 'heat' | 'catalyst' | 'aqueous';
  actionTemp?: number;
}

export class ChemistryEngine {
  public molecules: MoleculeInstance[] = [];
  public temp = 25;
  public catalyst = false;
  public aqueous = false;
  public indicator: IndicatorType = 'btb';
  public nextId = 1;
  public lastReaction: ReactionRecord | null = null;
  public cascadeCooldownUntil = 0;

  public reset(): void {
    this.molecules = [];
    this.lastReaction = null;
    this.cascadeCooldownUntil = 0;
  }

  public createMolecule(spec: MoleculeSpec, x?: number, y?: number, z?: number): MoleculeInstance {
    let mass = 0;
    for (const a of spec.atoms) {
      mass += ELEMENTS[a.el]?.mass ?? 12;
    }
    const speed = 1.6 / Math.sqrt(Math.max(2, mass));
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.5) * Math.PI;
    return {
      id: this.nextId++,
      formula: spec.formula,
      baseFormula: spec.baseFormula ?? spec.formula,
      nameKo: spec.nameKo,
      nameEn: spec.nameEn ?? spec.nameKo,
      isRawElement: !!spec.isRawElement,
      rawEl: spec.rawEl ?? null,
      isCrystal: !!spec.isCrystal,
      isPrecipitate: !!spec.isPrecipitate,
      precipitateColor: spec.precipitateColor,
      crystalPairs: spec.crystalPairs ?? 0,
      crystalCat: spec.crystalCat ?? null,
      crystalAn: spec.crystalAn ?? null,
      bondAngleDeg: spec.bondAngleDeg,
      bondLengthPm: spec.bondLengthPm,
      polar: spec.polar,
      pHContribution: spec.pHContribution ?? 0,
      atoms: spec.atoms.map(a => ({ ...a })),
      bonds: spec.bonds.map(b => ({ ...b })),
      mass,
      x: x ?? (Math.random() - 0.5) * 8.5,
      y: y ?? (Math.random() - 0.5) * 5.2,
      z: z ?? (Math.random() - 0.5) * 8.5,
      vx: Math.cos(theta) * Math.cos(phi) * speed,
      vy: Math.sin(phi) * speed,
      vz: Math.sin(theta) * Math.cos(phi) * speed,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      wx: (Math.random() - 0.5) * 0.9,
      wy: (Math.random() - 0.5) * 0.9,
      wz: (Math.random() - 0.5) * 0.6,
      scale: 0.1,
      glow: 0,
      glowColor: '#ffffff',
      transitionTimer: 0
    };
  }

  public addElement(symbol: string): MoleculeInstance | null {
    if (this.molecules.length >= 28) return null;
    const el = ELEMENTS[symbol];
    if (!el) return null;

    let spec: MoleculeSpec;
    if (el.diatomic) {
      const order: 1 | 2 | 3 = symbol === 'N' ? 3 : symbol === 'O' ? 2 : 1;
      const dist = symbol === 'H' ? 0.95 : 1.24;
      const DIATOMIC_LEN_PM: Record<string, number> = {
        H: 74, N: 110, O: 121, F: 141, Cl: 199, Br: 228, I: 267
      };
      const lenPm = DIATOMIC_LEN_PM[symbol] ?? 199;
      spec = {
        formula: `${symbol}₂`,
        baseFormula: `${symbol}2`,
        nameKo: `${el.ko} 분자`,
        nameEn: `${el.en} Molecule`,
        isRawElement: true,
        rawEl: symbol,
        pHContribution: 0,
        ...makeDiatomic(symbol, symbol, order, 'covalent', '', '', dist, lenPm)
      };
    } else {
      spec = {
        formula: symbol,
        baseFormula: symbol,
        nameKo: el.ko,
        nameEn: el.en,
        isRawElement: true,
        rawEl: symbol,
        pHContribution: 0,
        atoms: [{ el: symbol, lx: 0, ly: 0, lz: 0, charge: '', partialCharge: 0 }],
        bonds: []
      };
    }

    const mol = this.createMolecule(spec);
    this.molecules.push(mol);
    return mol;
  }

  public removeFormula(formula: string): void {
    this.molecules = this.molecules.filter(m => m.formula !== formula);
  }

  public removeOneFormula(formula: string): void {
    for (let i = this.molecules.length - 1; i >= 0; i--) {
      if (this.molecules[i].formula === formula) {
        this.molecules.splice(i, 1);
        return;
      }
    }
  }

  public getRawElementCounts(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const m of this.molecules) {
      if (!m.isRawElement || !m.rawEl) continue;
      counts[m.rawEl] = (counts[m.rawEl] ?? 0) + m.atoms.length;
    }
    return counts;
  }

  public getMoleculeFormulaCounts(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const m of this.molecules) {
      const key = normalizeSubscripts(m.baseFormula);
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }

  public computePH(): number {
    if (!this.aqueous) return 7.0;
    let delta = 0;
    for (const m of this.molecules) {
      delta += m.pHContribution;
    }
    // Smooth logarithmic-style saturation into [0.5, 13.8]
    const clamped = 7.0 + Math.tanh(delta / 4.2) * 6.4;
    return Math.round(clamped * 10) / 10;
  }

  public getIndicatorColorHex(pH = this.computePH()): string {
    if (!this.aqueous) return '#1e3a5f';
    if (this.indicator === 'none') return '#0ea5e9';
    if (this.indicator === 'btb') {
      if (pH < 6.0) return '#eab308'; // Acidic yellow
      if (pH <= 7.6) return '#22c55e'; // Neutral green
      return '#2563eb'; // Basic blue
    }
    // Phenolphthalein: colorless below 8.2, vivid magenta above 8.2
    if (pH < 8.2) return '#94a3b8';
    return '#ec4899';
  }

  public getStoichiometrySummary(_lang: Lang): { symbol: string; count: number; isLimiting: boolean }[] {
    const raw = this.getRawElementCounts();
    const keys = Object.keys(raw);
    if (keys.length === 0) return [];

    // Stoichiometric atom ratios for common elemental pairs
    const RATIO_MAP: Record<string, Record<string, number>> = {
      'H,O': { H: 2, O: 1 },
      'H,N': { N: 1, H: 3 },
      'C,H': { C: 1, H: 4 },
      'C,O': { C: 1, O: 2 },
      'O,S': { S: 1, O: 2 },
      'F,S': { S: 1, F: 6 },
      'F,Xe': { Xe: 1, F: 4 },
      'Fe,O': { Fe: 2, O: 3 },
      'Al,O': { Al: 2, O: 3 },
      'O,P': { P: 4, O: 10 },
      'Al,Br': { Al: 1, Br: 3 },
      'Cl,Cu': { Cu: 1, Cl: 2 },
      'O,Ti': { Ti: 1, O: 2 },
      'O,Si': { Si: 1, O: 2 },
      'I,Pb': { Pb: 1, I: 2 },
      'H,S': { H: 2, S: 1 },
      'Ag,S': { Ag: 2, S: 1 },
      'Li,O': { Li: 2, O: 1 },
      'K,O': { K: 1, O: 2 },
      'Na,O': { Na: 2, O: 2 },
      'Cl,Na': { Na: 1, Cl: 1 },
      'Cl,K': { K: 1, Cl: 1 },
      'Cl,Li': { Li: 1, Cl: 1 },
      'Cl,H': { H: 1, Cl: 1 },
      'F,H': { H: 1, F: 1 },
      'Br,H': { H: 1, Br: 1 },
      'Mg,O': { Mg: 1, O: 1 },
      'Ca,O': { Ca: 1, O: 1 },
      'Ba,O': { Ba: 1, O: 1 },
      'Cu,O': { Cu: 1, O: 1 },
      'Fe,S': { Fe: 1, S: 1 },
      'Ag,Cl': { Ag: 1, Cl: 1 },
      'Ag,I': { Ag: 1, I: 1 }
    };
    const sortedPair = keys.length >= 2 ? [keys[0], keys[1]].sort().join(',') : '';
    const coeffs = RATIO_MAP[sortedPair];

    const extents = keys.map(k => raw[k] / (coeffs?.[k] ?? 1));
    const minExt = Math.min(...extents);
    const maxExt = Math.max(...extents);
    const hasExcess = keys.length >= 2 && maxExt - minExt > 1e-6;

    return keys.map((symbol, i) => ({
      symbol,
      count: raw[symbol],
      isLimiting: hasExcess && Math.abs(extents[i] - minExt) < 1e-6
    }));
  }

  private consumeRawElements(usedMap: Record<string, number>): { center: { x: number; y: number; z: number }; consumed: MoleculeInstance[] } {
    let cx = 0, cy = 0, cz = 0, moved = 0;
    const need = { ...usedMap };
    const kept: MoleculeInstance[] = [];
    const consumed: MoleculeInstance[] = [];

    for (const m of this.molecules) {
      if (m.isRawElement && m.rawEl && (need[m.rawEl] ?? 0) > 0) {
        cx += m.x; cy += m.y; cz += m.z; moved++;
        consumed.push(cloneMoleculeSnapshot(m));
        const avail = m.atoms.length;
        if (avail <= need[m.rawEl]) {
          need[m.rawEl] -= avail;
          continue;
        } else {
          const remCount = avail - need[m.rawEl];
          need[m.rawEl] = 0;
          const el = m.rawEl;
          for (let k = 0; k < remCount; k++) {
            kept.push(this.createMolecule({
              formula: el,
              baseFormula: el,
              nameKo: `${ELEMENTS[el].ko} 라디칼`,
              nameEn: `${ELEMENTS[el].en} Radical`,
              isRawElement: true,
              rawEl: el,
              atoms: [{ el, lx: 0, ly: 0, lz: 0, charge: '' }],
              bonds: []
            }, m.x + 0.9, m.y, m.z));
          }
          continue;
        }
      }
      kept.push(m);
    }

    this.molecules = kept;
    const center = moved > 0 ? { x: cx / moved, y: cy / moved, z: cz / moved } : { x: 0, y: 0, z: 0 };
    return { center, consumed };
  }

  private consumeNamedMolecules(reqMap: Record<string, number>): { center: { x: number; y: number; z: number }; consumed: MoleculeInstance[] } {
    let cx = 0, cy = 0, cz = 0, total = 0;
    const need = { ...reqMap };
    const kept: MoleculeInstance[] = [];
    const consumed: MoleculeInstance[] = [];
    for (const m of this.molecules) {
      const key = normalizeSubscripts(m.baseFormula);
      if ((need[key] ?? 0) > 0) {
        need[key]--;
        cx += m.x; cy += m.y; cz += m.z; total++;
        consumed.push(cloneMoleculeSnapshot(m));
        continue;
      }
      kept.push(m);
    }
    this.molecules = kept;
    const center = total > 0 ? { x: cx / total, y: cy / total, z: cz / total } : { x: 0, y: 0, z: 0 };
    return { center, consumed };
  }

  public mergeIonicCrystals(): boolean {
    const bySalt: Record<string, MoleculeInstance[]> = {};
    for (const m of this.molecules) {
      if (m.isCrystal && m.crystalPairs > 0 && m.crystalPairs < 4 && m.crystalCat && m.crystalAn) {
        const key = `${m.crystalCat}_${m.crystalAn}`;
        if (!bySalt[key]) bySalt[key] = [];
        bySalt[key].push(m);
      }
    }
    let mergedAny = false;
    for (const key of Object.keys(bySalt)) {
      const list = bySalt[key];
      if (list.length < 2) continue;
      const totalPairs = list.reduce((s, m) => s + m.crystalPairs, 0);
      if (totalPairs < 2) continue;
      const target = totalPairs >= 4 ? 4 : 2;
      let acc = 0;
      const toRemove = new Set<number>();
      let cx = 0, cy = 0, cz = 0;
      for (const m of list) {
        if (acc < target) {
          acc += m.crystalPairs;
          toRemove.add(m.id);
          cx += m.x; cy += m.y; cz += m.z;
        }
      }
      const ref = list[0];
      cx /= toRemove.size; cy /= toRemove.size; cz /= toRemove.size;
      this.molecules = this.molecules.filter(m => !toRemove.has(m.id));
      const cCharge = ['Mg', 'Ca', 'Ba', 'Cu', 'Fe'].includes(ref.crystalCat!) ? '²⁺' : '+';
      const aCharge = ['O', 'S'].includes(ref.crystalAn!) ? '²⁻' : '−';
      const merged = this.createMolecule({
        formula: `${ref.baseFormula} (×${acc})`,
        baseFormula: ref.baseFormula,
        nameKo: ref.nameKo,
        nameEn: ref.nameEn,
        isCrystal: true,
        crystalPairs: acc,
        crystalCat: ref.crystalCat!,
        crystalAn: ref.crystalAn!,
        pHContribution: ref.pHContribution,
        ...makeIonicLattice(ref.crystalCat!, ref.crystalAn!, cCharge, aCharge, acc)
      }, cx, cy, cz);
      merged.glow = 1.2;
      merged.glowColor = '#fef08a';
      merged.transitionTimer = 0.6;
      this.molecules.push(merged);
      mergedAny = true;
    }
    return mergedAny;
  }

  private canSatisfyConditions(rx: ReactionDef, isSpark: boolean): boolean {
    if (rx.requiresAqueous && !this.aqueous) return false;
    if (rx.needsCatalyst && !this.catalyst) return false;
    // Catalyst lowers thermal threshold modestly even for non-catalyst reactions
    const effectiveMinTemp = this.catalyst && rx.catalyzedEa ? Math.round(rx.minTemp * 0.65) : rx.minTemp;
    if (this.temp >= effectiveMinTemp) return true;
    if (rx.needsSpark && isSpark) return true;
    return false;
  }

  private toRecord(
    rx: ReactionDef,
    overrides?: {
      id?: string;
      titleKo?: string;
      titleEn?: string;
      equation?: string;
      enthalpy?: string;
      enthalpyNum?: number;
      exo?: boolean;
      geometryKo?: string;
      geometryEn?: string;
      explainKo?: string;
      explainEn?: string;
    }
  ): ReactionRecord {
    return {
      id: overrides?.id ?? rx.id,
      titleKo: overrides?.titleKo ?? rx.titleKo,
      titleEn: overrides?.titleEn ?? rx.titleEn,
      categoryKo: rx.categoryKo,
      categoryEn: rx.categoryEn,
      equation: overrides?.equation ?? rx.equation,
      enthalpy: overrides?.enthalpy ?? rx.enthalpy,
      enthalpyNum: overrides?.enthalpyNum ?? rx.enthalpyNum,
      activationEa: rx.activationEa,
      catalyzedEa: rx.catalyzedEa ?? Math.max(12, Math.round(rx.activationEa * 0.45)),
      exo: overrides?.exo ?? rx.exo,
      bondTypeKo: rx.bondTypeKo,
      bondTypeEn: rx.bondTypeEn,
      geometryKo: overrides?.geometryKo ?? rx.geometryKo,
      geometryEn: overrides?.geometryEn ?? rx.geometryEn,
      explainKo: overrides?.explainKo ?? rx.explainKo,
      explainEn: overrides?.explainEn ?? rx.explainEn,
      realWorldKo: rx.realWorldKo,
      realWorldEn: rx.realWorldEn,
      nextStepKo: rx.nextStepKo,
      nextStepEn: rx.nextStepEn,
      discoveredAt: Date.now()
    };
  }

  public evaluateReactions(isSpark = false): ReactionOutcome | null {
    // 1. Noble gas plasma glow on spark (Ne, Ar, Xe when alone)
    if (isSpark && this.molecules.length > 0 && this.molecules.every(m => m.rawEl && ['Ne', 'Ar', 'Xe', 'He'].includes(m.rawEl))) {
      const hasNe = this.molecules.some(m => m.rawEl === 'Ne');
      const hasAr = this.molecules.some(m => m.rawEl === 'Ar');
      const hasXe = this.molecules.some(m => m.rawEl === 'Xe');
      if (hasNe || hasAr || hasXe) {
        const gas = hasNe ? 'Ne' : hasAr ? 'Ar' : 'Xe';
        const glowColor = gas === 'Ne' ? '#ff4d00' : gas === 'Ar' ? '#818cf8' : '#38bdf8';
        this.molecules.forEach(m => { m.glow = 1.8; m.glowColor = glowColor; });
        const rec: ReactionRecord = {
          id: `plasma_${gas.toLowerCase()}`,
          titleKo: `${ELEMENTS[gas].ko} 플라즈마 방전 발광 (원자 여기)`,
          titleEn: `${ELEMENTS[gas].en} Plasma Discharge Luminescence`,
          categoryKo: '비활성 기체 방전 발광',
          categoryEn: 'Noble Gas Emission Spectrum',
          equation: `${gas} + e⁻ (HV) → ${gas}* → ${gas} + hν`,
          enthalpy: gas === 'Ne' ? '640 nm (Red-Orange)' : gas === 'Ar' ? '420 nm (Violet-Blue)' : '460 nm (Cyan-White)',
          enthalpyNum: 0,
          activationEa: 210,
          catalyzedEa: 210,
          exo: true,
          bondTypeKo: '화학 결합 없음 (단원자 플라즈마)',
          bondTypeEn: 'No Chemical Bond (Atomic Emission)',
          geometryKo: '단원자 전자 여기 발광',
          geometryEn: 'Monatomic Electron Excitation',
          explainKo: `${ELEMENTS[gas].ko}은 최외각 껍질이 채워져 화학 결합을 하지 않지만, 고전압 전자가 원자를 들뜨게 하면 고유 파장의 선 스펙트럼 빛을 방출합니다.`,
          explainEn: `${ELEMENTS[gas].en} does not bond chemically; high-voltage electrons excite its outer shell, emitting its signature spectral glow upon relaxation.`,
          realWorldKo: '네온사인, 아르곤 레이저, 자동차 제논(HID) 헤드라이트와 카메라 스트로브에 활용됩니다.',
          realWorldEn: 'Powers neon signs, argon lasers, and high-intensity xenon flash lamps.'
        };
        this.lastReaction = rec;
        return {
          record: rec,
          vfx: { type: 'neon', color1: glowColor, color2: '#ffffff', flashColor: glowColor, intensity: 1.4, shake: 4 },
          center: { x: 0, y: 0, z: 0 },
          created: [],
          consumed: []
        };
      }
    }

    const sorted = [...REACTIONS].sort((a, b) => b.priority - a.priority);
    const molCounts = this.getMoleculeFormulaCounts();
    const rawCounts = this.getRawElementCounts();

    for (const rx of sorted) {
      // A. Molecule-based cascading/aqueous reactions (strict stoichiometric conservation)
      if (rx.requiresMolecules && rx.buildMoleculeProducts && rx.consumeMolecules) {
        let hasAll = true;
        for (const k of Object.keys(rx.consumeMolecules)) {
          if ((molCounts[k] ?? 0) < rx.consumeMolecules[k]) { hasAll = false; break; }
        }
        if (!hasAll) continue;
        if (!this.canSatisfyConditions(rx, isSpark)) continue;

        const { center, consumed } = this.consumeNamedMolecules(rx.consumeMolecules);
        const specs = rx.buildMoleculeProducts(2);
        const created: MoleculeInstance[] = [];

        specs.forEach((p, idx) => {
          const ang = (idx / Math.max(1, specs.length)) * Math.PI * 2;
          const mol = this.createMolecule(p, center.x + Math.cos(ang) * 1.5, center.y + (Math.random() - 0.5) * 1.1, center.z + Math.sin(ang) * 1.5);
          mol.glow = 1.4;
          mol.glowColor = rx.vfx.color1;
          mol.transitionTimer = 1.4;
          this.molecules.push(mol);
          created.push(mol);
        });

        this.mergeIonicCrystals();
        const rec = this.toRecord(rx);
        this.lastReaction = rec;
        return { record: rec, vfx: rx.vfx, center, created, consumed };
      }

      // B. Dynamic reactions (Metal + F / Metal + Cl)
      if (rx.dynamicMatch && rx.buildDynamic) {
        const matched = rx.dynamicMatch(rawCounts);
        if (!matched) continue;
        if (!this.canSatisfyConditions(rx, isSpark)) continue;
        const built = rx.buildDynamic(matched, rawCounts);
        if (!built || built.products.length === 0) continue;

        const { center, consumed } = this.consumeRawElements(built.used);
        const created: MoleculeInstance[] = [];
        built.products.forEach((p, idx) => {
          const mol = this.createMolecule(p, center.x + (idx - 0.5) * 1.6, center.y, center.z);
          mol.glow = 1.4;
          mol.glowColor = rx.vfx.color1;
          mol.transitionTimer = 1.4;
          this.molecules.push(mol);
          created.push(mol);
        });

        this.mergeIonicCrystals();
        const rec = this.toRecord(rx, {
          id: built.overrideId,
          titleKo: built.overrideTitleKo,
          titleEn: built.overrideTitleEn,
          equation: built.overrideEquation,
          enthalpy: built.overrideEnthalpy,
          enthalpyNum: built.overrideEnthalpyNum,
          exo: built.overrideExo,
          geometryKo: built.overrideGeometryKo,
          geometryEn: built.overrideGeometryEn,
          explainKo: built.overrideExplainKo,
          explainEn: built.overrideExplainEn
        });
        this.lastReaction = rec;
        return { record: rec, vfx: rx.vfx, center, created, consumed };
      }

      // C. Elemental reactions
      if (rx.elements && rx.buildProducts) {
        if (!rx.elements.every(el => (rawCounts[el] ?? 0) > 0)) continue;
        if (!this.canSatisfyConditions(rx, isSpark)) continue;

        const built = rx.buildProducts(rawCounts);
        if (!built || built.products.length === 0) continue;

        const { center, consumed } = this.consumeRawElements(built.used);
        const created: MoleculeInstance[] = [];
        built.products.forEach((p, idx) => {
          const ang = (idx / Math.max(1, built.products.length)) * Math.PI * 2;
          const spread = built.products.length > 1 ? 1.5 : 0;
          const mol = this.createMolecule(p, center.x + Math.cos(ang) * spread, center.y + (Math.random() - 0.5) * 1.0, center.z + Math.sin(ang) * spread);
          mol.glow = 1.4;
          mol.glowColor = rx.vfx.color1;
          mol.transitionTimer = 1.4;
          this.molecules.push(mol);
          created.push(mol);
        });

        this.mergeIonicCrystals();
        const rec = this.toRecord(rx, {
          id: built.overrideId,
          titleKo: built.overrideTitleKo,
          titleEn: built.overrideTitleEn,
          equation: built.overrideEquation,
          enthalpy: built.overrideEnthalpy,
          enthalpyNum: built.overrideEnthalpyNum,
          exo: built.overrideExo,
          geometryKo: built.overrideGeometryKo,
          geometryEn: built.overrideGeometryEn,
          explainKo: built.overrideExplainKo,
          explainEn: built.overrideExplainEn
        });
        this.lastReaction = rec;
        return { record: rec, vfx: rx.vfx, center, created, consumed };
      }
    }

    // D. High-Temperature Metallic Alloy Fusion (dry furnace only; excludes volatile alkali metals)
    const metals = Object.keys(rawCounts).filter(el => ['alkaline', 'transition', 'metal'].includes(ELEMENTS[el].cat));
    if (!this.aqueous && metals.length >= 2 && (this.temp >= 1000 || isSpark)) {
      const pair = [metals[0], metals[1]].sort();
      const [mA, mB] = pair;
      const alloyKey = `${mA}_${mB}`;
      const named = ALLOY_NAMES[alloyKey];
      const { center, consumed } = this.consumeRawElements({ [mA]: 1, [mB]: 1 });
      const alloyMol = this.createMolecule({
        formula: named ? `${mA}·${mB}` : `${mA}·${mB} 합금`,
        baseFormula: `${mA}_${mB}`,
        nameKo: named ? named.ko : `${ELEMENTS[mA].ko}-${ELEMENTS[mB].ko} 합금`,
        nameEn: named ? named.en : `${ELEMENTS[mA].en}-${ELEMENTS[mB].en} Alloy`,
        pHContribution: 0,
        ...makeDiatomic(mA, mB, 1, 'metallic', '', '', 1.32, 255)
      }, center.x, center.y, center.z);
      alloyMol.glow = 1.4;
      alloyMol.glowColor = '#fb923c';
      alloyMol.transitionTimer = 1.4;
      this.molecules.push(alloyMol);

      const rec: ReactionRecord = {
        id: `alloy_${alloyKey}`,
        titleKo: named ? `${named.ko} 합금 주조` : `${ELEMENTS[mA].ko}·${ELEMENTS[mB].ko} 고온 합금`,
        titleEn: named ? `${named.en} Alloy Forging` : `${ELEMENTS[mA].en}-${ELEMENTS[mB].en} Alloy`,
        categoryKo: '금속 결합 · 합금 주조',
        categoryEn: 'Metallic Alloy Fusion',
        equation: `${mA}(l) + ${mB}(l) → ${mA}·${mB} (${named ? named.en : 'Alloy'})`,
        enthalpy: '+15 kJ/mol',
        enthalpyNum: 15,
        activationEa: 280,
        catalyzedEa: 280,
        exo: false,
        bondTypeKo: '금속 결합 (자유전자 바다)',
        bondTypeEn: 'Metallic Bond (Electron Sea)',
        geometryKo: '금속 결정 고용체',
        geometryEn: 'Solid-Solution Metallic Lattice',
        explainKo: named ? named.descKo : `두 금속(${ELEMENTS[mA].ko}, ${ELEMENTS[mB].ko})이 1,000°C 이상에서 용융되어 자유전자를 공유하는 단단한 합금 결정을 형성합니다.`,
        explainEn: named ? named.descEn : `${ELEMENTS[mA].en} and ${ELEMENTS[mB].en} melt above 1,000°C into a shared electron-sea metallic alloy.`,
        realWorldKo: '순수 금속에 다른 금속을 합금하면 경도, 내식성, 탄성이 비약적으로 향상됩니다.',
        realWorldEn: 'Alloying dramatically enhances mechanical strength, hardness, and corrosion resistance.'
      };
      this.lastReaction = rec;
      return {
        record: rec,
        vfx: { type: 'flame', color1: '#f97316', color2: '#fde047', flashColor: '#fb923c', intensity: 1.2, shake: 5 },
        center,
        created: [alloyMol],
        consumed
      };
    }

    return null;
  }

  public getPendingHint(): PendingHint | null {
    const rawCounts = this.getRawElementCounts();
    const molCounts = this.getMoleculeFormulaCounts();
    const elKeys = Object.keys(rawCounts);

    // Check noble metals Au/Pt inertness with O/S
    if ((rawCounts.Au || rawCounts.Pt) && (rawCounts.O || rawCounts.S)) {
      const m = rawCounts.Au ? 'Au(금)' : 'Pt(백금)';
      return {
        titleKo: `${m}은 반응하지 않는 귀금속입니다`,
        titleEn: `${rawCounts.Au ? 'Gold (Au)' : 'Platinum (Pt)'} is chemically noble`,
        descKo: '이온화 에너지가 매우 높아 산소나 황과 가열해도 녹슬거나 산화되지 않습니다. (다른 금속과 1,000°C 이상 합금은 가능합니다!)',
        descEn: 'Ultra-high ionization energy prevents oxidation in oxygen or sulfur. Try melting with another metal above 1,000°C to forge an alloy!'
      };
    }

    // Check inert He / Ne / Ar
    if ((rawCounts.He || rawCounts.Ne || rawCounts.Ar) && elKeys.length >= 2) {
      const g = rawCounts.He ? 'He' : rawCounts.Ne ? 'Ne' : 'Ar';
      return {
        titleKo: `${g}(${ELEMENTS[g].ko})은 비활성 기체입니다`,
        titleEn: `${g} (${ELEMENTS[g].en}) is an Inert Noble Gas`,
        descKo: '최외각 전자 껍질이 완전히 채워져 있어 다른 원소와 결합하지 않습니다. (제논 Xe + 플루오린 F₂ 조합은 고온에서 예외적으로 반응합니다!)',
        descEn: 'Closed valence shell prevents bonding. (Tip: try Xenon Xe + Fluorine F₂ at 400°C to break the noble-gas rule!)'
      };
    }

    // Check matching reactions blocked by stoichiometry / aqueous / catalyst / temperature
    for (const rx of REACTIONS) {
      if (rx.requiresMolecules && rx.consumeMolecules) {
        const keys = Object.keys(rx.consumeMolecules);
        const hasEveryKind = keys.every(k => (molCounts[k] ?? 0) >= 1);
        if (!hasEveryKind) continue;
        const hasExact = keys.every(k => (molCounts[k] ?? 0) >= rx.consumeMolecules![k]);
        if (!hasExact) {
          return {
            titleKo: `${rx.titleKo} — 반응물 개수 부족`,
            titleEn: `${rx.titleEn} — Need More Reactant Molecules`,
            descKo: `질량 보존 비율(${rx.equation})을 맞추기 위해 부족한 반응물을 더 투입해 주세요.`,
            descEn: `Add more reactant molecules to satisfy stoichiometry (${rx.equation}).`
          };
        }
        if (rx.requiresAqueous && !this.aqueous) {
          return {
            titleKo: `수용액 필요: ${rx.equation}`,
            titleEn: `Aqueous Mode Needed: ${rx.equation}`,
            descKo: '이 반응은 물(수용액) 속에서 이온화되어 일어납니다. [수용액(H₂O) ON]을 켜보세요!',
            descEn: 'This ionic reaction requires water. Enable Aqueous (H₂O) mode!',
            actionType: 'aqueous'
          };
        }
        if (rx.needsCatalyst && !this.catalyst) {
          return {
            titleKo: `촉매 필요: ${rx.equation}`,
            titleEn: `Catalyst Needed: ${rx.equation}`,
            descKo: `[고압·촉매 ON]과 ${rx.minTemp}°C 이상 가열이 필요합니다.`,
            descEn: `Enable Catalyst ON and heat to ≥ ${rx.minTemp}°C.`,
            actionType: 'catalyst',
            actionTemp: rx.minTemp
          };
        }
        if (this.temp < rx.minTemp) {
          return {
            titleKo: `반응 대기 중: ${rx.equation}`,
            titleEn: `Activation Barrier: ${rx.equation}`,
            descKo: `온도를 ${rx.minTemp}°C 이상으로 높이거나 ⚡ 전기 방전을 눌러보세요!`,
            descEn: `Raise temperature ≥ ${rx.minTemp}°C or trigger ⚡ Spark!`,
            actionType: rx.needsSpark ? 'spark' : 'heat',
            actionTemp: rx.minTemp
          };
        }
      }

      if (rx.dynamicMatch && rx.buildDynamic) {
        const matched = rx.dynamicMatch(rawCounts);
        if (!matched) continue;
        const testBuilt = rx.buildDynamic(matched, rawCounts);
        if (!testBuilt) {
          return {
            titleKo: `${rx.titleKo} — 원소 비율 부족`,
            titleEn: `${rx.titleEn} — Need More Reactants`,
            descKo: `${ELEMENTS[matched].ko}(${matched})의 원자가에 맞게 할로젠 원소를 추가로 투입해 주세요.`,
            descEn: `Add more halogen atoms to match the valence of ${ELEMENTS[matched].en} (${matched}).`
          };
        }
        if (this.temp < rx.minTemp) {
          return {
            titleKo: `활성화 에너지 대기: ${testBuilt.overrideEquation ?? rx.equation}`,
            titleEn: `Waiting for Activation Energy: ${testBuilt.overrideEquation ?? rx.equation}`,
            descKo: `${rx.minTemp}°C 이상 가열하거나 ⚡ 점화를 누르세요!`,
            descEn: `Heat to ≥ ${rx.minTemp}°C or press ⚡ Spark!`,
            actionType: rx.needsSpark ? 'spark' : 'heat',
            actionTemp: rx.minTemp
          };
        }
      }

      if (rx.elements) {
        if (!rx.elements.every(el => (rawCounts[el] ?? 0) > 0)) continue;
        if (rx.requiresAqueous && !this.aqueous) {
          return {
            titleKo: `수용액(H₂O) 모드 필요: ${rx.equation}`,
            titleEn: `Aqueous Mode Required: ${rx.equation}`,
            descKo: '수용액 앙금 침전/수화 반응입니다. [수용액 ON]을 켜면 즉시 반응합니다!',
            descEn: 'Enable Aqueous (H₂O) mode to trigger this aqueous precipitation/hydration!',
            actionType: 'aqueous'
          };
        }
        const testBuilt = rx.buildProducts ? rx.buildProducts(rawCounts) : null;
        if (!testBuilt) {
          return {
            titleKo: `${rx.titleKo} — 원소 비율 부족`,
            titleEn: `${rx.titleEn} — Need More Reactants`,
            descKo: `반응식(${rx.equation}) 비율을 맞추기 위해 부족한 원소를 추가 투입해 보세요.`,
            descEn: `Add more reactant atoms to satisfy stoichiometry (${rx.equation}).`
          };
        }
        if (rx.needsCatalyst && !this.catalyst) {
          return {
            titleKo: `촉매·고압 필요: ${rx.equation}`,
            titleEn: `Catalyst Required: ${rx.equation}`,
            descKo: `활성화 에너지 장벽(${rx.activationEa} kJ/mol)을 낮추기 위해 [고압·촉매 ON]과 ${rx.minTemp}°C 이상 가열이 필요합니다.`,
            descEn: `Enable Catalyst ON to slash Ea (${rx.activationEa} → ${rx.catalyzedEa ?? 90} kJ/mol) and heat ≥ ${rx.minTemp}°C.`,
            actionType: 'catalyst',
            actionTemp: rx.minTemp
          };
        }
        const effTemp = this.catalyst && rx.catalyzedEa ? Math.round(rx.minTemp * 0.65) : rx.minTemp;
        if (this.temp < effTemp) {
          return {
            titleKo: `활성화 에너지 대기: ${rx.equation}`,
            titleEn: `Waiting for Activation Energy: ${rx.equation}`,
            descKo: rx.id === 'n_o'
              ? '질소 삼중결합(N≡N)이 강해 상온에선 공기처럼 공존합니다. ⚡ 전기 방전을 누르거나 1,500°C 이상 올려보세요!'
              : `활성화 에너지(${rx.activationEa} kJ/mol)를 넘기려면 ${effTemp}°C 이상 가열하거나 ⚡ 점화를 누르세요!`,
            descEn: rx.id === 'n_o'
              ? 'Strong N≡N triple bonds keep air inert at 25°C. Press ⚡ Spark or heat ≥ 1,500°C!'
              : `Heat to ≥ ${effTemp}°C or press ⚡ Spark to overcome Ea (${rx.activationEa} kJ/mol).`,
            actionType: rx.needsSpark ? 'spark' : 'heat',
            actionTemp: effTemp
          };
        }
      }
    }

    // Two metals ready for alloy (dry mode only, excluding volatile alkali metals)
    const metals = elKeys.filter(el => ['alkaline', 'transition', 'metal'].includes(ELEMENTS[el].cat));
    if (!this.aqueous && metals.length >= 2 && this.temp < 1000) {
      return {
        titleKo: '두 금속 혼합 상태 (합금 대기)',
        titleEn: 'Two Metals Ready to Alloy',
        descKo: '온도를 1,000°C 이상으로 올리거나 ⚡ 방전하면 녹아 금속 합금이 주조됩니다.',
        descEn: 'Heat above 1,000°C or trigger ⚡ Spark to fuse into a metallic alloy.',
        actionType: 'heat',
        actionTemp: 1200
      };
    }

    return null;
  }
}
