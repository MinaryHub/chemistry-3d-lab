import { describe, expect, it } from 'vitest';
import { ChemistryEngine } from '../src/engine/chemistryEngine';
import { renderEnergyDiagramSVG } from '../src/engine/energyDiagram';

describe('ChemistryEngine — Commercial v2.0 Core Verification', () => {
  it('keeps N2 + O2 inert at 25°C and cascades N2+O2 -> 2NO -> 2NO2 on spark', () => {
    const eng = new ChemistryEngine();
    eng.addElement('N');
    eng.addElement('O');
    eng.addElement('O');

    // Room temp: no spontaneous reaction
    expect(eng.evaluateReactions(false)).toBeNull();
    const hint = eng.getPendingHint();
    expect(hint?.actionType).toBe('spark');

    // Stage 1: Spark supplies activation energy -> 2NO
    const stage1 = eng.evaluateReactions(true);
    expect(stage1).not.toBeNull();
    expect(stage1!.record.id).toBe('n_o');
    expect(stage1!.record.exo).toBe(false);
    expect(eng.molecules.filter(m => m.baseFormula === 'NO').length).toBe(2);

    // Stage 2: Secondary oxidation with remaining O2 -> 2NO2
    const stage2 = eng.evaluateReactions(false);
    expect(stage2).not.toBeNull();
    expect(stage2!.record.id).toBe('no_to_no2');
    expect(eng.molecules.filter(m => m.baseFormula === 'NO2').length).toBe(2);
  });

  it('self-assembles 4 Na + 2 Cl2 into a 3D cubic NaCl crystal (4 pairs)', () => {
    const eng = new ChemistryEngine();
    for (let i = 0; i < 4; i++) eng.addElement('Na');
    eng.addElement('Cl');
    eng.addElement('Cl');

    const res = eng.evaluateReactions(false);
    expect(res).not.toBeNull();
    expect(res!.record.id).toBe('na_cl');
    const cube = eng.molecules.find(m => m.baseFormula === 'NaCl');
    expect(cube).toBeDefined();
    expect(cube!.crystalPairs).toBe(4);
    expect(cube!.atoms.length).toBe(8);
  });

  it('handles aqueous pH shift & acid-base neutralization (HCl + NaOH -> NaCl + H2O)', () => {
    const eng = new ChemistryEngine();
    eng.aqueous = true;
    eng.indicator = 'btb';
    expect(eng.computePH()).toBe(7.0);
    expect(eng.getIndicatorColorHex()).toBe('#22c55e'); // neutral green

    // Create HCl via H + Cl + spark -> drops pH acidic (yellow BTB)
    eng.addElement('H');
    eng.addElement('Cl');
    const hclRes = eng.evaluateReactions(true);
    expect(hclRes?.record.id).toBe('h_cl');
    expect(eng.computePH()).toBeLessThan(5.0);
    expect(eng.getIndicatorColorHex()).toBe('#eab308');

    // Add Na -> reacts with aqueous H2O -> NaOH + H2
    eng.addElement('Na');
    const naRes = eng.evaluateReactions(false);
    expect(naRes?.record.id).toBe('na_h2o');

    // Next evaluation neutralizes HCl + NaOH -> NaCl + H2O
    const neutRes = eng.evaluateReactions(false);
    expect(neutRes?.record.id).toBe('hcl_naoh');
  });

  it('precipitates Golden Rain PbI2↓ only in aqueous mode', () => {
    const eng = new ChemistryEngine();
    eng.addElement('Pb');
    eng.addElement('I');
    expect(eng.evaluateReactions(false)).toBeNull();
    expect(eng.getPendingHint()?.actionType).toBe('aqueous');

    eng.aqueous = true;
    const res = eng.evaluateReactions(false);
    expect(res?.record.id).toBe('pb_i_precip');
    expect(eng.molecules.some(m => m.isPrecipitate && m.baseFormula === 'PbI2')).toBe(true);
  });

  it('enforces Haber-Bosch catalyst requirement and renders lowered Ea on energy diagram', () => {
    const eng = new ChemistryEngine();
    eng.addElement('N');
    eng.addElement('H');
    eng.addElement('H');
    eng.addElement('H');
    eng.temp = 450;

    expect(eng.evaluateReactions(false)).toBeNull();
    expect(eng.getPendingHint()?.actionType).toBe('catalyst');

    eng.catalyst = true;
    const res = eng.evaluateReactions(false);
    expect(res?.record.id).toBe('n_h');

    const svgCat = renderEnergyDiagramSVG(res!.record, true, 'ko');
    expect(svgCat).toContain(`Eₐ ${res!.record.catalyzedEa} kJ`);
  });

  it('synthesizes rare noble gas compound XeF4 at high temperature while keeping He inert', () => {
    const eng = new ChemistryEngine();
    eng.addElement('He');
    eng.addElement('F');
    eng.temp = 1500;
    expect(eng.evaluateReactions(true)).toBeNull();

    eng.reset();
    eng.addElement('Xe');
    eng.addElement('F');
    eng.addElement('F');
    eng.temp = 450;
    const res = eng.evaluateReactions(false);
    expect(res?.record.id).toBe('xe_f');
    expect(eng.molecules[0].baseFormula).toBe('XeF4');
    expect(eng.molecules[0].bondAngleDeg).toBe(90);
  });

  it('forges named Bronze alloy (Cu + Sn) above 1000°C', () => {
    const eng = new ChemistryEngine();
    eng.addElement('Cu');
    eng.addElement('Sn');
    expect(eng.evaluateReactions(false)).toBeNull();

    eng.temp = 1200;
    const res = eng.evaluateReactions(false);
    expect(res?.record.id).toBe('alloy_Cu_Sn');
    expect(res?.record.titleEn).toContain('Bronze');
  });
});

describe('ChemistryEngine — Scientific Accuracy & Conservation of Mass', () => {
  function countAllAtoms(eng: ChemistryEngine): Record<string, number> {
    const totals: Record<string, number> = {};
    for (const m of eng.molecules) {
      for (const a of m.atoms) {
        totals[a.el] = (totals[a.el] ?? 0) + 1;
      }
    }
    return totals;
  }

  it('builds true 1K+2O KO2 superoxide (not K2O) and Na2O2 sodium peroxide in excess O2', () => {
    const eng = new ChemistryEngine();
    eng.addElement('K');
    eng.addElement('O'); // O2
    eng.temp = 200;
    const before = countAllAtoms(eng);
    const res = eng.evaluateReactions(false);
    expect(res?.record.id).toBe('k_o');
    expect(countAllAtoms(eng)).toEqual(before);
    const ko2 = eng.molecules[0];
    expect(ko2.baseFormula).toBe('KO2');
    expect(ko2.atoms.filter(a => a.el === 'K').length).toBe(1);
    expect(ko2.atoms.filter(a => a.el === 'O').length).toBe(2);
    expect(ko2.mass).toBeCloseTo(71.1, 1);

    // Excess O2 + 2 Na -> Na2O2 peroxide
    eng.reset();
    eng.addElement('Na');
    eng.addElement('Na');
    eng.addElement('O'); // O2
    eng.temp = 200;
    const beforeNa = countAllAtoms(eng);
    const resNa = eng.evaluateReactions(false);
    expect(resNa?.record.id).toBe('na_o');
    expect(countAllAtoms(eng)).toEqual(beforeNa);
    expect(eng.molecules[0].baseFormula).toBe('Na2O2');
    expect(eng.molecules[0].atoms.length).toBe(4);
  });

  it('builds true 14-atom P4O10 cage and 10-atom P4O6 cage with exact atom conservation', () => {
    const eng = new ChemistryEngine();
    for (let i = 0; i < 4; i++) eng.addElement('P');
    for (let i = 0; i < 5; i++) eng.addElement('O'); // 10 O atoms
    const before10 = countAllAtoms(eng);
    const res10 = eng.evaluateReactions(false);
    expect(res10?.record.id).toBe('p_o');
    expect(countAllAtoms(eng)).toEqual(before10);
    const p4o10 = eng.molecules[0];
    expect(p4o10.baseFormula).toBe('P4O10');
    expect(p4o10.atoms.length).toBe(14);
    expect(p4o10.bonds.filter(b => b.order === 2).length).toBe(4);
    expect(p4o10.mass).toBeCloseTo(283.89, 1);

    // Limited O2 (3 O2 = 6 O atoms) -> P4O6
    eng.reset();
    for (let i = 0; i < 4; i++) eng.addElement('P');
    for (let i = 0; i < 3; i++) eng.addElement('O');
    const before6 = countAllAtoms(eng);
    const res6 = eng.evaluateReactions(false);
    expect(res6?.record.id).toBe('p_o_trioxide');
    expect(countAllAtoms(eng)).toEqual(before6);
    expect(eng.molecules[0].baseFormula).toBe('P4O6');
    expect(eng.molecules[0].atoms.length).toBe(10);
  });

  it('renders SF4 as polar seesaw (not tetrahedral) and overrides equation/enthalpy', () => {
    const eng = new ChemistryEngine();
    eng.addElement('S');
    eng.addElement('F');
    eng.addElement('F'); // 4 F atoms
    const before = countAllAtoms(eng);
    const res = eng.evaluateReactions(false);
    expect(res?.record.id).toBe('s_f4');
    expect(res?.record.equation).toContain('SF₄');
    expect(res?.record.enthalpyNum).toBe(-763.2);
    expect(countAllAtoms(eng)).toEqual(before);
    const sf4 = eng.molecules[0];
    expect(sf4.baseFormula).toBe('SF4');
    expect(sf4.polar).toBe(true);
    expect(sf4.bondAngleDeg).toBe(101.6);
  });

  it('enforces exact stoichiometry on CH4 combustion, Zn+2HCl, and endothermic C2H2', () => {
    const eng = new ChemistryEngine();
    // Endothermic acetylene: 2C + H2 -> C2H2 (+226.7 kJ/mol)
    eng.addElement('C');
    eng.addElement('C');
    eng.addElement('H'); // H2
    eng.catalyst = true;
    eng.temp = 600;
    const ace = eng.evaluateReactions(false);
    expect(ace?.record.id).toBe('c_h_acetylene');
    expect(ace?.record.exo).toBe(false);
    expect(ace?.record.enthalpyNum).toBe(226.7);

    // CH4 + 1 O2 must NOT combust (needs 2 O2)
    eng.reset();
    eng.addElement('C');
    eng.addElement('H');
    eng.addElement('H');
    eng.catalyst = true;
    eng.temp = 600;
    expect(eng.evaluateReactions(false)?.record.id).toBe('c_h');
    eng.addElement('O'); // only 1 O2
    expect(eng.evaluateReactions(true)).toBeNull();
    eng.addElement('O'); // now 2 O2
    const beforeBurn = countAllAtoms(eng);
    const burn = eng.evaluateReactions(true);
    expect(burn?.record.id).toBe('ch4_burn');
    expect(burn?.record.enthalpyNum).toBe(-802.3);
    expect(countAllAtoms(eng)).toEqual(beforeBurn);
  });

  it('prevents invalid halides (SiF, AlF, AlCl2), dry aqueous displacement, and aqueous/alkali alloys', () => {
    const eng = new ChemistryEngine();
    // Si + 1 F2 (2 F) must NOT produce invalid SiF
    eng.addElement('Si');
    eng.addElement('F');
    expect(eng.evaluateReactions(false)).toBeNull();
    eng.addElement('F'); // now 4 F -> SiF4
    expect(eng.evaluateReactions(false)?.record.id).toBe('f_si');

    // Al + 1 Cl2 (2 Cl) must NOT produce invalid AlCl2
    eng.reset();
    eng.addElement('Al');
    eng.addElement('Cl');
    eng.temp = 300;
    expect(eng.evaluateReactions(true)).toBeNull();

    // Dry Fe + CuCl2 must NOT displace without aqueous mode
    eng.reset();
    eng.addElement('Cu');
    eng.addElement('Cl');
    eng.temp = 250;
    expect(eng.evaluateReactions(true)?.record.id).toBe('cu_cl');
    eng.temp = 25;
    eng.addElement('Fe');
    expect(eng.evaluateReactions(false)).toBeNull();
    eng.aqueous = true;
    expect(eng.evaluateReactions(false)?.record.id).toBe('fe_cucl2');

    // Alkali metal Na + Fe must NOT forge a 1200°C alloy, nor Cu + Sn underwater
    eng.reset();
    eng.aqueous = false;
    eng.addElement('Na');
    eng.addElement('Fe');
    eng.temp = 1200;
    expect(eng.evaluateReactions(false)).toBeNull();

    eng.reset();
    eng.aqueous = true;
    eng.addElement('Cu');
    eng.addElement('Sn');
    eng.temp = 1200;
    expect(eng.evaluateReactions(true)).toBeNull();
  });

  it('uses accurate halogen bond lengths, omits diatomic bond angles, and computes true limiting reactant', () => {
    const eng = new ChemistryEngine();
    const f2 = eng.addElement('F')!;
    const cl2 = eng.addElement('Cl')!;
    const br2 = eng.addElement('Br')!;
    const i2 = eng.addElement('I')!;
    expect(f2.bondLengthPm).toBe(141);
    expect(cl2.bondLengthPm).toBe(199);
    expect(br2.bondLengthPm).toBe(228);
    expect(i2.bondLengthPm).toBe(267);
    expect(f2.bondAngleDeg).toBeUndefined();

    // Limiting reactant for 2H2 + O2 -> 2H2O: 2 H atoms + 2 O atoms -> H is limiting (2/2=1 < 2/1=2)
    eng.reset();
    eng.addElement('H'); // 2 H
    eng.addElement('O'); // 2 O
    const summary = eng.getStoichiometrySummary('en');
    const hRow = summary.find(r => r.symbol === 'H')!;
    const oRow = summary.find(r => r.symbol === 'O')!;
    expect(hRow.isLimiting).toBe(true);
    expect(oRow.isLimiting).toBe(false);

    // Gaseous H2 + O2 enthalpy matches 2H2O(g) (-483.6 kJ/mol)
    const h2oRes = eng.evaluateReactions(true);
    expect(h2oRes?.record.enthalpyNum).toBe(-483.6);
  });

  it('builds accurate 3D electron arcs for sigma, pi, VSEPR lone pairs, ionic transfer, and metallic sea', async () => {
    const { buildMoleculeElectronArcs, disposeElectronSystem } = await import('../src/engine/electronArcs');
    const eng = new ChemistryEngine();

    // N2 triple bond -> 1 sigma + 2 orthogonal pi arcs
    const n2 = eng.addElement('N')!;
    const n2Sys = buildMoleculeElectronArcs(n2, false);
    expect(n2Sys.arcs.filter(a => a.kind === 'sigma').length).toBe(1);
    expect(n2Sys.arcs.filter(a => a.kind === 'pi').length).toBe(2);
    disposeElectronSystem(n2Sys);

    // H2O -> 2 polar sigma arcs + 2 VSEPR lone-pair lobes
    eng.reset();
    eng.addElement('H');
    eng.addElement('O');
    eng.evaluateReactions(true);
    const h2o = eng.molecules.find(m => m.baseFormula === 'H2O')!;
    const h2oSys = buildMoleculeElectronArcs(h2o, false);
    expect(h2oSys.arcs.filter(a => a.kind === 'sigma').length).toBe(2);
    expect(h2oSys.arcs.filter(a => a.kind === 'lonepair').length).toBe(2);
    expect(Math.abs(h2oSys.arcs[0].enBias)).toBeGreaterThan(0.4);
    disposeElectronSystem(h2oSys);

    // NaCl -> one-way ionic Bezier transfer arc (cation Na -> anion Cl)
    eng.reset();
    eng.addElement('Na');
    eng.addElement('Cl');
    eng.evaluateReactions(false);
    const nacl = eng.molecules.find(m => m.baseFormula === 'NaCl')!;
    const naclSys = buildMoleculeElectronArcs(nacl, false);
    expect(naclSys.arcs.length).toBeGreaterThanOrEqual(1);
    expect(naclSys.arcs[0].kind).toBe('ionic');
    expect(naclSys.arcs[0].oneWay).toBe(true);
    disposeElectronSystem(naclSys);

    // Bronze Cu·Sn -> metallic delocalized electron sea (3 free electron orbs)
    eng.reset();
    eng.addElement('Cu');
    eng.addElement('Sn');
    eng.temp = 1200;
    eng.evaluateReactions(false);
    const bronze = eng.molecules[0];
    const bronzeSys = buildMoleculeElectronArcs(bronze, true);
    expect(bronzeSys.arcs[0].kind).toBe('metallic');
    expect(bronzeSys.arcs[0].orbs.length).toBe(3);
    disposeElectronSystem(bronzeSys);
  });
});

describe('ChemistryEngine — v2.4.0 Cascades, Consumption, VSEPR & Replay', () => {
  it('supports stepwise cascades SF2 -> SF4 -> SF6 and XeF2 -> XeF4', () => {
    const eng = new ChemistryEngine();
    eng.addElement('S');
    eng.addElement('F'); // SF2
    expect(eng.evaluateReactions(false)?.record.id).toBe('s_f2');
    expect(eng.molecules[0].baseFormula).toBe('SF2');

    eng.addElement('F'); // + F2 -> SF4
    expect(eng.evaluateReactions(false)?.record.id).toBe('sf2_to_sf4');
    expect(eng.molecules[0].baseFormula).toBe('SF4');

    eng.addElement('F'); // + F2 -> SF6
    expect(eng.evaluateReactions(false)?.record.id).toBe('sf4_to_sf6');
    expect(eng.molecules[0].baseFormula).toBe('SF6');

    eng.reset();
    eng.temp = 450;
    eng.addElement('Xe');
    eng.addElement('F'); // XeF2
    expect(eng.evaluateReactions(false)?.record.id).toBe('xe_f2');
    expect(eng.molecules[0].baseFormula).toBe('XeF2');

    eng.addElement('F'); // + F2 -> XeF4
    expect(eng.evaluateReactions(false)?.record.id).toBe('xef2_to_xef4');
    expect(eng.molecules[0].baseFormula).toBe('XeF4');
  });

  it('supports stepwise cascades CO -> CO2 and FeO -> Fe2O3', () => {
    const eng = new ChemistryEngine();
    // Create CO directly via molecule spec to verify co_to_co2 oxidation
    eng.molecules.push(eng.createMolecule({
      formula: 'CO',
      baseFormula: 'CO',
      nameKo: '일산화 탄소',
      nameEn: 'Carbon Monoxide',
      atoms: [
        { el: 'C', lx: -0.56, ly: 0, lz: 0, charge: '' },
        { el: 'O', lx: 0.56, ly: 0, lz: 0, charge: '' }
      ],
      bonds: [{ a: 0, b: 1, order: 3, style: 'covalent' }]
    }));
    eng.addElement('O'); // O2 -> 2 CO + O2 -> 2 CO2
    eng.molecules.push(eng.createMolecule({
      formula: 'CO',
      baseFormula: 'CO',
      nameKo: '일산화 탄소',
      nameEn: 'Carbon Monoxide',
      atoms: [
        { el: 'C', lx: -0.56, ly: 0, lz: 0, charge: '' },
        { el: 'O', lx: 0.56, ly: 0, lz: 0, charge: '' }
      ],
      bonds: [{ a: 0, b: 1, order: 3, style: 'covalent' }]
    }));
    eng.temp = 450;
    const coRes = eng.evaluateReactions(true);
    expect(coRes?.record.id).toBe('co_to_co2');
    expect(eng.molecules.filter(m => m.baseFormula === 'CO2').length).toBe(2);

    // FeO -> Fe2O3 (4 FeO + O2 -> 2 Fe2O3)
    eng.reset();
    for (let i = 0; i < 4; i++) {
      eng.molecules.push(eng.createMolecule({
        formula: 'FeO',
        baseFormula: 'FeO',
        nameKo: '산화철(II)',
        nameEn: 'Iron(II) Oxide',
        atoms: [
          { el: 'Fe', lx: -0.6, ly: 0, lz: 0, charge: '²⁺' },
          { el: 'O', lx: 0.6, ly: 0, lz: 0, charge: '²⁻' }
        ],
        bonds: [{ a: 0, b: 1, order: 1, style: 'ionic' }]
      }));
    }
    eng.addElement('O'); // O2
    eng.temp = 550;
    const feRes = eng.evaluateReactions(true);
    expect(feRes?.record.id).toBe('feo_to_fe2o3');
    expect(eng.molecules.filter(m => m.baseFormula === 'Fe2O3').length).toBe(2);
  });

  it('removeOneFormula deletes only a single instance and ReactionOutcome includes consumed snapshots', () => {
    const eng = new ChemistryEngine();
    eng.addElement('H');
    eng.addElement('H');
    eng.addElement('O');
    expect(eng.molecules.filter(m => m.formula === 'H₂').length).toBe(2);
    eng.removeOneFormula('H₂');
    expect(eng.molecules.filter(m => m.formula === 'H₂').length).toBe(1);

    const outcome = eng.evaluateReactions(true);
    expect(outcome).not.toBeNull();
    expect(outcome!.consumed.length).toBeGreaterThanOrEqual(2);
    expect(outcome!.consumed.every(m => m.atoms.length > 0)).toBe(true);
  });

  it('generates AX4E2 axial lone pairs for XeF4, AX2E3 equatorial lone pairs for XeF2, and VSEPR labels', async () => {
    const { buildMoleculeElectronArcs, disposeElectronSystem } = await import('../src/engine/electronArcs');
    const { inferVseprSymbol } = await import('../src/ui/inspector');
    const eng = new ChemistryEngine();

    eng.temp = 450;
    eng.addElement('Xe');
    eng.addElement('F');
    eng.addElement('F');
    eng.evaluateReactions(false);
    const xef4 = eng.molecules.find(m => m.baseFormula === 'XeF4')!;
    expect(inferVseprSymbol(xef4)).toBe('AX₄E₂');
    const xef4Sys = buildMoleculeElectronArcs(xef4, false);
    expect(xef4Sys.arcs.filter(a => a.kind === 'lonepair').length).toBe(2);
    disposeElectronSystem(xef4Sys);

    eng.reset();
    eng.temp = 450;
    eng.addElement('Xe');
    eng.addElement('F');
    eng.evaluateReactions(false);
    const xef2 = eng.molecules.find(m => m.baseFormula === 'XeF2')!;
    expect(inferVseprSymbol(xef2)).toBe('AX₂E₃');
    const xef2Sys = buildMoleculeElectronArcs(xef2, false);
    expect(xef2Sys.arcs.filter(a => a.kind === 'lonepair').length).toBe(3);
    disposeElectronSystem(xef2Sys);
  });

  it('resolves 3D replay recipes for static, override, dynamic halide, alloy, plasma, and multi-stage IDs', async () => {
    const { getReplayRecipeForReaction } = await import('../src/data/reactions');
    expect(getReplayRecipeForReaction('n_o')?.length).toBe(1);
    expect(getReplayRecipeForReaction('xe_f2')?.length).toBe(1);
    expect(getReplayRecipeForReaction('f_si')?.[0].items).toEqual(['Si', 'F', 'F']);
    expect(getReplayRecipeForReaction('cl_al')?.[0].items).toEqual(['Al', 'Cl', 'Cl']);
    expect(getReplayRecipeForReaction('alloy_Cu_Sn')?.[0].temp).toBe(1200);
    expect(getReplayRecipeForReaction('plasma_ne')?.[0].spark).toBe(true);
    expect(getReplayRecipeForReaction('hcl_naoh')?.length).toBe(2);
    expect(getReplayRecipeForReaction('ch4_burn')?.length).toBe(2);
  });
});

describe('GameSystem & Challenge Arcade — v2.5.0 Gameplay Verification', () => {
  it('classifies reaction rarities and builds full Codex catalog with ??? mystery silhouettes', async () => {
    const { buildCodexCatalog, getReactionRarity } = await import('../src/engine/gameSystem');
    expect(getReactionRarity('xe_f')).toBe('legendary');
    expect(getReactionRarity('cs_h2o')).toBe('legendary');
    expect(getReactionRarity('p_o')).toBe('legendary');
    expect(getReactionRarity('alloy_Ag_Au')).toBe('legendary');
    expect(getReactionRarity('no_to_no2')).toBe('epic');
    expect(getReactionRarity('plasma_ne')).toBe('epic');
    expect(getReactionRarity('pb_i_precip')).toBe('rare');
    expect(getReactionRarity('alloy_Cu_Sn')).toBe('rare');
    expect(getReactionRarity('h_o')).toBe('common');

    const emptyMap = new Map();
    const catalog = buildCodexCatalog(emptyMap);
    expect(catalog.length).toBeGreaterThanOrEqual(60);
    expect(catalog.every(c => !c.unlocked)).toBe(true);
    // Highest rarity silhouettes appear first when locked
    expect(catalog[0].rarity).toBe('legendary');
  });

  it('scores Synthesis Puzzle attempts with 3-star stoichiometric precision and hint cap', async () => {
    const { scorePuzzleAttempt, computeComboBonusXp, computeRankInfo } = await import('../src/engine/gameSystem');
    // Exact par drops, no hint -> 3 stars (150 XP)
    expect(scorePuzzleAttempt({ drops: 3, parDrops: 3, unreactedRawCount: 0, hintUsed: false })).toEqual({
      stars: 3,
      xpReward: 150
    });
    // Exact par drops, hint used -> capped at 2 stars (90 XP)
    expect(scorePuzzleAttempt({ drops: 3, parDrops: 3, unreactedRawCount: 0, hintUsed: true })).toEqual({
      stars: 2,
      xpReward: 90
    });
    // Slight excess (+2 drops) with leftover raw -> 2 stars
    expect(scorePuzzleAttempt({ drops: 5, parDrops: 3, unreactedRawCount: 2, hintUsed: false }).stars).toBe(2);
    // Heavy excess (+5 drops) with leftover raw -> 1 star
    expect(scorePuzzleAttempt({ drops: 8, parDrops: 3, unreactedRawCount: 4, hintUsed: false }).stars).toBe(1);

    // Combo bonus XP scales cleanly
    expect(computeComboBonusXp(1, 100)).toBe(0);
    expect(computeComboBonusXp(2, 100)).toBe(35);
    expect(computeComboBonusXp(3, 100)).toBe(70);

    // 8-tier chemist rank progression
    expect(computeRankInfo(0, 'en').level).toBe(1);
    expect(computeRankInfo(950, 'en').level).toBe(4);
    expect(computeRankInfo(4000, 'ko').level).toBe(8);
  });

  it('solves curated Synthesis Puzzles and Daily Puzzle deterministically on ChemistryEngine', async () => {
    const { SYNTHESIS_PUZZLES, getDailyPuzzle } = await import('../src/data/challenges');
    expect(SYNTHESIS_PUZZLES.length).toBe(15);
    expect(getDailyPuzzle('2026-12-29').id).toBe(getDailyPuzzle('2026-12-29').id);

    const eng = new ChemistryEngine();
    // Solve pz_cesium_water with exact parDrops = 2 (2x Cs in aqueous mode)
    const csPz = SYNTHESIS_PUZZLES.find(p => p.id === 'pz_cesium_water')!;
    eng.aqueous = true;
    eng.addElement('Cs');
    eng.addElement('Cs');
    const out = eng.evaluateReactions(false)!;
    expect(out.record.id).toBe('cs_h2o');
    expect(
      csPz.isSolved({
        lastReactionId: out.record.id,
        molecules: eng.molecules,
        aqueous: eng.aqueous,
        temp: eng.temp,
        catalyst: eng.catalyst,
        pH: eng.computePH()
      })
    ).toBe(true);
    // H2 is allowed byproduct so unreactedRawCount is 0 -> 3 stars!
    const allowed = new Set(csPz.allowedRawByproducts ?? []);
    const unreacted = eng.molecules.filter(m => m.isRawElement && (!m.rawEl || !allowed.has(m.rawEl))).length;
    expect(unreacted).toBe(0);
  });

  it('unlocks achievement badges when gameplay milestones are met', async () => {
    const { ACHIEVEMENTS } = await import('../src/engine/gameSystem');
    const ctx = {
      discoveredIds: new Set(['xe_f', 'alloy_Cu_Sn', 'alloy_Cu_Zn', 'alloy_Cr_Fe', 'hcl_naoh']),
      maxCombo: 3,
      puzzleStars: { pz_water: 3 },
      bestRushScore: 450,
      dailyStreak: 2,
      hasCubicCrystal: true,
      experiencedAcid: true,
      experiencedBase: true,
      hasChainReaction: true
    };
    const unlockedIds = ACHIEVEMENTS.filter(a => a.check(ctx)).map(a => a.id);
    expect(unlockedIds).toContain('ach_first_spark');
    expect(unlockedIds).toContain('ach_rule_breaker');
    expect(unlockedIds).toContain('ach_perfect_yield');
    expect(unlockedIds).toContain('ach_combo_3');
    expect(unlockedIds).toContain('ach_metallurgist');
    expect(unlockedIds).toContain('ach_ph_virtuoso');
    expect(unlockedIds).toContain('ach_speed_rush');
  });
});
