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
