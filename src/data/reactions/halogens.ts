import { ReactionDef } from '../../types/chemistry';
import { ELEMENTS } from '../elements';
import {
  makeAcetylene,
  makeAlkaliHydroxide,
  makeBent3,
  makeCarbonicAcid,
  makeDiatomic,
  makeDihydroxide,
  makeIonicLattice,
  makeLinear3,
  makeOctahedral7,
  makeP4O10,
  makeP4O6,
  makePeroxide,
  makePyramidal4,
  makeSeesaw5,
  makeSesquioxide,
  makeSquarePlanar5,
  makeSuperoxide,
  makeTetrahedral5,
  makeTrigonalPlanar4
} from '../geometries';

export const HALOGEN_REACTIONS: ReactionDef[] = [
  {
    id: 'na_cl',
    priority: 84,
    domain: 'halogen',
    titleKo: '나트륨과 염소의 이온 결정화 (소금 NaCl)',
    titleEn: 'Sodium + Chlorine Ionic Salt Lattice (NaCl)',
    categoryKo: '격렬한 산화·환원 · 결정화',
    categoryEn: 'Ionic Crystallization',
    equation: '2Na(s) + Cl₂(g) → 2NaCl(s)',
    elements: ['Na', 'Cl'],
    minTemp: 25,
    activationEa: 30,
    enthalpyNum: -822.2,
    enthalpy: '-822.2 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온결합 (전자 완전 이동)',
    bondTypeEn: 'Ionic Bond (Electron Transfer)',
    geometryKo: '면심 입방(FCC) 정육면체 격자',
    geometryEn: 'Face-Centered Cubic Lattice',
    vfx: { type: 'crystal', color1: '#facc15', color2: '#fef08a', flashColor: '#eab308', intensity: 1.5, shake: 10, transferElectron: true },
    explainKo: '나트륨이 전자 1개를 염소에 넘겨 Na⁺와 Cl⁻가 되며, 황색 불꽃과 함께 정전기적 인력으로 정육면체 소금 결정 격자를 조립합니다.',
    explainEn: 'Sodium transfers its 3s¹ electron to chlorine in a bright yellow flame, snapping Na⁺ and Cl⁻ into a cubic salt crystal.',
    realWorldKo: '폭발성 금속과 유독 기체가 결합해 생명 유지에 필수적인 소금이 되는 대표적인 화학 결합의 기적입니다.',
    realWorldEn: 'An explosive metal and toxic gas combine into essential table salt.',
    nextStepKo: 'Na와 Cl을 더 추가하면 8개 이온이 모인 3D 정육면체(×4 결정)로 자동 성장합니다!',
    nextStepEn: 'Add more Na and Cl to watch smaller pairs self-assemble into an 8-ion 3D cube!',
    buildProducts: (counts) => {
      const pairs = Math.min(counts.Na, counts.Cl);
      if (pairs <= 0) return null;
      const out = [];
      let rem = pairs;
      while (rem > 0) {
        const chunk = rem >= 4 ? 4 : (rem >= 2 ? 2 : 1);
        out.push({
          formula: chunk > 1 ? `NaCl (×${chunk})` : 'NaCl',
          baseFormula: 'NaCl',
          nameKo: '염화나트륨 (소금)',
          nameEn: 'Sodium Chloride',
          isCrystal: true,
          crystalPairs: chunk,
          crystalCat: 'Na',
          crystalAn: 'Cl',
          pHContribution: 0,
          ...makeIonicLattice('Na', 'Cl', '+', '−', chunk, 282)
        });
        rem -= chunk;
      }
      return { products: out, used: { Na: pairs, Cl: pairs } };
    }
  },
  {
    id: 'k_cl',
    priority: 84,
    domain: 'halogen',
    titleKo: '칼륨과 염소의 이온 결합 (염화칼륨)',
    titleEn: 'Potassium Chloride Synthesis (KCl)',
    categoryKo: '격렬한 이온 결정화',
    categoryEn: 'Ionic Crystallization',
    equation: '2K(s) + Cl₂(g) → 2KCl(s)',
    elements: ['K', 'Cl'],
    minTemp: 25,
    activationEa: 22,
    enthalpyNum: -873.0,
    enthalpy: '-873.0 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온결합',
    bondTypeEn: 'Ionic Bond',
    geometryKo: '입방 이온 결정 격자',
    geometryEn: 'Cubic Ionic Lattice',
    vfx: { type: 'crystal', color1: '#e879f9', color2: '#f5d0fe', flashColor: '#d946ef', intensity: 1.6, shake: 11, transferElectron: true },
    explainKo: '칼륨이 전자를 염소에 넘겨주며 라일락 보랏빛 불꽃과 함께 KCl 결정 격자를 생성합니다.',
    explainEn: 'Potassium transfers electrons to chlorine in a lilac flash, forming cubic KCl crystals.',
    realWorldKo: '저나트륨 소금, 식물 칼륨 비료, 의료용 전해질에 사용됩니다.',
    realWorldEn: 'Used in low-sodium salt substitutes, agricultural fertilizer, and medical electrolytes.',
    buildProducts: (counts) => {
      const pairs = Math.min(counts.K, counts.Cl);
      const chunk = pairs >= 4 ? 4 : (pairs >= 2 ? 2 : 1);
      return {
        products: [{ formula: chunk > 1 ? `KCl (×${chunk})` : 'KCl', baseFormula: 'KCl', nameKo: '염화칼륨', nameEn: 'Potassium Chloride', isCrystal: true, crystalPairs: chunk, crystalCat: 'K', crystalAn: 'Cl', pHContribution: 0, ...makeIonicLattice('K', 'Cl', '+', '−', chunk, 314) }],
        used: { K: chunk, Cl: chunk }
      };
    }
  },
  {
    id: 'li_cl',
    priority: 84,
    domain: 'halogen',
    titleKo: '리튬과 염소의 이온 결합 (염화리튬)',
    titleEn: 'Lithium Chloride Synthesis (LiCl)',
    categoryKo: '이온 결정화 반응',
    categoryEn: 'Ionic Crystallization',
    equation: '2Li(s) + Cl₂(g) → 2LiCl(s)',
    elements: ['Li', 'Cl'],
    minTemp: 25,
    activationEa: 28,
    enthalpyNum: -817.2,
    enthalpy: '-817.2 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온결합',
    bondTypeEn: 'Ionic Bond',
    geometryKo: '입방 이온 결정 격자',
    geometryEn: 'Cubic Ionic Lattice',
    vfx: { type: 'crystal', color1: '#f43f5e', color2: '#fda4af', flashColor: '#e11d48', intensity: 1.4, shake: 9, transferElectron: true },
    explainKo: '리튬이 진홍색 불꽃과 함께 염소와 결합해 흡습성 결정 LiCl을 형성합니다.',
    explainEn: 'Lithium burns crimson in chlorine gas to assemble cubic LiCl crystals.',
    realWorldKo: '진홍색 불꽃놀이 색소와 산업용 제습제·전해질에 쓰입니다.',
    realWorldEn: 'Used for crimson pyrotechnics, desiccants, and battery salt baths.',
    buildProducts: (counts) => {
      const pairs = Math.min(counts.Li, counts.Cl);
      const chunk = pairs >= 4 ? 4 : (pairs >= 2 ? 2 : 1);
      return {
        products: [{ formula: chunk > 1 ? `LiCl (×${chunk})` : 'LiCl', baseFormula: 'LiCl', nameKo: '염화리튬', nameEn: 'Lithium Chloride', isCrystal: true, crystalPairs: chunk, crystalCat: 'Li', crystalAn: 'Cl', pHContribution: 0, ...makeIonicLattice('Li', 'Cl', '+', '−', chunk, 257) }],
        used: { Li: chunk, Cl: chunk }
      };
    }
  },
  {
    id: 'cu_cl',
    priority: 80,
    domain: 'halogen',
    titleKo: '구리와 염소의 청록 불꽃 반응 (CuCl₂)',
    titleEn: 'Copper(II) Chloride Synthesis (CuCl₂)',
    categoryKo: '전이금속 할로젠화',
    categoryEn: 'Halogenation',
    equation: 'Cu(s) + Cl₂(g) → CuCl₂(s)',
    elements: ['Cu', 'Cl'],
    minTemp: 200,
    activationEa: 95,
    enthalpyNum: -220.1,
    enthalpy: '-220.1 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '배위 이온결합',
    bondTypeEn: 'Coordination Ionic',
    geometryKo: '직선형 Cl-Cu-Cl',
    geometryEn: 'Linear Cl–Cu–Cl',
    vfx: { type: 'flame', color1: '#06b6d4', color2: '#34d399', flashColor: '#06b6d4', intensity: 1.5, shake: 6 },
    explainKo: '구리가 염소와 결합해 선명한 청록색 불꽃을 내뿜으며 염화구리(II)를 만듭니다.',
    explainEn: 'Copper combines with chlorine in an intense blue-green flame to yield CuCl₂.',
    realWorldKo: '생성된 CuCl₂를 수용액 모드로 바꾼 뒤 철(Fe)을 넣으면 철이 구리를 밀어내는 금속 치환 반응이 일어납니다!',
    realWorldEn: 'Switch to Aqueous mode and drop Fe into CuCl₂ to observe iron displacing metallic copper!',
    buildProducts: (counts) => {
      if (counts.Cl < 2) return null;
      return { products: [{ formula: 'CuCl₂', baseFormula: 'CuCl2', nameKo: '염화구리(II)', nameEn: 'Copper(II) Chloride', pHContribution: 0, ...makeLinear3('Cu', 'Cl', 1, 1.32, 'ionic', '²⁺', '−', 226) }], used: { Cu: 1, Cl: 2 } };
    }
  },
  {
    id: 'h_cl',
    priority: 82,
    domain: 'halogen',
    titleKo: '수소와 염소의 합성 (염화수소 · 강산 HCl)',
    titleEn: 'Hydrogen Chloride Synthesis (Strong Acid HCl)',
    categoryKo: '할로젠 연쇄 반응',
    categoryEn: 'Halogen Chain Reaction',
    equation: 'H₂(g) + Cl₂(g) → 2HCl(g)',
    elements: ['H', 'Cl'],
    minTemp: 250,
    activationEa: 120,
    enthalpyNum: -184.6,
    enthalpy: '-184.6 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '극성 공유결합',
    bondTypeEn: 'Polar Covalent',
    geometryKo: '직선형 (180°)',
    geometryEn: 'Linear (180°)',
    vfx: { type: 'explosion', color1: '#bef264', color2: '#e0f2fe', flashColor: '#84cc16', intensity: 1.3, shake: 8 },
    explainKo: '스파크로 Cl-Cl 결합이 깨지며 강한 극성을 띤 염화수소(HCl)가 폭발적으로 생성됩니다. 수용액 모드에서는 강산(염산)이 되어 pH를 급격히 낮춥니다!',
    explainEn: 'Spark triggers a chain reaction forming polar HCl gas—which ionizes into strong hydrochloric acid in Aqueous mode.',
    realWorldKo: '수용액에서 강염기(NaOH, KOH)를 만나면 완벽 중화되고, 아연(Zn)·마그네슘(Mg)을 만나면 수소 기포를 냅니다.',
    realWorldEn: 'Neutralizes NaOH/KOH into salt water and dissolves Zn/Mg with vigorous H₂ bubbling.',
    nextStepKo: '수용액 모드에서 NaOH(Na 투입) 또는 Zn/Mg를 추가해 중화·치환 반응을 이어가 보세요!',
    nextStepEn: 'In Aqueous mode, add Na (forms NaOH) or Zn/Mg to chain into neutralization or H₂ evolution!',
    buildProducts: (counts) => {
      const n = Math.min(counts.H, counts.Cl);
      const out = [];
      for (let i = 0; i < n; i++) out.push({ formula: 'HCl', baseFormula: 'HCl', nameKo: '염화수소 (염산)', nameEn: 'Hydrogen Chloride', pHContribution: -3.5, ...makeDiatomic('H', 'Cl', 1, 'covalent', 'δ+', 'δ−', 1.16, 127) });
      return { products: out, used: { H: n, Cl: n } };
    }
  },
  {
    id: 'h_f',
    priority: 86,
    domain: 'halogen',
    titleKo: '수소와 플루오린의 즉각 폭발 (HF)',
    titleEn: 'Spontaneous H₂ + F₂ Detonation (HF)',
    categoryKo: '초강력 자발 폭발',
    categoryEn: 'Spontaneous Explosion',
    equation: 'H₂(g) + F₂(g) → 2HF(g)',
    elements: ['H', 'F'],
    minTemp: 25,
    activationEa: 15,
    enthalpyNum: -546.6,
    enthalpy: '-546.6 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '초강극성 공유결합',
    bondTypeEn: 'Strongly Polar Covalent',
    geometryKo: '직선형 (강한 수소결합)',
    geometryEn: 'Linear (Strong H-Bonding)',
    vfx: { type: 'explosion', color1: '#a3e635', color2: '#ffffff', flashColor: '#bef264', intensity: 1.9, shake: 15 },
    explainKo: '최강 산화제 플루오린은 상온 암실에서도 수소와 만나자마자 폭발하며 HF를 생성합니다.',
    explainEn: 'Fluorine detonates instantaneously with hydrogen even in total darkness at room temperature.',
    realWorldKo: '반도체 실리콘 웨이퍼의 산화막(SiO₂)을 정밀 식각하는 핵심 공정 약품입니다.',
    realWorldEn: 'Essential for precision etching of silicon dioxide layers in semiconductor fabs.',
    buildProducts: (counts) => {
      const n = Math.min(counts.H, counts.F);
      const out = [];
      for (let i = 0; i < n; i++) out.push({ formula: 'HF', baseFormula: 'HF', nameKo: '플루오린화수소', nameEn: 'Hydrogen Fluoride', pHContribution: -2.4, ...makeDiatomic('H', 'F', 1, 'covalent', 'δ+', 'δ−', 1.05, 92) });
      return { products: out, used: { H: n, F: n } };
    }
  },
  {
    id: 'h_br',
    priority: 79,
    domain: 'halogen',
    titleKo: '수소와 브로민의 합성 (브로민화수소 HBr)',
    titleEn: 'Hydrogen Bromide Synthesis (HBr)',
    categoryKo: '할로젠 공유결합',
    categoryEn: 'Halogen Synthesis',
    equation: 'H₂(g) + Br₂(l) → 2HBr(g)',
    elements: ['H', 'Br'],
    minTemp: 300,
    activationEa: 145,
    enthalpyNum: -72.8,
    enthalpy: '-72.8 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '극성 공유결합',
    bondTypeEn: 'Polar Covalent',
    geometryKo: '직선형 (180°)',
    geometryEn: 'Linear (180°)',
    vfx: { type: 'gas', color1: '#991b1b', color2: '#f87171', flashColor: '#dc2626', intensity: 1.1, shake: 4 },
    explainKo: '적갈색 액체 브로민이 고온에서 수소와 반응해 강산인 브로민화수소(HBr)를 만듭니다.',
    explainEn: 'Deep red-brown bromine reacts with heated H₂ to form strong acid HBr.',
    realWorldKo: '유기 합성 및 의약품·난연제 중간체 제조에 널리 사용됩니다.',
    realWorldEn: 'Widely used in organic bromination and pharmaceutical synthesis.',
    buildProducts: (counts) => {
      const n = Math.min(counts.H, counts.Br);
      const out = [];
      for (let i = 0; i < n; i++) out.push({ formula: 'HBr', baseFormula: 'HBr', nameKo: '브로민화수소', nameEn: 'Hydrogen Bromide', pHContribution: -3.2, ...makeDiatomic('H', 'Br', 1, 'covalent', 'δ+', 'δ−', 1.24, 141) });
      return { products: out, used: { H: n, Br: n } };
    }
  },
  {
    id: 's_f',
    priority: 82,
    domain: 'halogen',
    titleKo: '육플루오린화황 합성 (완벽한 정팔면체 SF₆)',
    titleEn: 'Sulfur Hexafluoride (Octahedral SF₆)',
    categoryKo: '초원자가 공유결합',
    categoryEn: 'Hypervalent Covalent',
    equation: 'S(s) + 3F₂(g) → SF₆(g)',
    elements: ['S', 'F'],
    minTemp: 25,
    activationEa: 35,
    enthalpyNum: -1220.5,
    enthalpy: '-1220.5 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '초원자가 공유결합 (sp³d²)',
    bondTypeEn: 'Hypervalent Covalent (sp³d²)',
    geometryKo: '정팔면체 (결합각 90°)',
    geometryEn: 'Octahedral (90°)',
    vfx: { type: 'crystal', color1: '#bef264', color2: '#facc15', flashColor: '#a3e635', intensity: 1.4, shake: 7 },
    explainKo: '황 원자를 플루오린 6개가 ±x, ±y, ±z 6방향으로 완벽하게 감싸 정팔면체 SF₆ 기체를 형성합니다.',
    explainEn: 'Six fluorine atoms surround sulfur along all six Cartesian axes to form ultra-stable octahedral SF₆.',
    realWorldKo: '공기보다 5배 무거운 초고압 전력 차단기 절연 가스로, 들이마시면 목소리가 낮아지는 시연으로 유명합니다.',
    realWorldEn: 'Five times denser than air; used in high-voltage switchgear insulation.',
    buildProducts: (counts) => {
      if (counts.F >= 6) return { products: [{ formula: 'SF₆', baseFormula: 'SF6', nameKo: '육플루오린화황', nameEn: 'Sulfur Hexafluoride', pHContribution: 0, ...makeOctahedral7('S', 'F', 1.36, 156) }], used: { S: 1, F: 6 } };
      if (counts.F >= 4) {
        return {
          overrideId: 's_f4',
          overrideTitleKo: '사플루오린화황 합성 (시소형 SF₄)',
          overrideTitleEn: 'Sulfur Tetrafluoride (Seesaw SF₄)',
          overrideEquation: 'S(s) + 2F₂(g) → SF₄(g)',
          overrideEnthalpy: '-763.2 kJ/mol',
          overrideEnthalpyNum: -763.2,
          overrideGeometryKo: '시소형 (축 173° · 적도 101.6°, 극성)',
          overrideGeometryEn: 'Seesaw (173° axial / 101.6° eq., Polar)',
          overrideExplainKo: '황의 비공유 전자쌍 1개(AX₄E)가 플루오린 결합쌍을 밀어내어 비대칭 극성 시소형(Seesaw, C₂ᵥ) SF₄ 분자가 형성됩니다.',
          overrideExplainEn: 'One lone pair on sulfur (AX₄E) pushes the four S–F bonds into a polar C₂ᵥ seesaw geometry.',
          products: [{ formula: 'SF₄', baseFormula: 'SF4', nameKo: '사플루오린화황', nameEn: 'Sulfur Tetrafluoride', pHContribution: 0, ...makeSeesaw5('S', 'F', 1.34, 160) }],
          used: { S: 1, F: 4 }
        };
      }
      if (counts.F >= 2) {
        return {
          overrideId: 's_f2',
          overrideTitleKo: '이플루오린화황 합성 (굽은형 SF₂)',
          overrideTitleEn: 'Sulfur Difluoride (Bent SF₂)',
          overrideEquation: 'S(s) + F₂(g) → SF₂(g)',
          overrideEnthalpy: '-296.6 kJ/mol',
          overrideEnthalpyNum: -296.6,
          overrideGeometryKo: '굽은형 (결합각 98°, 극성)',
          overrideGeometryEn: 'Bent (98°, Polar)',
          overrideExplainKo: '황의 비공유 전자쌍 2개 때문에 플루오린과 98° 굽은형 극성 분자 SF₂를 이룹니다.',
          overrideExplainEn: 'Two lone pairs on sulfur compress the F–S–F bond angle to a polar 98° bent shape.',
          products: [{ formula: 'SF₂', baseFormula: 'SF2', nameKo: '이플루오린화황', nameEn: 'Sulfur Difluoride', pHContribution: 0, ...makeBent3('S', 'F', 98, 1, 1.24, 'covalent', '', '', 159) }],
          used: { S: 1, F: 2 }
        };
      }
      return null;
    }
  },
  {
    id: 'al_br',
    priority: 81,
    domain: 'halogen',
    titleKo: '알루미늄과 브로민의 불꽃 폭주 반응',
    titleEn: 'Aluminum + Liquid Bromine Flame Burst',
    categoryKo: '자발적 할로젠화 발열',
    categoryEn: 'Spontaneous Halogenation',
    equation: '2Al(s) + 3Br₂(l) → 2AlBr₃(s)',
    elements: ['Al', 'Br'],
    minTemp: 25,
    activationEa: 30,
    enthalpyNum: -1054.4,
    enthalpy: '-1054.4 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '공유성 할로젠화물',
    bondTypeEn: 'Covalent Halide',
    geometryKo: '삼각 평면형 AlBr₃ (고체는 Al₂Br₆ 이합체)',
    geometryEn: 'Trigonal Planar AlBr₃ (Al₂Br₆ solid)',
    vfx: { type: 'explosion', color1: '#ef4444', color2: '#fde047', flashColor: '#f97316', intensity: 1.6, shake: 10 },
    explainKo: '알루미늄 호일을 액체 브로민에 떨어뜨리면 보호 산화막이 뚫리는 순간 주황색 스파크와 갈색 연기를 뿜으며 격렬하게 연소합니다.',
    explainEn: 'Once bromine breaches aluminum’s oxide skin, the metal erupts in incandescent sparks and dense reddish fumes.',
    realWorldKo: '화학 시연에서 가장 극적인 상온 자발 발화 실험 중 하나입니다.',
    realWorldEn: 'One of chemistry’s most dramatic room-temperature spontaneous combustion demonstrations.',
    buildProducts: (counts) => {
      if (counts.Al < 1 || counts.Br < 3) return null;
      return { products: [{ formula: 'AlBr₃', baseFormula: 'AlBr3', nameKo: '브로민화알루미늄', nameEn: 'Aluminum Bromide', pHContribution: 0, ...makeTrigonalPlanar4('Al', 'Br', 1.36, 1, 'covalent', '', '', 227) }], used: { Al: 1, Br: 3 } };
    }
  },
  {
    id: 'metal_f',
    priority: 74,
    domain: 'halogen',
    titleKo: '금속과 플루오린의 자발 불화 반응',
    titleEn: 'Spontaneous Metal Fluorination',
    categoryKo: '초강력 할로젠 폭발',
    categoryEn: 'Spontaneous Fluorination',
    equation: 'M + F₂ → MFₙ',
    dynamicMatch: (counts) => {
      if (!counts.F) return null;
      for (const m of ['Cs', 'K', 'Na', 'Li', 'Ba', 'Ca', 'Mg', 'Al', 'Fe', 'Cu', 'Zn', 'Si']) {
        if (counts[m]) return m;
      }
      return null;
    },
    minTemp: 25,
    activationEa: 20,
    enthalpyNum: -1147.2,
    enthalpy: '-1147.2 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '초강력 이온/공유 불화결합',
    bondTypeEn: 'Strong Fluoride Bond',
    geometryKo: '불화물 결정 / 사면체',
    geometryEn: 'Fluoride Lattice / Tetrahedral',
    vfx: { type: 'explosion', color1: '#bef264', color2: '#fef08a', flashColor: '#a3e635', intensity: 1.6, shake: 11, transferElectron: true },
    explainKo: '최강의 산화제 플루오린(F₂)이 원소와 만나자마자 즉각 반응해 초안정 불화물을 형성합니다.',
    explainEn: 'Elemental fluorine instantaneously oxidizes the partner element into an ultra-stable fluoride.',
    realWorldKo: 'NaF는 충치 예방 불소 성분이며, CaF₂는 자외선에 형광빛을 내는 보석 "형석(Fluorite)"입니다.',
    realWorldEn: 'NaF prevents tooth decay; CaF₂ is fluorescent gemstone fluorite.',
    buildDynamic: (m, counts) => {
      const DH_F: Record<string, number> = {
        Si: -1615.0, Cs: -1107.0, K: -1134.6, Na: -1147.2, Li: -1232.0,
        Ba: -1207.1, Ca: -1228.0, Mg: -1124.2, Cu: -542.7, Zn: -764.4,
        Al: -3020.8, Fe: -2084.0
      };
      const dh = DH_F[m] ?? -1147.2;
      if (m === 'Si') {
        if (counts.F < 4) return null;
        return {
          overrideId: 'f_si',
          overrideTitleKo: '규소와 플루오린의 반응 (정사면체 SiF₄)',
          overrideTitleEn: 'Silicon Tetrafluoride (SiF₄)',
          overrideEquation: 'Si(s) + 2F₂(g) → SiF₄(g)',
          overrideEnthalpy: `${dh} kJ/mol`,
          overrideEnthalpyNum: dh,
          overrideGeometryKo: '정사면체 (109.5°, 무극성)',
          overrideGeometryEn: 'Tetrahedral (109.5°, Nonpolar)',
          products: [{ formula: 'SiF₄', baseFormula: 'SiF4', nameKo: '사플루오린화규소', nameEn: 'Silicon Tetrafluoride', pHContribution: 0, ...makeTetrahedral5('Si', 'F', 1.32, 155) }],
          used: { Si: 1, F: 4 }
        };
      }
      if (['Ba', 'Ca', 'Mg', 'Cu', 'Zn'].includes(m)) {
        if (counts.F < 2) return null;
        return {
          overrideId: `f_${m.toLowerCase()}`,
          overrideTitleKo: `${ELEMENTS[m].ko}과 플루오린의 반응 (${m}F₂)`,
          overrideTitleEn: `${ELEMENTS[m].en} Fluoride (${m}F₂)`,
          overrideEquation: `${m}(s) + F₂(g) → ${m}F₂(s)`,
          overrideEnthalpy: `${dh} kJ/mol`,
          overrideEnthalpyNum: dh,
          products: [{ formula: `${m}F₂`, baseFormula: `${m}F2`, nameKo: `플루오린화${ELEMENTS[m].ko}`, nameEn: `${ELEMENTS[m].en} Fluoride`, pHContribution: 0, ...makeLinear3(m, 'F', 1, 1.3, 'ionic', '²⁺', '−', 200) }],
          used: { [m]: 1, F: 2 }
        };
      }
      if (['Al', 'Fe'].includes(m)) {
        if (counts.F < 3) return null;
        return {
          overrideId: `f_${m.toLowerCase()}`,
          overrideTitleKo: `${ELEMENTS[m].ko}과 플루오린의 반응 (${m}F₃)`,
          overrideTitleEn: `${ELEMENTS[m].en}(III) Fluoride (${m}F₃)`,
          overrideEquation: `2${m}(s) + 3F₂(g) → 2${m}F₃(s)`,
          overrideEnthalpy: `${dh} kJ/mol`,
          overrideEnthalpyNum: dh,
          products: [{ formula: `${m}F₃`, baseFormula: `${m}F3`, nameKo: `플루오린화${ELEMENTS[m].ko}(III)`, nameEn: `${ELEMENTS[m].en}(III) Fluoride`, pHContribution: 0, ...makeTrigonalPlanar4(m, 'F', 1.32, 1, 'ionic', '³⁺', '−', 175) }],
          used: { [m]: 1, F: 3 }
        };
      }
      const chunk = Math.min(counts[m], counts.F) >= 2 ? 2 : 1;
      return {
        overrideId: `f_${m.toLowerCase()}`,
        overrideTitleKo: `${ELEMENTS[m].ko}과 플루오린의 즉각 반응 (${m}F)`,
        overrideTitleEn: `${ELEMENTS[m].en} Fluoride (${m}F)`,
        overrideEquation: `2${m}(s) + F₂(g) → 2${m}F(s)`,
        overrideEnthalpy: `${dh} kJ/mol`,
        overrideEnthalpyNum: dh,
        products: [{ formula: chunk > 1 ? `${m}F (×${chunk})` : `${m}F`, baseFormula: `${m}F`, nameKo: `플루오린화${ELEMENTS[m].ko}`, nameEn: `${ELEMENTS[m].en} Fluoride`, isCrystal: true, crystalPairs: chunk, crystalCat: m, crystalAn: 'F', pHContribution: 0, ...makeIonicLattice(m, 'F', '+', '−', chunk, 231) }],
        used: { [m]: chunk, F: chunk }
      };
    }
  },
  {
    id: 'metal_cl',
    priority: 72,
    domain: 'halogen',
    titleKo: '금속과 염소의 염화물 합성',
    titleEn: 'Metal Chloride Synthesis',
    categoryKo: '금속 할로젠화 반응',
    categoryEn: 'Metal Chlorination',
    equation: 'M + Cl₂ → MClₙ',
    dynamicMatch: (counts) => {
      if (!counts.Cl) return null;
      for (const m of ['Cs', 'Ba', 'Ca', 'Mg', 'Al', 'Fe', 'Zn', 'Ag', 'Sn', 'Pb']) {
        if (counts[m]) return m;
      }
      return null;
    },
    minTemp: 150,
    activationEa: 90,
    enthalpyNum: -641.3,
    enthalpy: '-641.3 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온결합 염화물',
    bondTypeEn: 'Ionic Chloride',
    geometryKo: '금속 염화물 결정',
    geometryEn: 'Metal Chloride Unit',
    vfx: { type: 'crystal', color1: '#4ade80', color2: '#f8fafc', flashColor: '#86efac', intensity: 1.3, shake: 6, transferElectron: true },
    explainKo: '금속 원자가 염소 기체에 전자를 넘겨주어 안정한 금속 염화물(염) 결정을 형성합니다.',
    explainEn: 'Metal atoms donate electrons to chlorine gas, assembling stable chloride salt units.',
    realWorldKo: 'CaCl₂(제설제·제습제), MgCl₂(두부 간수), FeCl₃(PCB 회로 식각액), AlCl₃(유기 촉매) 등 실생활 곳곳에 쓰입니다.',
    realWorldEn: 'Includes road de-icer CaCl₂, tofu coagulant MgCl₂, PCB etchant FeCl₃, and catalyst AlCl₃.',
    buildDynamic: (m, counts) => {
      const DH_CL: Record<string, number> = {
        Cs: -885.6, Ag: -254.0, Ba: -858.6, Ca: -795.8, Mg: -641.3,
        Zn: -415.1, Sn: -325.1, Pb: -359.4, Fe2: -341.8, Fe3: -798.8, Al: -1408.4
      };
      if (['Cs', 'Ag'].includes(m)) {
        const dh = DH_CL[m];
        const chunk = Math.min(counts[m], counts.Cl) >= 2 ? 2 : 1;
        return {
          overrideId: `cl_${m.toLowerCase()}`,
          overrideTitleKo: `${ELEMENTS[m].ko}과 염소의 결합 (${m}Cl)`,
          overrideTitleEn: `${ELEMENTS[m].en} Chloride (${m}Cl)`,
          overrideEquation: `2${m}(s) + Cl₂(g) → 2${m}Cl(s)`,
          overrideEnthalpy: `${dh} kJ/mol`,
          overrideEnthalpyNum: dh,
          products: [{ formula: chunk > 1 ? `${m}Cl (×${chunk})` : `${m}Cl`, baseFormula: `${m}Cl`, nameKo: `염화${ELEMENTS[m].ko}`, nameEn: `${ELEMENTS[m].en} Chloride`, isCrystal: true, crystalPairs: chunk, crystalCat: m, crystalAn: 'Cl', pHContribution: 0, ...makeIonicLattice(m, 'Cl', '+', '−', chunk, 290) }],
          used: { [m]: chunk, Cl: chunk }
        };
      }
      if (m === 'Al') {
        if (counts.Cl < 3) return null;
        return {
          overrideId: 'cl_al',
          overrideTitleKo: '알루미늄과 염소의 할로젠화 (AlCl₃)',
          overrideTitleEn: 'Aluminum(III) Chloride (AlCl₃)',
          overrideEquation: '2Al(s) + 3Cl₂(g) → 2AlCl₃(s)',
          overrideEnthalpy: `${DH_CL.Al} kJ/mol`,
          overrideEnthalpyNum: DH_CL.Al,
          products: [{ formula: 'AlCl₃', baseFormula: 'AlCl3', nameKo: '염화알루미늄(III)', nameEn: 'Aluminum(III) Chloride', pHContribution: 0, ...makeTrigonalPlanar4('Al', 'Cl', 1.34, 1, 'covalent', '', '', 206) }],
          used: { Al: 1, Cl: 3 } as Record<string, number>
        };
      }
      if (m === 'Fe' && counts.Cl >= 3) {
        return {
          overrideId: 'cl_fe',
          overrideTitleKo: '철과 염소의 할로젠화 (FeCl₃)',
          overrideTitleEn: 'Iron(III) Chloride (FeCl₃)',
          overrideEquation: '2Fe(s) + 3Cl₂(g) → 2FeCl₃(s)',
          overrideEnthalpy: `${DH_CL.Fe3} kJ/mol`,
          overrideEnthalpyNum: DH_CL.Fe3,
          products: [{ formula: 'FeCl₃', baseFormula: 'FeCl3', nameKo: '염화철(III)', nameEn: 'Iron(III) Chloride', pHContribution: 0, ...makeTrigonalPlanar4('Fe', 'Cl', 1.34, 1, 'ionic', '³⁺', '−', 206) }],
          used: { Fe: 1, Cl: 3 } as Record<string, number>
        };
      }
      if (counts.Cl < 2) return null;
      const dh = m === 'Fe' ? DH_CL.Fe2 : (DH_CL[m] ?? -641.3);
      return {
        overrideId: `cl_${m.toLowerCase()}`,
        overrideTitleKo: `${ELEMENTS[m].ko}과 염소의 결합 (${m}Cl₂)`,
        overrideTitleEn: `${ELEMENTS[m].en}${m === 'Fe' ? '(II)' : ''} Chloride (${m}Cl₂)`,
        overrideEquation: `${m}(s) + Cl₂(g) → ${m}Cl₂(s)`,
        overrideEnthalpy: `${dh} kJ/mol`,
        overrideEnthalpyNum: dh,
        products: [{ formula: `${m}Cl₂`, baseFormula: `${m}Cl2`, nameKo: `염화${ELEMENTS[m].ko}${m === 'Fe' ? '(II)' : ''}`, nameEn: `${ELEMENTS[m].en}${m === 'Fe' ? '(II)' : ''} Chloride`, pHContribution: 0, ...makeLinear3(m, 'Cl', 1, 1.34, 'ionic', '²⁺', '−', 225) }],
        used: { [m]: 1, Cl: 2 }
      };
    }
  }
];
