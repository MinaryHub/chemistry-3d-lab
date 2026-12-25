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

export const AQUEOUS_REACTIONS: ReactionDef[] = [
  {
    id: 'hcl_naoh',
    priority: 120,
    domain: 'aqueous',
    titleKo: '산·염기 중화 반응 (염산 + 수산화나트륨)',
    titleEn: 'Acid-Base Neutralization (HCl + NaOH)',
    categoryKo: '수용액 중화 발열 반응',
    categoryEn: 'Aqueous Neutralization',
    equation: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)',
    requiresMolecules: { HCl: 1, NaOH: 1 },
    consumeMolecules: { HCl: 1, NaOH: 1 },
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 15,
    enthalpyNum: -57.3,
    enthalpy: '-57.3 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온결합(NaCl) + 극성 공유결합(H₂O)',
    bondTypeEn: 'Ionic (NaCl) + Polar Covalent (H₂O)',
    geometryKo: 'Na⁺Cl⁻ 이온쌍 + 104.5° 물 분자',
    geometryEn: 'Na⁺Cl⁻ Pair + Bent 104.5° H₂O',
    vfx: { type: 'bubbles', color1: '#22c55e', color2: '#38bdf8', flashColor: '#22c55e', intensity: 1.1, shake: 4 },
    explainKo: '강산(HCl)의 수소 이온(H⁺)과 강염기(NaOH)의 수산화 이온(OH⁻)이 만나 중화열(-57.3 kJ/mol)을 내며 순수한 물(H₂O)과 소금(NaCl)이 됩니다. 수용액의 pH가 중성(7.0)으로 돌아옵니다!',
    explainEn: 'H⁺ from strong acid HCl combines with OH⁻ from NaOH to form neutral water and NaCl, releasing 57.3 kJ/mol of neutralization heat and bringing solution pH toward 7.0.',
    realWorldKo: '위산 과다 시 제산제를 먹거나, 산성화된 토양에 석회를 뿌려 중화하는 원리와 같습니다.',
    realWorldEn: 'The same ionic neutralization relieves acid reflux with antacids and balances acidic soils.',
    buildMoleculeProducts: () => [
      { formula: 'NaCl', baseFormula: 'NaCl', nameKo: '염화나트륨 (중화염)', nameEn: 'Sodium Chloride', isCrystal: true, crystalPairs: 1, crystalCat: 'Na', crystalAn: 'Cl', pHContribution: 0, ...makeIonicLattice('Na', 'Cl', '+', '−', 1, 282) },
      { formula: 'H₂O', baseFormula: 'H2O', nameKo: '물', nameEn: 'Water', pHContribution: 0, ...makeBent3('O', 'H', 104.5, 1, 1.12, 'covalent', '', '', 96) }
    ]
  },
  {
    id: 'hcl_koh',
    priority: 120,
    domain: 'aqueous',
    titleKo: '산·염기 중화 반응 (염산 + 수산화칼륨)',
    titleEn: 'Acid-Base Neutralization (HCl + KOH)',
    categoryKo: '수용액 중화 발열 반응',
    categoryEn: 'Aqueous Neutralization',
    equation: 'HCl(aq) + KOH(aq) → KCl(aq) + H₂O(l)',
    requiresMolecules: { HCl: 1, KOH: 1 },
    consumeMolecules: { HCl: 1, KOH: 1 },
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 15,
    enthalpyNum: -57.3,
    enthalpy: '-57.3 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온결합(KCl) + 극성 공유결합(H₂O)',
    bondTypeEn: 'Ionic (KCl) + Polar Covalent (H₂O)',
    geometryKo: 'K⁺Cl⁻ 이온쌍 + 104.5° 물 분자',
    geometryEn: 'K⁺Cl⁻ Pair + Bent H₂O',
    vfx: { type: 'bubbles', color1: '#22c55e', color2: '#d946ef', flashColor: '#22c55e', intensity: 1.1, shake: 4 },
    explainKo: '염산의 H⁺와 수산화칼륨의 OH⁻가 즉시 중화되어 중성 염(KCl)과 물(H₂O)을 만듭니다.',
    explainEn: 'H⁺ and OH⁻ neutralize instantaneously into neutral potassium chloride and water.',
    realWorldKo: '적정(Titration) 실험에서 지시약 색 변화를 통해 산·염기 농도를 정밀 측정하는 핵심 반응입니다.',
    realWorldEn: 'A classic acid-base titration benchmark for determining unknown solution molarity.',
    buildMoleculeProducts: () => [
      { formula: 'KCl', baseFormula: 'KCl', nameKo: '염화칼륨', nameEn: 'Potassium Chloride', isCrystal: true, crystalPairs: 1, crystalCat: 'K', crystalAn: 'Cl', pHContribution: 0, ...makeIonicLattice('K', 'Cl', '+', '−', 1, 314) },
      { formula: 'H₂O', baseFormula: 'H2O', nameKo: '물', nameEn: 'Water', pHContribution: 0, ...makeBent3('O', 'H', 104.5, 1, 1.12, 'covalent', '', '', 96) }
    ]
  },
  {
    id: 'zn_hcl',
    priority: 105,
    domain: 'aqueous',
    titleKo: '아연과 염산의 수소 발생 치환 반응',
    titleEn: 'Zinc + Hydrochloric Acid (H₂ Evolution)',
    categoryKo: '금속-산 치환 반응',
    categoryEn: 'Single Displacement',
    equation: 'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)↑',
    requiresMolecules: { Zn: 1, HCl: 2 },
    consumeMolecules: { Zn: 1, HCl: 2 },
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 42,
    enthalpyNum: -153.9,
    enthalpy: '-153.9 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온결합(ZnCl₂) + 공유결합(H₂)',
    bondTypeEn: 'Ionic (ZnCl₂) + Covalent (H₂)',
    geometryKo: '직선형 ZnCl₂ + H₂ 기포',
    geometryEn: 'Linear ZnCl₂ + H₂ Bubbles',
    vfx: { type: 'bubbles', color1: '#e2e8f0', color2: '#38bdf8', flashColor: '#bae6fd', intensity: 1.0, shake: 3 },
    explainKo: '이온화 경향이 수소보다 큰 아연(Zn)이 염산 수용액 속 2H⁺에 전자 2개를 넘겨주며 Zn²⁺로 녹고, 수소 기체(H₂) 기포가 보글보글 솟아오릅니다.',
    explainEn: 'Zinc reduces 2H⁺ in aqueous hydrochloric acid into rising H₂ gas bubbles while dissolving as ZnCl₂.',
    realWorldKo: '실험실에서 순수한 수소 기체를 안전하게 포집할 때 가장 자주 쓰는 대표 반응입니다.',
    realWorldEn: 'Standard benchtop laboratory method for generating pure hydrogen gas.',
    buildMoleculeProducts: () => [
      { formula: 'ZnCl₂', baseFormula: 'ZnCl2', nameKo: '염화아연', nameEn: 'Zinc Chloride', pHContribution: 0, ...makeLinear3('Zn', 'Cl', 1, 1.32, 'ionic', '²⁺', '−', 205) },
      { formula: 'H₂', baseFormula: 'H2', nameKo: '수소 기체', nameEn: 'Hydrogen Gas', isRawElement: true, rawEl: 'H', pHContribution: 0, ...makeDiatomic('H', 'H', 1, 'covalent', '', '', 0.95, 74) }
    ]
  },
  {
    id: 'mg_hcl',
    priority: 105,
    domain: 'aqueous',
    titleKo: '마그네슘과 염산의 격렬한 수소 기포 반응',
    titleEn: 'Magnesium + Hydrochloric Acid (Rapid H₂)',
    categoryKo: '금속-산 치환 발열 반응',
    categoryEn: 'Single Displacement',
    equation: 'Mg(s) + 2HCl(aq) → MgCl₂(aq) + H₂(g)↑',
    requiresMolecules: { Mg: 1, HCl: 2 },
    consumeMolecules: { Mg: 1, HCl: 2 },
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 28,
    enthalpyNum: -466.8,
    enthalpy: '-466.8 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온결합(MgCl₂) + 공유결합(H₂)',
    bondTypeEn: 'Ionic (MgCl₂) + Covalent (H₂)',
    geometryKo: 'MgCl₂ + 고속 H₂ 기포',
    geometryEn: 'Linear MgCl₂ + H₂ Gas',
    vfx: { type: 'bubbles', color1: '#ffffff', color2: '#7dd3fc', flashColor: '#e0f2fe', intensity: 1.2, shake: 5 },
    explainKo: '반응성이 큰 마그네슘이 염산 수용액과 만나 강한 발열(-466.8 kJ/mol)과 함께 폭발적인 수소 기포를 발생시키며 녹아듭니다.',
    explainEn: 'Reactive magnesium vigorously reduces 2H⁺ in aqueous hydrochloric acid, releasing brisk heat and hydrogen bubbles.',
    realWorldKo: '반응 속도론 수업에서 표면적·농도·온도에 따른 기체 발생 속도를 측정할 때 표준으로 쓰입니다.',
    realWorldEn: 'Classic kinetics experiment for measuring reaction rate versus surface area, concentration, and temperature.',
    buildMoleculeProducts: () => [
      { formula: 'MgCl₂', baseFormula: 'MgCl2', nameKo: '염화마그네슘', nameEn: 'Magnesium Chloride', pHContribution: 0, ...makeLinear3('Mg', 'Cl', 1, 1.32, 'ionic', '²⁺', '−', 218) },
      { formula: 'H₂', baseFormula: 'H2', nameKo: '수소 기체', nameEn: 'Hydrogen Gas', isRawElement: true, rawEl: 'H', pHContribution: 0, ...makeDiatomic('H', 'H', 1, 'covalent', '', '', 0.95, 74) }
    ]
  },
  {
    id: 'fe_cucl2',
    priority: 104,
    domain: 'aqueous',
    titleKo: '철과 염화구리의 금속 치환 (구리 석출)',
    titleEn: 'Iron Displaces Copper from CuCl₂',
    categoryKo: '산화·환원 금속 치환',
    categoryEn: 'Redox Metal Displacement',
    equation: 'Fe(s) + CuCl₂(aq) → FeCl₂(aq) + Cu(s)↓',
    requiresMolecules: { Fe: 1, CuCl2: 1 },
    consumeMolecules: { Fe: 1, CuCl2: 1 },
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 35,
    enthalpyNum: -153.9,
    enthalpy: '-153.9 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '산화·환원 전자 이동',
    bondTypeEn: 'Redox Electron Transfer',
    geometryKo: 'FeCl₂ + 붉은 구리(Cu) 석출',
    geometryEn: 'FeCl₂ + Metallic Cu Precipitate',
    vfx: { type: 'precipitate', color1: '#d97706', color2: '#10b981', flashColor: '#f59e0b', intensity: 1.0, shake: 3, transferElectron: true },
    explainKo: '수용액에서 반응성이 더 큰 철(Fe)이 구리 이온(Cu²⁺)에 전자 2개를 넘겨주어 철은 Fe²⁺로 녹고, 붉은 구리 금속(Cu)이 고체로 석출됩니다.',
    explainEn: 'In aqueous solution, iron oxidizes to Fe²⁺ and transfers two electrons to Cu²⁺, plating out reddish metallic copper.',
    realWorldKo: '금속의 반응성 서열(이온화 경향)을 눈으로 확인하는 대표 산화·환원 실험입니다.',
    realWorldEn: 'Visual proof of the electrochemical activity series (Fe > Cu).',
    buildMoleculeProducts: () => [
      { formula: 'FeCl₂', baseFormula: 'FeCl2', nameKo: '염화철(II)', nameEn: 'Iron(II) Chloride', pHContribution: 0, ...makeLinear3('Fe', 'Cl', 1, 1.32, 'ionic', '²⁺', '−', 216) },
      { formula: 'Cu↓', baseFormula: 'Cu', nameKo: '석출 구리', nameEn: 'Precipitated Copper', isPrecipitate: true, precipitateColor: '#d97706', pHContribution: 0, atoms: [{ el: 'Cu', lx: 0, ly: 0, lz: 0, charge: '' }], bonds: [] }
    ]
  },
  {
    id: 'co2_h2o',
    priority: 102,
    domain: 'aqueous',
    titleKo: '이산화탄소의 수화 (탄산 생성 · 약산성화)',
    titleEn: 'Carbonation: CO₂ + H₂O ⇌ H₂CO₃',
    categoryKo: '수용액 산성화 가역 반응',
    categoryEn: 'Aqueous Hydration',
    equation: 'CO₂(g) + H₂O(l) ⇌ H₂CO₃(aq)',
    requiresMolecules: { CO2: 1 },
    consumeMolecules: { CO2: 1 },
    minConsumeMolecules: { CO2: 1 },
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 45,
    enthalpyNum: -20.4,
    enthalpy: '-20.4 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '공유결합 (약산)',
    bondTypeEn: 'Covalent (Weak Acid)',
    geometryKo: '평면 삼각형 탄산 (H₂CO₃)',
    geometryEn: 'Planar Carbonic Acid',
    vfx: { type: 'bubbles', color1: '#facc15', color2: '#bae6fd', flashColor: '#eab308', intensity: 0.8, shake: 2 },
    explainKo: '이산화탄소가 물에 녹아 약산성 탄산(H₂CO₃)을 형성합니다. BTB 지시약이 초록색에서 노란색(약산성 pH ~5.6)으로 변하는 것을 관찰해 보세요!',
    explainEn: 'Dissolved CO₂ hydrates into carbonic acid (H₂CO₃), shifting aqueous pH into mild acidity (pH ~5.6).',
    realWorldKo: '탄산음료의 톡 쏘는 맛과 대기 CO₂ 증가로 인한 해양 산성화 현상의 화학적 원인입니다.',
    realWorldEn: 'Responsible for fizzy carbonated drinks and global ocean acidification.',
    buildMoleculeProducts: () => [
      { formula: 'H₂CO₃', baseFormula: 'H2CO3', nameKo: '탄산', nameEn: 'Carbonic Acid', pHContribution: -1.6, ...makeCarbonicAcid() }
    ]
  },
  {
    id: 'cao_h2o',
    priority: 102,
    domain: 'aqueous',
    titleKo: '생석회 수화 반응 (발열 도시락 · 석회수)',
    titleEn: 'Slaking of Quicklime (CaO + H₂O)',
    categoryKo: '수용액 강발열 염기화',
    categoryEn: 'Exothermic Hydration',
    equation: 'CaO(s) + H₂O(l) → Ca(OH)₂(aq)',
    requiresMolecules: { CaO: 1 },
    consumeMolecules: { CaO: 1 },
    minConsumeMolecules: { CaO: 1 },
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 30,
    enthalpyNum: -65.2,
    enthalpy: '-65.2 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온결합 (강염기 수산화물)',
    bondTypeEn: 'Ionic Hydroxide Base',
    geometryKo: 'Ca(OH)₂ 수산화칼슘',
    geometryEn: 'Calcium Hydroxide',
    vfx: { type: 'bubbles', color1: '#fb923c', color2: '#38bdf8', flashColor: '#f97316', intensity: 1.2, shake: 5 },
    explainKo: '생석회(CaO)가 물과 만나면 뜨거운 증기를 뿜으며 수산화칼슘(소석회/석회수)이 되고 용액을 강한 염기성으로 바꿉니다.',
    explainEn: 'Quicklime reacts briskly with water, releasing substantial heat and producing alkaline limewater Ca(OH)₂.',
    realWorldKo: '줄을 당기면 뜨거워지는 발열 도시락과 건축용 회반죽(모르타르)의 핵심 화학 반응입니다.',
    realWorldEn: 'Powers self-heating meal packs and traditional lime plaster mortar.',
    buildMoleculeProducts: () => [
      { formula: 'Ca(OH)₂', baseFormula: 'Ca(OH)2', nameKo: '수산화칼슘 (석회수)', nameEn: 'Calcium Hydroxide', pHContribution: 2.8, ...makeDihydroxide('Ca') }
    ]
  },
  {
    id: 'pb_i_precip',
    priority: 98,
    domain: 'aqueous',
    titleKo: '황금비 앙금 생성 (아이오딘화납 PbI₂↓)',
    titleEn: 'Golden Rain Precipitation (PbI₂↓)',
    categoryKo: '수용액 앙금 침전 반응',
    categoryEn: 'Aqueous Precipitation',
    equation: 'Pb²⁺(aq) + 2I⁻(aq) → PbI₂(s)↓',
    elements: ['Pb', 'I'],
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 12,
    enthalpyNum: -46.5,
    enthalpy: '-46.5 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '층상 이온 결정 (난용성)',
    bondTypeEn: 'Layered Ionic Precipitate',
    geometryKo: '육방 판상 황금 결정 (PbI₂↓)',
    geometryEn: 'Hexagonal Golden Platelets',
    vfx: { type: 'precipitate', color1: '#facc15', color2: '#fef08a', flashColor: '#eab308', intensity: 1.4, shake: 4 },
    explainKo: '수용액 이온 상태(예: Pb(NO₃)₂ + 2KI)에서 납 이온(Pb²⁺)과 아이오딘화 이온(2I⁻)이 만나면 용해도가 극히 낮은 반짝이는 황금색 육각 판상 결정(PbI₂↓)이 눈처럼 바닥으로 가라앉습니다!',
    explainEn: 'Modeling dissolved aqueous ions (e.g., Pb(NO₃)₂ + 2KI), Pb²⁺ and 2I⁻ precipitate instantly as shimmering hexagonal golden platelets of lead(II) iodide.',
    realWorldKo: '화학에서 가장 아름다운 시연 실험 중 하나인 "황금비(Golden Rain)" 반응이며, 고에너지 X선·감마선 검출기 소재로도 연구됩니다.',
    realWorldEn: 'Famous "Golden Rain" demonstration and used in high-energy X-ray/gamma-ray crystal detectors.',
    buildProducts: (counts) => {
      if (counts.Pb < 1 || counts.I < 2) return null;
      return {
        products: [{ formula: 'PbI₂↓', baseFormula: 'PbI2', nameKo: '아이오딘화납 (황금비 앙금)', nameEn: 'Lead(II) Iodide (Golden Rain)', isPrecipitate: true, precipitateColor: '#facc15', pHContribution: 0, ...makeLinear3('Pb', 'I', 1, 1.42, 'ionic', '²⁺', '−', 281) }],
        used: { Pb: 1, I: 2 }
      };
    }
  },
  {
    id: 'ag_cl_precip',
    priority: 97,
    domain: 'aqueous',
    titleKo: '염화은 순백색 앙금 침전 (AgCl↓)',
    titleEn: 'Silver Chloride White Precipitate (AgCl↓)',
    categoryKo: '수용액 앙금 침전 반응',
    categoryEn: 'Aqueous Precipitation',
    equation: 'Ag⁺(aq) + Cl⁻(aq) → AgCl(s)↓',
    elements: ['Ag', 'Cl'],
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 10,
    enthalpyNum: -65.5,
    enthalpy: '-65.5 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '난용성 이온결합',
    bondTypeEn: 'Insoluble Ionic Lattice',
    geometryKo: '순백색 AgCl↓ 침전 결정',
    geometryEn: 'White AgCl↓ Precipitate',
    vfx: { type: 'precipitate', color1: '#ffffff', color2: '#cbd5e1', flashColor: '#f8fafc', intensity: 1.1, shake: 3 },
    explainKo: '수용액 이온 상태(예: AgNO₃ + NaCl)에서 은 이온(Ag⁺)과 염화 이온(Cl⁻)이 만나는 순간 물에 거의 녹지 않는 순백색 염화은(AgCl↓) 앙금이 즉시 침전됩니다.',
    explainEn: 'Modeling dissolved aqueous ions (e.g., AgNO₃ + NaCl), Ag⁺ and Cl⁻ immediately lock into insoluble pure-white AgCl↓ precipitate.',
    realWorldKo: '수돗물이나 미지 용액 속에 염화 이온(Cl⁻)이 들어 있는지 검출하는 대표 정성 분석법입니다.',
    realWorldEn: 'Standard analytical chemistry test for detecting dissolved chloride ions in water.',
    buildProducts: (counts) => {
      const n = Math.min(counts.Ag, counts.Cl);
      const chunk = n >= 2 ? 2 : 1;
      return {
        products: [{ formula: 'AgCl↓', baseFormula: 'AgCl', nameKo: '염화은 (백색 앙금)', nameEn: 'Silver Chloride Precipitate', isPrecipitate: true, precipitateColor: '#f8fafc', isCrystal: true, crystalPairs: chunk, crystalCat: 'Ag', crystalAn: 'Cl', pHContribution: 0, ...makeIonicLattice('Ag', 'Cl', '+', '−', chunk, 277) }],
        used: { Ag: chunk, Cl: chunk }
      };
    }
  },
  {
    id: 'ag_i_precip',
    priority: 97,
    domain: 'aqueous',
    titleKo: '아이오딘화은 노란 앙금 (인공강우 씨앗 AgI↓)',
    titleEn: 'Silver Iodide Yellow Precipitate (AgI↓)',
    categoryKo: '수용액 앙금 침전 반응',
    categoryEn: 'Aqueous Precipitation',
    equation: 'Ag⁺(aq) + I⁻(aq) → AgI(s)↓',
    elements: ['Ag', 'I'],
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 10,
    enthalpyNum: -112.2,
    enthalpy: '-112.2 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '난용성 이온결합',
    bondTypeEn: 'Insoluble Ionic Crystal',
    geometryKo: '노란색 육방 결정 (AgI↓)',
    geometryEn: 'Yellow Hexagonal AgI↓',
    vfx: { type: 'precipitate', color1: '#fde047', color2: '#eab308', flashColor: '#fde047', intensity: 1.1, shake: 3 },
    explainKo: '수용액 이온 상태(예: AgNO₃ + KI)에서 은 이온과 아이오딘 이온이 결합해 짙은 노란색 앙금(AgI↓)을 형성합니다. 얼음 결정과 격자 구조가 매우 비슷합니다.',
    explainEn: 'Modeling dissolved ions (e.g., AgNO₃ + KI), Ag⁺ and I⁻ precipitate as bright yellow AgI↓, whose crystal spacing closely mimics ice.',
    realWorldKo: '결정 구조가 얼음과 닮아 구름 속에 뿌리면 빙정 핵 역할을 하는 "인공강우"의 핵심 물질입니다.',
    realWorldEn: 'Because its lattice mimics ice crystals, AgI is seeded into clouds to induce artificial rain.',
    buildProducts: (counts) => {
      const chunk = Math.min(counts.Ag, counts.I) >= 2 ? 2 : 1;
      return {
        products: [{ formula: 'AgI↓', baseFormula: 'AgI', nameKo: '아이오딘화은 (노란 앙금)', nameEn: 'Silver Iodide', isPrecipitate: true, precipitateColor: '#fde047', pHContribution: 0, ...makeIonicLattice('Ag', 'I', '+', '−', chunk, 280) }],
        used: { Ag: chunk, I: chunk }
      };
    }
  },
  {
    id: 'cs_h2o',
    priority: 96,
    domain: 'aqueous',
    titleKo: '세슘과 물의 초격렬 폭발 (최강 알칼리)',
    titleEn: 'Cesium + Water Violent Detonation',
    categoryKo: '초강력 알칼리 수화 폭발',
    categoryEn: 'Extreme Alkali-Water Explosion',
    equation: '2Cs(s) + 2H₂O(l) → 2CsOH(aq) + H₂(g)↑',
    elements: ['Cs'],
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 8,
    enthalpyNum: -405.0,
    enthalpy: '-405.0 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '초강염기 이온결합',
    bondTypeEn: 'Super-Strong Base Ionic',
    geometryKo: 'Cs⁺OH⁻ + 폭발적 H₂ 기체',
    geometryEn: 'CsOH + Explosive H₂',
    vfx: { type: 'explosion', color1: '#38bdf8', color2: '#c084fc', flashColor: '#818cf8', intensity: 2.0, shake: 18 },
    explainKo: '전기음성도가 가장 낮은(0.79) 세슘이 물에 닿는 찰나 전자를 폭풍처럼 방출하며 청자색 섬광과 충격파를 동반한 초강력 폭발을 일으키고 최강염기 CsOH를 만듭니다.',
    explainEn: 'With the lowest electronegativity (0.79), cesium detonates on contact with water in a blue-violet shockwave, forming superbase CsOH.',
    realWorldKo: '세슘은 유리 비커마저 산산조각 낼 만큼 반응이 빨라 특수 불활성 아르곤 앰플에 밀봉 보관합니다.',
    realWorldEn: 'Reacts so violently it shatters glass beakers; stored exclusively in argon-sealed ampoules.',
    buildProducts: (counts) => {
      if (counts.Cs >= 2) {
        return {
          products: [
            { formula: 'CsOH', baseFormula: 'CsOH', nameKo: '수산화세슘 (초강염기)', nameEn: 'Cesium Hydroxide', pHContribution: 4.5, ...makeAlkaliHydroxide('Cs') },
            { formula: 'CsOH', baseFormula: 'CsOH', nameKo: '수산화세슘 (초강염기)', nameEn: 'Cesium Hydroxide', pHContribution: 4.5, ...makeAlkaliHydroxide('Cs') },
            { formula: 'H₂', baseFormula: 'H2', nameKo: '수소 기체', nameEn: 'Hydrogen Gas', isRawElement: true, rawEl: 'H', pHContribution: 0, ...makeDiatomic('H', 'H', 1, 'covalent', '', '', 0.95, 74) }
          ],
          used: { Cs: 2 }
        };
      }
      return {
        products: [{ formula: 'CsOH', baseFormula: 'CsOH', nameKo: '수산화세슘 (초강염기)', nameEn: 'Cesium Hydroxide', pHContribution: 4.5, ...makeAlkaliHydroxide('Cs') }],
        used: { Cs: 1 }
      };
    }
  },
  {
    id: 'k_h2o',
    priority: 95,
    domain: 'aqueous',
    titleKo: '칼륨과 물의 보랏빛 폭발 반응',
    titleEn: 'Potassium + Water Lilac Explosion',
    categoryKo: '알칼리 금속 수화 폭발',
    categoryEn: 'Alkali-Water Reaction',
    equation: '2K(s) + 2H₂O(l) → 2KOH(aq) + H₂(g)↑',
    elements: ['K'],
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 14,
    enthalpyNum: -393.2,
    enthalpy: '-393.2 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '강염기 이온결합',
    bondTypeEn: 'Strong Base Ionic',
    geometryKo: 'K⁺[OH]⁻ + H₂ 기체',
    geometryEn: 'KOH + H₂ Gas',
    vfx: { type: 'explosion', color1: '#d946ef', color2: '#f5d0fe', flashColor: '#c026d3', intensity: 1.7, shake: 14 },
    explainKo: '칼륨이 물 위에서 즉각 수소 기체를 점화하며 라일락 보랏빛 불꽃을 터뜨리고, 용액을 강한 염기성(KOH)으로 바꿉니다.',
    explainEn: 'Potassium ignites liberated H₂ immediately with a lilac flame and turns the water strongly alkaline (KOH).',
    realWorldKo: '페놀프탈레인 지시약을 켜고 칼륨을 넣으면 용액이 순식간에 선명한 붉은-자홍색으로 변합니다!',
    realWorldEn: 'Enable Phenolphthalein indicator to see the water snap bright magenta as OH⁻ floods in.',
    buildProducts: (counts) => {
      if (counts.K >= 2) {
        return {
          products: [
            { formula: 'KOH', baseFormula: 'KOH', nameKo: '수산화칼륨 (강염기)', nameEn: 'Potassium Hydroxide', pHContribution: 3.8, ...makeAlkaliHydroxide('K') },
            { formula: 'KOH', baseFormula: 'KOH', nameKo: '수산화칼륨 (강염기)', nameEn: 'Potassium Hydroxide', pHContribution: 3.8, ...makeAlkaliHydroxide('K') },
            { formula: 'H₂', baseFormula: 'H2', nameKo: '수소 기체', nameEn: 'Hydrogen Gas', isRawElement: true, rawEl: 'H', pHContribution: 0, ...makeDiatomic('H', 'H', 1, 'covalent', '', '', 0.95, 74) }
          ],
          used: { K: 2 }
        };
      }
      return {
        products: [{ formula: 'KOH', baseFormula: 'KOH', nameKo: '수산화칼륨 (강염기)', nameEn: 'Potassium Hydroxide', pHContribution: 3.8, ...makeAlkaliHydroxide('K') }],
        used: { K: 1 }
      };
    }
  },
  {
    id: 'na_h2o',
    priority: 95,
    domain: 'aqueous',
    titleKo: '나트륨과 물의 노란 불꽃 폭발',
    titleEn: 'Sodium + Water Golden Explosion',
    categoryKo: '알칼리 금속 수화 폭발',
    categoryEn: 'Alkali-Water Reaction',
    equation: '2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)↑',
    elements: ['Na'],
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 20,
    enthalpyNum: -366.8,
    enthalpy: '-366.8 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '강염기 이온결합',
    bondTypeEn: 'Strong Base Ionic',
    geometryKo: 'Na⁺[OH]⁻ + H₂ 기체',
    geometryEn: 'NaOH + H₂ Gas',
    vfx: { type: 'explosion', color1: '#fbbf24', color2: '#fef08a', flashColor: '#f59e0b', intensity: 1.5, shake: 12 },
    explainKo: '나트륨이 물 분자에 전자를 내어주며 강한 발열과 노란 불꽃, 수소 기포를 발생시키고 강염기 수산화나트륨(NaOH)을 생성합니다.',
    explainEn: 'Sodium reduces water violently into NaOH and H₂ gas, igniting with sodium’s signature golden-yellow flame.',
    realWorldKo: '생성된 수산화나트륨(NaOH)이 수용액에서 염산(HCl)을 만나면 즉시 중화 반응이 일어납니다!',
    realWorldEn: 'Add HCl next to trigger an immediate acid-base neutralization back to NaCl + H₂O!',
    nextStepKo: '여기에 H와 Cl을 넣어 HCl을 만들면 NaOH와 만나 산·염기 완벽 중화 반응이 일어납니다!',
    nextStepEn: 'Synthesize HCl (H + Cl + Spark) next to trigger instant neutralization with NaOH!',
    buildProducts: (counts) => {
      if (counts.Na >= 2) {
        return {
          products: [
            { formula: 'NaOH', baseFormula: 'NaOH', nameKo: '수산화나트륨 (강염기)', nameEn: 'Sodium Hydroxide', pHContribution: 3.5, ...makeAlkaliHydroxide('Na') },
            { formula: 'NaOH', baseFormula: 'NaOH', nameKo: '수산화나트륨 (강염기)', nameEn: 'Sodium Hydroxide', pHContribution: 3.5, ...makeAlkaliHydroxide('Na') },
            { formula: 'H₂', baseFormula: 'H2', nameKo: '수소 기체', nameEn: 'Hydrogen Gas', isRawElement: true, rawEl: 'H', pHContribution: 0, ...makeDiatomic('H', 'H', 1, 'covalent', '', '', 0.95, 74) }
          ],
          used: { Na: 2 }
        };
      }
      return {
        products: [{ formula: 'NaOH', baseFormula: 'NaOH', nameKo: '수산화나트륨 (강염기)', nameEn: 'Sodium Hydroxide', pHContribution: 3.5, ...makeAlkaliHydroxide('Na') }],
        used: { Na: 1 }
      };
    }
  },
  {
    id: 'na_h2o_mol',
    priority: 94,
    domain: 'aqueous',
    titleKo: '나트륨과 물 분자의 직접 폭발 반응',
    titleEn: 'Sodium + Water Molecule Reaction',
    categoryKo: '알칼리 금속 수화 폭발',
    categoryEn: 'Alkali-Water Reaction',
    equation: '2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)↑',
    requiresMolecules: { Na: 2, H2O: 2 },
    consumeMolecules: { Na: 2, H2O: 2 },
    minTemp: 25,
    activationEa: 20,
    enthalpyNum: -366.8,
    enthalpy: '-366.8 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온결합 + 공유결합',
    bondTypeEn: 'Ionic + Covalent',
    geometryKo: 'Na⁺[OH]⁻ + H₂ 기체',
    geometryEn: 'NaOH + H₂',
    vfx: { type: 'explosion', color1: '#fbbf24', color2: '#fef08a', flashColor: '#f59e0b', intensity: 1.5, shake: 12 },
    explainKo: '반응실 안의 물 분자 2개(2H₂O)에 나트륨 2개가 전자를 넘겨주며 폭발적인 노란 불꽃과 함께 2NaOH와 수소 기체(H₂)를 생성합니다.',
    explainEn: 'Two sodium atoms react directly with two H₂O molecules in the chamber, exploding into 2NaOH and H₂.',
    realWorldKo: '알칼리 금속은 공기 중 습기만으로도 빠르게 산화·발화하기 때문에 석유 속에 보관합니다.',
    realWorldEn: 'Alkali metals are stored under mineral oil to block moisture.',
    buildMoleculeProducts: () => [
      { formula: 'NaOH', baseFormula: 'NaOH', nameKo: '수산화나트륨', nameEn: 'Sodium Hydroxide', pHContribution: 3.5, ...makeAlkaliHydroxide('Na') },
      { formula: 'NaOH', baseFormula: 'NaOH', nameKo: '수산화나트륨', nameEn: 'Sodium Hydroxide', pHContribution: 3.5, ...makeAlkaliHydroxide('Na') },
      { formula: 'H₂', baseFormula: 'H2', nameKo: '수소 기체', nameEn: 'Hydrogen Gas', isRawElement: true, rawEl: 'H', pHContribution: 0, ...makeDiatomic('H', 'H', 1, 'covalent', '', '', 0.95, 74) }
    ]
  },
  {
    id: 'li_h2o',
    priority: 94,
    domain: 'aqueous',
    titleKo: '리튬과 물의 진홍색 기포 반응',
    titleEn: 'Lithium + Water Crimson Fizz',
    categoryKo: '알칼리 금속 수화 반응',
    categoryEn: 'Alkali-Water Reaction',
    equation: '2Li(s) + 2H₂O(l) → 2LiOH(aq) + H₂(g)↑',
    elements: ['Li'],
    requiresAqueous: true,
    minTemp: 25,
    activationEa: 26,
    enthalpyNum: -445.2,
    enthalpy: '-445.2 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '강염기 이온결합',
    bondTypeEn: 'Strong Base Ionic',
    geometryKo: 'Li⁺[OH]⁻ + H₂ 기포',
    geometryEn: 'LiOH + H₂ Bubbles',
    vfx: { type: 'bubbles', color1: '#f43f5e', color2: '#fda4af', flashColor: '#e11d48', intensity: 1.3, shake: 7 },
    explainKo: '리튬은 물 위를 빠르게 미끄러지며 진홍색 스파크와 수소 기포를 내뿜고 수산화리튬(LiOH)을 만듭니다.',
    explainEn: 'Lithium skitters across water with crimson sparks, releasing H₂ gas and alkaline LiOH.',
    realWorldKo: '수산화리튬(LiOH)은 우주왕복선과 아폴로 13호에서 우주비행사가 내뿜은 이산화탄소를 제거하는 필수 흡수제입니다.',
    realWorldEn: 'LiOH canisters scrub exhaled CO₂ aboard spacecraft, famously saving the Apollo 13 crew.',
    buildProducts: (counts) => {
      if (counts.Li >= 2) {
        return {
          products: [
            { formula: 'LiOH', baseFormula: 'LiOH', nameKo: '수산화리튬', nameEn: 'Lithium Hydroxide', pHContribution: 3.2, ...makeAlkaliHydroxide('Li') },
            { formula: 'LiOH', baseFormula: 'LiOH', nameKo: '수산화리튬', nameEn: 'Lithium Hydroxide', pHContribution: 3.2, ...makeAlkaliHydroxide('Li') },
            { formula: 'H₂', baseFormula: 'H2', nameKo: '수소 기체', nameEn: 'Hydrogen Gas', isRawElement: true, rawEl: 'H', pHContribution: 0, ...makeDiatomic('H', 'H', 1, 'covalent', '', '', 0.95, 74) }
          ],
          used: { Li: 2 }
        };
      }
      return {
        products: [{ formula: 'LiOH', baseFormula: 'LiOH', nameKo: '수산화리튬', nameEn: 'Lithium Hydroxide', pHContribution: 3.2, ...makeAlkaliHydroxide('Li') }],
        used: { Li: 1 }
      };
    }
  }
];
