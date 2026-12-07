import { ReactionDef } from '../types/chemistry';
import { ELEMENTS } from './elements';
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
} from './geometries';

export interface PresetDef {
  id: string;
  labelKo: string;
  labelEn: string;
  items: string[];
  temp: number;
  catalyst: boolean;
  aqueous?: boolean;
  indicator?: 'none' | 'btb' | 'phenolphthalein';
  hintKo: string;
  hintEn: string;
}

export const ALLOY_NAMES: Record<string, { ko: string; en: string; descKo: string; descEn: string }> = {
  Cu_Sn: { ko: '청동 (Bronze)', en: 'Bronze', descKo: '구리와 주석을 녹여 만든 청동은 순수 구리보다 훨씬 단단해 청동기 문명을 열었습니다.', descEn: 'Forged from copper and tin, bronze is far harder than pure copper and launched the Bronze Age.' },
  Cu_Zn: { ko: '황동 (Brass)', en: 'Brass', descKo: '구리와 아연의 황금빛 합금으로, 뛰어난 음향 공명 덕분에 금관악기와 장식품에 쓰입니다.', descEn: 'Golden copper-zinc alloy prized for acoustic resonance in brass instruments and precision fittings.' },
  Cr_Fe: { ko: '스테인리스강 (Stainless Steel)', en: 'Stainless Steel', descKo: '철에 크로뮴을 합금하면 표면에 얇은 산화크로뮴 부동태 막이 생겨 녹슬지 않습니다.', descEn: 'Alloying chromium into iron forms a passive Cr₂O₃ shield that prevents rust and corrosion.' },
  Fe_Ni: { ko: '인바 / 니켈강 (Nickel Steel)', en: 'Nickel Steel', descKo: '철과 니켈의 고강도 합금으로 운석 철의 주성분이기도 합니다.', descEn: 'High-strength iron-nickel alloy also naturally found in metallic meteorites.' },
  Ag_Au: { ko: '일렉트럼 (Electrum)', en: 'Electrum', descKo: '금과 은의 천연 합금으로 고대 리디아 최초의 주화를 만드는 데 사용되었습니다.', descEn: 'Natural alloy of gold and silver used to strike the world’s earliest coins in ancient Lydia.' },
  Al_Mg: { ko: '마그날륨 (Magnalium)', en: 'Magnalium', descKo: '알루미늄과 마그네슘의 초경량 항공기·드론 합금입니다.', descEn: 'Ultralight aluminum-magnesium aerospace alloy with high strength-to-weight ratio.' }
};

export const REACTIONS: ReactionDef[] = [
  /* =========================================================================
     A. CASCADING & AQUEOUS MOLECULE-LEVEL REACTIONS (Highest Priority)
     ========================================================================= */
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
    id: 'ch4_burn',
    priority: 115,
    domain: 'organic',
    titleKo: '메탄의 완전 연소 (도시가스 연소)',
    titleEn: 'Complete Combustion of Methane',
    categoryKo: '유기 탄화수소 연소',
    categoryEn: 'Organic Combustion',
    equation: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)',
    requiresMolecules: { CH4: 1, O2: 2 },
    consumeMolecules: { CH4: 1, O2: 2 },
    minTemp: 540,
    activationEa: 150,
    enthalpyNum: -802.3,
    enthalpy: '-802.3 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '공유결합 재배열',
    bondTypeEn: 'Covalent Bond Rearrangement',
    geometryKo: '직선형 CO₂ + 굽은형 H₂O',
    geometryEn: 'Linear CO₂ + Bent H₂O',
    vfx: { type: 'explosion', color1: '#3b82f6', color2: '#fb923c', flashColor: '#60a5fa', intensity: 1.6, shake: 11 },
    explainKo: '정사면체 메탄(CH₄)의 C-H 결합 4개가 산소(2O₂)와 만나 완전히 끊어지며, 푸른 가스레인지 불꽃과 연소열(-802.3 kJ/mol, 수증기 기준)을 방출하고 CO₂와 2H₂O로 바뀝니다.',
    explainEn: 'All four C–H bonds in tetrahedral methane oxidize cleanly with 2O₂ into CO₂ and 2H₂O(g), emitting a crisp blue flame and 802.3 kJ/mol (LHV).',
    realWorldKo: '가정용 도시가스(LNG)와 차세대 메탄 로켓 엔진(Starship Raptor 등)의 주 연소 반응입니다.',
    realWorldEn: 'Powers household natural gas stoves and modern methalox orbital rocket engines.',
    buildMoleculeProducts: () => [
      { formula: 'CO₂', baseFormula: 'CO2', nameKo: '이산화탄소', nameEn: 'Carbon Dioxide', pHContribution: -0.4, ...makeLinear3('C', 'O', 2, 1.32, 'covalent', '', '', 116) },
      { formula: 'H₂O', baseFormula: 'H2O', nameKo: '물', nameEn: 'Water', pHContribution: 0, ...makeBent3('O', 'H', 104.5, 1, 1.12, 'covalent', '', '', 96) },
      { formula: 'H₂O', baseFormula: 'H2O', nameKo: '물', nameEn: 'Water', pHContribution: 0, ...makeBent3('O', 'H', 104.5, 1, 1.12, 'covalent', '', '', 96) }
    ]
  },
  {
    id: 'no_to_no2',
    priority: 110,
    domain: 'gas',
    titleKo: '일산화질소의 2차 산화 (이산화질소 생성)',
    titleEn: 'Secondary Oxidation of NO to NO₂',
    categoryKo: '대기 연쇄 산화 반응',
    categoryEn: 'Atmospheric Cascade Oxidation',
    equation: '2NO(g) + O₂(g) → 2NO₂(g)',
    requiresMolecules: { NO: 2, O2: 1 },
    consumeMolecules: { NO: 2, O2: 1 },
    minTemp: 25,
    activationEa: 18,
    enthalpyNum: -114.1,
    enthalpy: '-114.1 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '극성 공유결합 (공명)',
    bondTypeEn: 'Polar Covalent (Resonance)',
    geometryKo: '굽은형 (결합각 134°)',
    geometryEn: 'Bent (134°)',
    vfx: { type: 'gas', color1: '#c2410c', color2: '#f97316', flashColor: '#ea580c', intensity: 1.0, shake: 4 },
    explainKo: '홀전자를 가진 일산화질소(NO) 라디칼 2분자가 산소(O₂)와 상온에서도 즉시 결합해 특유의 적갈색 기체 이산화질소(2NO₂)로 변합니다.',
    explainEn: 'Two unpaired-electron NO radicals rapidly oxidize with O₂ at room temperature into reddish-brown 2NO₂ gas.',
    realWorldKo: '번개나 내연기관에서 생성된 NO가 대기 중 산소와 만나 갈색 스모그와 질산성 비의 전구체가 됩니다.',
    realWorldEn: 'Forms brown photochemical smog and dissolves into rainwater as natural nitrate fertilizer.',
    buildMoleculeProducts: () => [
      { formula: 'NO₂', baseFormula: 'NO2', nameKo: '이산화질소', nameEn: 'Nitrogen Dioxide', pHContribution: -1.5, ...makeBent3('N', 'O', 134, 2, 1.24, 'covalent', '', '', 119) },
      { formula: 'NO₂', baseFormula: 'NO2', nameKo: '이산화질소', nameEn: 'Nitrogen Dioxide', pHContribution: -1.5, ...makeBent3('N', 'O', 134, 2, 1.24, 'covalent', '', '', 119) }
    ]
  },
  {
    id: 'so2_to_so3',
    priority: 108,
    domain: 'gas',
    titleKo: '접촉법 삼산화황 합성 (황산 제조 핵심)',
    titleEn: 'Contact Process: SO₂ → SO₃',
    categoryKo: '촉매 산화 연쇄 반응',
    categoryEn: 'Catalytic Oxidation',
    equation: '2SO₂(g) + O₂(g) ⇌ 2SO₃(g)',
    requiresMolecules: { SO2: 2, O2: 1 },
    consumeMolecules: { SO2: 2, O2: 1 },
    minTemp: 400,
    activationEa: 240,
    catalyzedEa: 95,
    enthalpyNum: -197.8,
    enthalpy: '-197.8 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: true,
    bondTypeKo: '이중 공유결합',
    bondTypeEn: 'Double Covalent Bonds',
    geometryKo: '정삼각 평면형 (120°)',
    geometryEn: 'Trigonal Planar (120°)',
    vfx: { type: 'smoke', color1: '#e2e8f0', color2: '#60a5fa', flashColor: '#93c5fd', intensity: 1.1, shake: 4 },
    explainKo: '촉매(V₂O₅)와 450°C 조건에서 굽은형 2SO₂가 산소(O₂)와 결합해 완벽한 정삼각 평면형(120°) 삼산화황(2SO₃)이 됩니다.',
    explainEn: 'Over V₂O₅ catalyst at 450°C, 2SO₂ oxidizes with O₂ into symmetric trigonal-planar 2SO₃.',
    realWorldKo: '현대 화학 산업의 쌀이라 불리는 황산(H₂SO₄) 대량 생산 공정(접촉법)의 핵심 단계입니다.',
    realWorldEn: 'The central industrial step of the Contact Process for manufacturing sulfuric acid.',
    buildMoleculeProducts: () => [
      { formula: 'SO₃', baseFormula: 'SO3', nameKo: '삼산화황', nameEn: 'Sulfur Trioxide', pHContribution: -2.2, ...makeTrigonalPlanar4('S', 'O', 1.32, 2, 'covalent', '', '', 142) },
      { formula: 'SO₃', baseFormula: 'SO3', nameKo: '삼산화황', nameEn: 'Sulfur Trioxide', pHContribution: -2.2, ...makeTrigonalPlanar4('S', 'O', 1.32, 2, 'covalent', '', '', 142) }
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

  /* =========================================================================
     B. AQUEOUS PRECIPITATION & ALKALI-WATER REACTIONS
     ========================================================================= */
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
  },

  /* =========================================================================
     C. PRIMARY ELEMENTAL REACTIONS (Gas, Flames, Crystals, Organic, Halogens)
     ========================================================================= */
  {
    id: 'n_o',
    priority: 85,
    domain: 'gas',
    titleKo: '질소와 산소의 고온·번개 산화 (일산화질소)',
    titleEn: 'Lightning Oxidation of Nitrogen (NO)',
    categoryKo: '고에너지 흡열 산화',
    categoryEn: 'High-Energy Endothermic Oxidation',
    equation: 'N₂(g) + O₂(g) → 2NO(g)',
    elements: ['N', 'O'],
    minTemp: 1500,
    activationEa: 420,
    enthalpyNum: 180.6,
    enthalpy: '+180.6 kJ/mol',
    exo: false,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '공유결합 (결합차수 2.5)',
    bondTypeEn: 'Covalent (Bond Order 2.5)',
    geometryKo: '직선형 (180°)',
    geometryEn: 'Linear (180°)',
    vfx: { type: 'lightning', color1: '#60a5fa', color2: '#e0f2fe', flashColor: '#38bdf8', intensity: 1.5, shake: 10 },
    explainKo: '질소의 삼중결합(N≡N, 945 kJ/mol)은 매우 강해 상온에선 산소와 공존합니다. 하지만 ⚡ 전기 방전(번개)이나 1,500°C 이상의 초고온 에너지를 흡수하면 삼중결합이 끊어지며 일산화질소(NO)가 생성됩니다.',
    explainEn: 'N₂ has an ultra-strong triple bond (945 kJ/mol), remaining inert in air at room temp. Lightning or >1500°C supplies the activation barrier to form NO endothermically.',
    realWorldKo: '뇌우 속 번개가 공기 중 질소를 고정해 빗물과 함께 토양의 천연 질소 비료를 공급합니다.',
    realWorldEn: 'Thunderstorm lightning naturally fixes atmospheric nitrogen into soil nitrates.',
    nextStepKo: '여분의 산소(O₂)가 있으면 생성된 NO가 곧바로 2차 산화되어 적갈색 NO₂ 기체로 바뀝니다!',
    nextStepEn: 'With extra O₂ present, NO automatically cascades into reddish-brown NO₂!',
    buildProducts: (counts) => {
      const pairs = Math.min(counts.N, counts.O);
      const out = [];
      for (let i = 0; i < pairs; i++) {
        out.push({ formula: 'NO', baseFormula: 'NO', nameKo: '일산화질소', nameEn: 'Nitric Oxide', pHContribution: 0, ...makeDiatomic('N', 'O', 2, 'covalent', '', '', 1.2, 115) });
      }
      return { products: out, used: { N: pairs, O: pairs } };
    }
  },
  {
    id: 'h_o',
    priority: 85,
    domain: 'gas',
    titleKo: '수소와 산소의 연소 폭발 (물 합성)',
    titleEn: 'Hydrogen-Oxygen Combustion (Water)',
    categoryKo: '초강력 발열 연소',
    categoryEn: 'Exothermic Combustion',
    equation: '2H₂(g) + O₂(g) → 2H₂O(g)',
    elements: ['H', 'O'],
    minTemp: 570,
    activationEa: 210,
    catalyzedEa: 65,
    enthalpyNum: -483.6,
    enthalpy: '-483.6 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '극성 공유결합',
    bondTypeEn: 'Polar Covalent',
    geometryKo: '굽은형 (결합각 104.5°)',
    geometryEn: 'Bent (104.5°)',
    vfx: { type: 'explosion', color1: '#fb923c', color2: '#bae6fd', flashColor: '#38bdf8', intensity: 1.7, shake: 14 },
    explainKo: '점화 스파크가 활성화 에너지를 넘기면 H-H, O=O 결합이 끊어지고 안정한 O-H 결합이 형성되며, 수증기 기준 -483.6 kJ/mol의 폭발 에너지와 함께 104.5° 굽은형 물 분자가 탄생합니다.',
    explainEn: 'Ignition breaks H–H and O=O bonds to form strong polar O–H bonds, releasing 483.6 kJ/mol (gaseous H₂O) in a dramatic shockwave.',
    realWorldKo: '액체수소 로켓 엔진과 수소 연료전지 자동차의 청정 에너지 반응입니다.',
    realWorldEn: 'Drives liquid-hydrogen rocket engines and zero-emission fuel-cell vehicles.',
    nextStepKo: '물이 생성된 뒤 Na를 2개 넣으면 알칼리 금속 폭발 반응(2Na + 2H₂O → 2NaOH + H₂)이 이어집니다!',
    nextStepEn: 'Drop 2× Na into the newly formed 2H₂O to chain into an alkali metal explosion!',
    buildProducts: (counts) => {
      const n = Math.min(Math.floor(counts.H / 2), counts.O);
      if (n <= 0) return null;
      const out = [];
      for (let i = 0; i < n; i++) {
        out.push({ formula: 'H₂O', baseFormula: 'H2O', nameKo: '물', nameEn: 'Water', pHContribution: 0, ...makeBent3('O', 'H', 104.5, 1, 1.12, 'covalent', '', '', 96) });
      }
      return { products: out, used: { H: n * 2, O: n } };
    }
  },
  {
    id: 'xe_f',
    priority: 88,
    domain: 'special',
    titleKo: '비활성 기체 화합물 합성 (사플루오린화제논 XeF₄)',
    titleEn: 'Noble Gas Compound Synthesis (XeF₄)',
    categoryKo: '극한 산화 · 초원자가 결합',
    categoryEn: 'Noble Gas Fluorination',
    equation: 'Xe(g) + 2F₂(g) → XeF₄(s)',
    elements: ['Xe', 'F'],
    minTemp: 400,
    activationEa: 165,
    enthalpyNum: -261.5,
    enthalpy: '-261.5 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '초원자가 공유결합 (sp³d²)',
    bondTypeEn: 'Hypervalent Covalent (sp³d²)',
    geometryKo: '평면 정사각형 (90°)',
    geometryEn: 'Square Planar (90°)',
    vfx: { type: 'crystal', color1: '#38bdf8', color2: '#bef264', flashColor: '#7dd3fc', intensity: 1.5, shake: 8 },
    explainKo: '"비활성 기체는 절대 반응하지 않는다"는 화학 교과서의 통념을 깬 역사적 반응! 전기음성도가 최강인 플루오린이 고온에서 제논의 외각 전자를 끌어내 평면 정사각형 XeF₄ 결정을 만듭니다.',
    explainEn: 'Shook chemistry in 1962 by disproving noble-gas absolute inertness: fluorine oxidizes xenon into square-planar XeF₄.',
    realWorldKo: '1962년 닐 바틀릿과 아르곤 국립연구소의 발견으로 비활성 기체 화학이라는 새 분야가 열렸습니다.',
    realWorldEn: 'Discovered in 1962, opening the entire field of noble gas chemistry.',
    buildProducts: (counts) => {
      if (counts.F >= 4) {
        return { products: [{ formula: 'XeF₄', baseFormula: 'XeF4', nameKo: '사플루오린화제논', nameEn: 'Xenon Tetrafluoride', pHContribution: 0, ...makeSquarePlanar5('Xe', 'F', 1.38, 195) }], used: { Xe: 1, F: 4 } };
      }
      if (counts.F >= 2) {
        return {
          overrideId: 'xe_f2',
          overrideTitleKo: '비활성 기체 화합물 합성 (이플루오린화제논 XeF₂)',
          overrideTitleEn: 'Noble Gas Compound Synthesis (XeF₂)',
          overrideEquation: 'Xe(g) + F₂(g) → XeF₂(s)',
          overrideEnthalpy: '-162.8 kJ/mol',
          overrideEnthalpyNum: -162.8,
          overrideGeometryKo: '직선형 (180°, AX₂E₃)',
          overrideGeometryEn: 'Linear (180°, AX₂E₃)',
          overrideExplainKo: 'F₂가 1분자일 때 제논은 3개의 적도 비공유 전자쌍과 2개의 축 플루오린 결합을 이루어 직선형(180°) XeF₂를 형성합니다.',
          overrideExplainEn: 'With one F₂ molecule, xenon forms linear 180° XeF₂ (3 equatorial lone pairs, 2 axial F atoms).',
          products: [{ formula: 'XeF₂', baseFormula: 'XeF2', nameKo: '이플루오린화제논', nameEn: 'Xenon Difluoride', pHContribution: 0, ...makeLinear3('Xe', 'F', 1, 1.36, 'covalent', '', '', 200) }],
          used: { Xe: 1, F: 2 }
        };
      }
      return null;
    }
  },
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
    id: 'mg_o',
    priority: 82,
    domain: 'metal',
    titleKo: '마그네슘의 순백색 섬광 연소 (MgO)',
    titleEn: 'Magnesium Blinding White Flash (MgO)',
    categoryKo: '초고휘도 금속 연소',
    categoryEn: 'High-Intensity Metal Combustion',
    equation: '2Mg(s) + O₂(g) → 2MgO(s)',
    elements: ['Mg', 'O'],
    minTemp: 450,
    activationEa: 160,
    enthalpyNum: -1203.4,
    enthalpy: '-1203.4 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '강한 이온결합 (Mg²⁺ O²⁻)',
    bondTypeEn: 'Strong Ionic (Mg²⁺ O²⁻)',
    geometryKo: '입방 이온 결정 격자',
    geometryEn: 'Cubic Ionic Crystal',
    vfx: { type: 'explosion', color1: '#ffffff', color2: '#e0f2fe', flashColor: '#ffffff', intensity: 2.0, shake: 12, transferElectron: true },
    explainKo: '마그네슘이 전자 2개를 산소에 전달하며 3,000°C 가까운 초고온과 눈부신 순백색 섬광을 내며 MgO 결정을 형성합니다.',
    explainEn: 'Magnesium burns at nearly 3,000°C with a blinding pure-white flare, forming high-melting MgO crystals.',
    realWorldKo: '조명탄, 불꽃놀이 백색 섬광, 제산제 원료로 사용됩니다.',
    realWorldEn: 'Powers emergency flares, white fireworks, and refractory furnace linings.',
    buildProducts: (counts) => {
      const pairs = Math.min(counts.Mg, counts.O);
      const chunk = pairs >= 4 ? 4 : (pairs >= 2 ? 2 : 1);
      return {
        products: [{ formula: chunk > 1 ? `MgO (×${chunk})` : 'MgO', baseFormula: 'MgO', nameKo: '산화마그네슘', nameEn: 'Magnesium Oxide', isCrystal: true, crystalPairs: chunk, crystalCat: 'Mg', crystalAn: 'O', pHContribution: 1.0, ...makeIonicLattice('Mg', 'O', '²⁺', '²⁻', chunk, 211) }],
        used: { Mg: chunk, O: chunk }
      };
    }
  },
  {
    id: 'ba_o',
    priority: 81,
    domain: 'metal',
    titleKo: '바륨의 황록색 불꽃 연소 (산화바륨)',
    titleEn: 'Barium Apple-Green Flame Oxidation (BaO)',
    categoryKo: '알칼리 토금속 불꽃 산화',
    categoryEn: 'Alkaline Earth Combustion',
    equation: '2Ba(s) + O₂(g) → 2BaO(s)',
    elements: ['Ba', 'O'],
    minTemp: 300,
    activationEa: 110,
    enthalpyNum: -1107.0,
    enthalpy: '-1107.0 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온결합 (Ba²⁺ O²⁻)',
    bondTypeEn: 'Ionic (Ba²⁺ O²⁻)',
    geometryKo: '입방 산화바륨 결정',
    geometryEn: 'Cubic BaO Lattice',
    vfx: { type: 'flame', color1: '#22c55e', color2: '#bef264', flashColor: '#4ade80', intensity: 1.6, shake: 8, transferElectron: true },
    explainKo: '바륨이 산소와 결합할 때 선명한 황록색(애플그린) 불꽃 스펙트럼을 방출하며 산화바륨(BaO) 결정을 만듭니다.',
    explainEn: 'Barium oxidizes with a vibrant apple-green flame emission spectrum to form BaO.',
    realWorldKo: '밤하늘 불꽃놀이에서 생생한 초록색 불꽃을 만드는 주인공 원소입니다.',
    realWorldEn: 'Responsible for bright green starbursts in commercial fireworks.',
    buildProducts: (counts) => {
      const chunk = Math.min(counts.Ba, counts.O) >= 2 ? 2 : 1;
      return {
        products: [{ formula: chunk > 1 ? `BaO (×${chunk})` : 'BaO', baseFormula: 'BaO', nameKo: '산화바륨', nameEn: 'Barium Oxide', isCrystal: true, crystalPairs: chunk, crystalCat: 'Ba', crystalAn: 'O', pHContribution: 1.6, ...makeIonicLattice('Ba', 'O', '²⁺', '²⁻', chunk, 276) }],
        used: { Ba: chunk, O: chunk }
      };
    }
  },
  {
    id: 'c_o',
    priority: 80,
    domain: 'organic',
    titleKo: '탄소의 연소 (이산화탄소 생성)',
    titleEn: 'Carbon Combustion (CO₂)',
    categoryKo: '연소 산화 반응',
    categoryEn: 'Combustion',
    equation: 'C(s) + O₂(g) → CO₂(g)',
    elements: ['C', 'O'],
    minTemp: 500,
    activationEa: 185,
    enthalpyNum: -393.5,
    enthalpy: '-393.5 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이중 공유결합 (O=C=O)',
    bondTypeEn: 'Double Covalent (O=C=O)',
    geometryKo: '대칭 직선형 (180°)',
    geometryEn: 'Symmetric Linear (180°)',
    vfx: { type: 'flame', color1: '#f97316', color2: '#fde047', flashColor: '#f97316', intensity: 1.3, shake: 6 },
    explainKo: '가열된 탄소가 산소와 양쪽 이중결합(O=C=O)을 이루며 대칭 직선형 무극성 분자인 CO₂가 됩니다.',
    explainEn: 'Heated carbon forms two symmetric double bonds with oxygen to create linear nonpolar CO₂.',
    realWorldKo: '숯 연소와 세포 호흡의 대표 반응이며, 수용액 모드에서는 물에 녹아 탄산(H₂CO₃)이 됩니다.',
    realWorldEn: 'Core combustion reaction; dissolves in aqueous mode to form weak carbonic acid.',
    buildProducts: (counts) => {
      const n = Math.min(counts.C, Math.floor(counts.O / 2));
      if (n > 0) {
        const out = [];
        for (let i = 0; i < n; i++) out.push({ formula: 'CO₂', baseFormula: 'CO2', nameKo: '이산화탄소', nameEn: 'Carbon Dioxide', pHContribution: -0.5, ...makeLinear3('C', 'O', 2, 1.32, 'covalent', '', '', 116) });
        return { products: out, used: { C: n, O: n * 2 } };
      }
      return {
        overrideId: 'c_o_incomplete',
        overrideTitleKo: '탄소의 불완전 연소 (일산화탄소 CO)',
        overrideTitleEn: 'Incomplete Carbon Combustion (CO)',
        overrideEquation: '2C(s) + O₂(g) → 2CO(g)',
        overrideEnthalpy: '-221.0 kJ/mol',
        overrideEnthalpyNum: -221.0,
        overrideGeometryKo: '이원자 삼중결합 (C≡O)',
        overrideGeometryEn: 'Diatomic Triple Bond (C≡O)',
        overrideExplainKo: '산소가 부족한 조건에서는 탄소가 완전히 산화되지 못해 유독한 삼중결합 일산화탄소(CO)가 생성됩니다.',
        overrideExplainEn: 'Under oxygen-limited conditions, carbon undergoes incomplete combustion into toxic triple-bonded carbon monoxide (CO).',
        products: [{ formula: 'CO', baseFormula: 'CO', nameKo: '일산화탄소 (불완전 연소)', nameEn: 'Carbon Monoxide', pHContribution: 0, ...makeDiatomic('C', 'O', 3, 'covalent', '', '', 1.18, 113) }],
        used: { C: 1, O: 1 }
      };
    }
  },
  {
    id: 'n_h',
    priority: 80,
    domain: 'gas',
    titleKo: '하버-보슈 암모니아 합성',
    titleEn: 'Haber-Bosch Ammonia Synthesis',
    categoryKo: '고압 촉매 가역 합성',
    categoryEn: 'Catalytic Synthesis',
    equation: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)',
    elements: ['N', 'H'],
    minTemp: 400,
    activationEa: 335,
    catalyzedEa: 85,
    enthalpyNum: -91.8,
    enthalpy: '-91.8 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: true,
    bondTypeKo: '극성 공유결합',
    bondTypeEn: 'Polar Covalent',
    geometryKo: '삼각뿔형 (결합각 107°)',
    geometryEn: 'Trigonal Pyramidal (107°)',
    vfx: { type: 'flame', color1: '#38bdf8', color2: '#818cf8', flashColor: '#3b82f6', intensity: 1.1, shake: 4 },
    explainKo: '촉매가 질소 삼중결합(N≡N)의 활성화 에너지 장벽을 335 → 85 kJ/mol로 극적으로 낮춰주며, 수소와 결합해 삼각뿔형 암모니아(NH₃)를 합성합니다.',
    explainEn: 'Iron catalyst slashes the activation barrier from 335 to 85 kJ/mol, uniting N₂ and H₂ into trigonal pyramidal NH₃.',
    realWorldKo: '인류 식량 생산의 절반을 지탱하는 질소 비료 산업의 근간으로 노벨 화학상을 수상했습니다.',
    realWorldEn: 'Feeds roughly half of humanity via synthetic nitrogen fertilizers; awarded the Nobel Prize.',
    buildProducts: (counts) => {
      const n = Math.min(counts.N, Math.floor(counts.H / 3));
      if (n <= 0) return null;
      const out = [];
      for (let i = 0; i < n; i++) out.push({ formula: 'NH₃', baseFormula: 'NH3', nameKo: '암모니아', nameEn: 'Ammonia', pHContribution: 2.0, ...makePyramidal4('N', 'H', 1.16, 0.44, 107, 101) });
      return { products: out, used: { N: n, H: n * 3 } };
    }
  },
  {
    id: 'c_h',
    priority: 79,
    domain: 'organic',
    titleKo: '메탄 합성 (정사면체 탄화수소)',
    titleEn: 'Methane Synthesis (Tetrahedral CH₄)',
    categoryKo: '촉매 유기 합성',
    categoryEn: 'Catalytic Organic Synthesis',
    equation: 'C(s) + 2H₂(g) → CH₄(g)',
    elements: ['C', 'H'],
    minTemp: 550,
    activationEa: 260,
    catalyzedEa: 110,
    enthalpyNum: -74.8,
    enthalpy: '-74.8 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: true,
    bondTypeKo: 'sp³ 공유결합',
    bondTypeEn: 'sp³ Covalent',
    geometryKo: '완벽한 정사면체 (109.5°)',
    geometryEn: 'Tetrahedral (109.5°)',
    vfx: { type: 'flame', color1: '#38bdf8', color2: '#60a5fa', flashColor: '#0ea5e9', intensity: 1.0, shake: 3 },
    explainKo: '탄소가 4개의 수소와 전자쌍을 공유하며 전자쌍 반발을 최소화하는 109.5° 정사면체 메탄 분자를 형성합니다.',
    explainEn: 'Carbon forms four equivalent sp³ covalent bonds with hydrogen at exact 109.5° tetrahedral angles.',
    realWorldKo: '천연가스의 주성분입니다. 생성된 CH₄에 산소(O₂)를 추가하고 점화하면 완전 연소 반응으로 이어집니다!',
    realWorldEn: 'Main component of natural gas. Add O₂ and ignite next to trigger complete combustion!',
    nextStepKo: '여기에 O(산소)를 2회 투입하고 ⚡ 점화하면 메탄 완전 연소(CH₄ + 2O₂ → CO₂ + 2H₂O)가 일어납니다!',
    nextStepEn: 'Add 2× O and press ⚡ Spark to combust CH₄ into CO₂ and H₂O!',
    buildProducts: (counts) => {
      const n = Math.min(counts.C, Math.floor(counts.H / 4));
      if (n > 0) {
        const out = [];
        for (let i = 0; i < n; i++) out.push({ formula: 'CH₄', baseFormula: 'CH4', nameKo: '메탄', nameEn: 'Methane', pHContribution: 0, ...makeTetrahedral5('C', 'H', 1.24, 109) });
        return { products: out, used: { C: n, H: n * 4 } };
      }
      if (counts.C >= 2 && counts.H >= 2) {
        return {
          overrideId: 'c_h_acetylene',
          overrideTitleKo: '아세틸렌 합성 (C≡C 삼중결합 · 흡열)',
          overrideTitleEn: 'Acetylene Synthesis (Endothermic C₂H₂)',
          overrideEquation: '2C(s) + H₂(g) → C₂H₂(g)',
          overrideEnthalpy: '+226.7 kJ/mol',
          overrideEnthalpyNum: 226.7,
          overrideExo: false,
          overrideGeometryKo: '직선형 삼중결합 (H–C≡C–H, 180°)',
          overrideGeometryEn: 'Linear Triple Bond (H–C≡C–H, 180°)',
          overrideExplainKo: '탄소 2개가 sp 혼성 삼중결합(C≡C)을 이루는 아세틸렌(C₂H₂) 합성은 +226.7 kJ/mol의 열을 흡수하는 강한 흡열 반응(고온 전기 아크 공정)입니다.',
          overrideExplainEn: 'Direct synthesis of linear triple-bonded acetylene (C₂H₂) is strongly endothermic (+226.7 kJ/mol), requiring intense arc-furnace energy.',
          products: [{ formula: 'C₂H₂', baseFormula: 'C2H2', nameKo: '아세틸렌', nameEn: 'Acetylene', pHContribution: 0, ...makeAcetylene() }],
          used: { C: 2, H: 2 }
        };
      }
      return null;
    }
  },
  {
    id: 's_o',
    priority: 80,
    domain: 'gas',
    titleKo: '황의 푸른 불꽃 연소 (이산화황)',
    titleEn: 'Blue Flame Sulfur Combustion (SO₂)',
    categoryKo: '비금속 연소 반응',
    categoryEn: 'Nonmetal Combustion',
    equation: 'S(s) + O₂(g) → SO₂(g)',
    elements: ['S', 'O'],
    minTemp: 250,
    activationEa: 110,
    enthalpyNum: -296.8,
    enthalpy: '-296.8 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '극성 공유결합',
    bondTypeEn: 'Polar Covalent',
    geometryKo: '굽은형 (결합각 119°)',
    geometryEn: 'Bent (119°)',
    vfx: { type: 'flame', color1: '#2563eb', color2: '#60a5fa', flashColor: '#3b82f6', intensity: 1.4, shake: 5 },
    explainKo: '노란 황이 산소와 타며 들뜬 분자 발광으로 신비로운 코발트 블루 불꽃을 내고 119° 굽은형 이산화황을 만듭니다.',
    explainEn: 'Sulfur burns with a mesmerizing cobalt-blue flame to produce bent 119° sulfur dioxide.',
    realWorldKo: '인도네시아 카와이젠 화산의 "푸른 용암" 현상이 바로 이 황 연소 불꽃입니다.',
    realWorldEn: 'Creates the famous eerie "blue lava" flames at Indonesia’s Kawah Ijen volcano.',
    nextStepKo: 'O₂를 더 넣고 [고압·촉매 ON] + 450°C로 가열하면 접촉법으로 SO₃까지 산화됩니다!',
    nextStepEn: 'Add O₂ + Catalyst ON at 450°C to oxidize SO₂ into planar SO₃!',
    buildProducts: (counts) => {
      const n = Math.min(counts.S, Math.floor(counts.O / 2));
      if (n <= 0) return null;
      const out = [];
      for (let i = 0; i < n; i++) out.push({ formula: 'SO₂', baseFormula: 'SO2', nameKo: '이산화황', nameEn: 'Sulfur Dioxide', pHContribution: -1.4, ...makeBent3('S', 'O', 119, 2, 1.26, 'covalent', '', '', 143) });
      return { products: out, used: { S: n, O: n * 2 } };
    }
  },
  {
    id: 'fe_o',
    priority: 80,
    domain: 'metal',
    titleKo: '철의 고온 산화 (불꽃 스파크 · Fe₂O₃)',
    titleEn: 'Iron Sparkler Oxidation (Fe₂O₃)',
    categoryKo: '금속 산화 발열 반응',
    categoryEn: 'Metal Oxidation',
    equation: '4Fe(s) + 3O₂(g) → 2Fe₂O₃(s)',
    elements: ['Fe', 'O'],
    minTemp: 500,
    activationEa: 170,
    enthalpyNum: -1648.4,
    enthalpy: '-1648.4 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온성 금속 산화물',
    bondTypeEn: 'Ionic Metal Oxide',
    geometryKo: '적철석 산화철 클러스터',
    geometryEn: 'Hematite Fe₂O₃ Cluster',
    vfx: { type: 'sparkler', color1: '#fbbf24', color2: '#f97316', flashColor: '#f59e0b', intensity: 1.6, shake: 7 },
    explainKo: '고온·스파크에서 철 원자가 산소와 격렬하게 결합하며 황금빛 불티를 튀기고 적갈색 산화철(Fe₂O₃)을 생성합니다.',
    explainEn: 'Ignited iron showers bright golden sparkler trails as it oxidizes into red hematite Fe₂O₃.',
    realWorldKo: '겨울철 핫팩(손난로) 발열 원리이자 화성 표면이 붉은 이유입니다.',
    realWorldEn: 'Powers chemical hand warmers and gives Mars its iconic rusty red surface.',
    buildProducts: (counts) => {
      const n = Math.min(Math.floor(counts.Fe / 2), Math.floor(counts.O / 3));
      if (n > 0) {
        return { products: [{ formula: 'Fe₂O₃', baseFormula: 'Fe2O3', nameKo: '산화철(III)', nameEn: 'Iron(III) Oxide', pHContribution: 0, ...makeSesquioxide('Fe', 'O', '³⁺', '²⁻', 194) }], used: { Fe: 2, O: 3 } };
      }
      return {
        overrideId: 'fe_o_wustite',
        overrideTitleKo: '철의 부분 산화 (산화철(II) FeO)',
        overrideTitleEn: 'Partial Iron Oxidation (FeO)',
        overrideEquation: '2Fe(s) + O₂(g) → 2FeO(s)',
        overrideEnthalpy: '-544.0 kJ/mol',
        overrideEnthalpyNum: -544.0,
        overrideGeometryKo: 'Fe²⁺O²⁻ 이온쌍',
        overrideGeometryEn: 'Fe²⁺O²⁻ Ionic Pair',
        overrideExplainKo: '산소가 제한된 조건에서 철이 +2가로 산화되어 검은색 산화철(II)(뷔스타이트, FeO)을 형성합니다.',
        overrideExplainEn: 'Under limited oxygen, iron oxidizes to the +2 state forming black iron(II) oxide (wüstite, FeO).',
        products: [{ formula: 'FeO', baseFormula: 'FeO', nameKo: '산화철(II)', nameEn: 'Iron(II) Oxide', pHContribution: 0, ...makeDiatomic('Fe', 'O', 1, 'ionic', '²⁺', '²⁻', 1.32, 215) }],
        used: { Fe: 1, O: 1 }
      };
    }
  },
  {
    id: 'cu_o',
    priority: 80,
    domain: 'metal',
    titleKo: '구리의 에메랄드 청록 불꽃 산화 (CuO)',
    titleEn: 'Copper Emerald-Cyan Flame Oxidation (CuO)',
    categoryKo: '전이금속 산화 반응',
    categoryEn: 'Transition Metal Oxidation',
    equation: '2Cu(s) + O₂(g) → 2CuO(s)',
    elements: ['Cu', 'O'],
    minTemp: 350,
    activationEa: 130,
    enthalpyNum: -314.6,
    enthalpy: '-314.6 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온결합 (Cu²⁺ O²⁻)',
    bondTypeEn: 'Ionic (Cu²⁺ O²⁻)',
    geometryKo: '산화구리 결정쌍',
    geometryEn: 'CuO Crystal Lattice',
    vfx: { type: 'flame', color1: '#10b981', color2: '#2dd4bf', flashColor: '#14b8a6', intensity: 1.5, shake: 5 },
    explainKo: '구리가 가열 산화될 때 구리 이온의 전자 전이로 아름다운 에메랄드 청록색 불꽃이 나타나며 산화구리(II)를 형성합니다.',
    explainEn: 'Copper ions emit an emerald-cyan flame as they oxidize into black copper(II) oxide.',
    realWorldKo: '청록색 불꽃놀이 색소와 고온 초전도체 세라믹 제조의 핵심 원료입니다.',
    realWorldEn: 'Produces cyan fireworks and forms the backbone of cuprate high-temperature superconductors.',
    buildProducts: (counts) => {
      const chunk = Math.min(counts.Cu, counts.O) >= 2 ? 2 : 1;
      return {
        products: [{ formula: chunk > 1 ? `CuO (×${chunk})` : 'CuO', baseFormula: 'CuO', nameKo: '산화구리(II)', nameEn: 'Copper(II) Oxide', pHContribution: 0, ...makeIonicLattice('Cu', 'O', '²⁺', '²⁻', chunk, 196) }],
        used: { Cu: chunk, O: chunk }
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
    id: 'ti_o',
    priority: 79,
    domain: 'metal',
    titleKo: '타이타늄의 백색 스파크 산화 (TiO₂)',
    titleEn: 'Titanium White Spark Oxidation (TiO₂)',
    categoryKo: '전이금속 고온 산화',
    categoryEn: 'High-Temp Metal Oxidation',
    equation: 'Ti(s) + O₂(g) → TiO₂(s)',
    elements: ['Ti', 'O'],
    minTemp: 600,
    activationEa: 195,
    enthalpyNum: -944.0,
    enthalpy: '-944.0 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '고굴절 이온성 공유결합',
    bondTypeEn: 'Ionic-Covalent Oxide',
    geometryKo: 'TiO₂ 단위체 (고체는 6배위 루틸 격자)',
    geometryEn: 'TiO₂ Unit (Bulk Rutile Lattice)',
    vfx: { type: 'sparkler', color1: '#ffffff', color2: '#bae6fd', flashColor: '#f8fafc', intensity: 1.8, shake: 9 },
    explainKo: '타이타늄이 고온에서 산소와 만나 눈부신 은백색 스파크를 뿜으며 초백색 광촉매 이산화타이타늄(TiO₂)이 됩니다.',
    explainEn: 'Titanium ignites into dazzling silver-white sparks, yielding bright white titanium dioxide.',
    realWorldKo: '자외선 차단제(무기자차 선크림), 백색 페인트, 친환경 광촉매 코팅의 핵심 성분입니다.',
    realWorldEn: 'Key ingredient in mineral sunscreens, brilliant white pigments, and self-cleaning photocatalysts.',
    buildProducts: (counts) => {
      if (counts.O < 2) return null;
      return { products: [{ formula: 'TiO₂', baseFormula: 'TiO2', nameKo: '이산화타이타늄', nameEn: 'Titanium Dioxide', pHContribution: 0, ...makeLinear3('Ti', 'O', 2, 1.34, 'covalent', '', '', 195) }], used: { Ti: 1, O: 2 } };
    }
  },
  {
    id: 'p_o',
    priority: 81,
    domain: 'gas',
    titleKo: '백린의 자연 발화 · 백색 연기 (P₄O₁₀)',
    titleEn: 'White Phosphorus Ignition & Smoke (P₄O₁₀)',
    categoryKo: '강력 발열 산화',
    categoryEn: 'Rapid Exothermic Oxidation',
    equation: 'P₄(s) + 5O₂(g) → P₄O₁₀(s)',
    elements: ['P', 'O'],
    minTemp: 25,
    activationEa: 35,
    enthalpyNum: -2984.0,
    enthalpy: '-2984.0 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '케이지형 공유결합 (P-O-P + P=O)',
    bondTypeEn: 'Adamantane Cage Covalent',
    geometryKo: '아다만탄 케이지형 14원자 (P₄O₁₀)',
    geometryEn: '14-Atom Adamantane Cage (P₄O₁₀)',
    vfx: { type: 'smoke', color1: '#fef08a', color2: '#f8fafc', flashColor: '#fde047', intensity: 1.7, shake: 9 },
    explainKo: '백린(P₄)이 산소(5O₂)와 즉각 격렬하게 산화하며 6개의 다리 산소와 4개의 말단 P=O 이중결합을 가진 14원자 케이지 구조 오산화이인(P₄O₁₀) 백색 연기를 생성합니다.',
    explainEn: 'White phosphorus (P₄) ignites spontaneously in 5O₂ to form the 14-atom adamantane cage P₄O₁₀ (6 bridging P–O–P + 4 terminal P=O bonds).',
    realWorldKo: '성냥과 연막탄의 원리이며, 강력한 건조제로도 쓰입니다.',
    realWorldEn: 'Basis of safety matches, smoke screens, and ultra-strong laboratory desiccants.',
    buildProducts: (counts) => {
      if (counts.P >= 4 && counts.O >= 10) {
        return { products: [{ formula: 'P₄O₁₀', baseFormula: 'P4O10', nameKo: '오산화이인 (십산화사인)', nameEn: 'Phosphorus Pentoxide (P₄O₁₀)', pHContribution: -2.0, ...makeP4O10() }], used: { P: 4, O: 10 } };
      }
      if (counts.P >= 4 && counts.O >= 6) {
        return {
          overrideId: 'p_o_trioxide',
          overrideTitleKo: '인의 제한 산화 (육산화사인 P₄O₆)',
          overrideTitleEn: 'Limited Phosphorus Oxidation (P₄O₆)',
          overrideEquation: 'P₄(s) + 3O₂(g) → P₄O₆(s)',
          overrideEnthalpy: '-1640.1 kJ/mol',
          overrideEnthalpyNum: -1640.1,
          overrideGeometryKo: '아다만탄 케이지형 10원자 (P₄O₆)',
          overrideGeometryEn: '10-Atom Adamantane Cage (P₄O₆)',
          overrideExplainKo: '산소가 제한된 조건(3O₂)에서는 말단 P=O 결합 없이 6개의 다리 산소만 연결된 P₄O₆(삼산화이인 이합체)가 형성됩니다.',
          overrideExplainEn: 'With limited oxygen (3O₂), phosphorus forms the 10-atom P₄O₆ cage with 6 bridging oxygens and no terminal P=O bonds.',
          products: [{ formula: 'P₄O₆', baseFormula: 'P4O6', nameKo: '육산화사인 (삼산화이인)', nameEn: 'Phosphorus Trioxide (P₄O₆)', pHContribution: -1.5, ...makeP4O6() }],
          used: { P: 4, O: 6 }
        };
      }
      return null;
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
    id: 'al_o',
    priority: 79,
    domain: 'metal',
    titleKo: '알루미늄의 초발열 산화 (알루미나 Al₂O₃)',
    titleEn: 'Aluminum Thermite-Class Oxidation (Al₂O₃)',
    categoryKo: '초발열 금속 산화',
    categoryEn: 'High-Energy Oxidation',
    equation: '4Al(s) + 3O₂(g) → 2Al₂O₃(s)',
    elements: ['Al', 'O'],
    minTemp: 700,
    activationEa: 210,
    enthalpyNum: -3351.4,
    enthalpy: '-3351.4 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '초강력 이온 세라믹',
    bondTypeEn: 'Ionic Ceramic Oxide',
    geometryKo: 'Al₂O₃ 산화물 클러스터',
    geometryEn: 'Corundum Al₂O₃ Cluster',
    vfx: { type: 'sparkler', color1: '#ffffff', color2: '#93c5fd', flashColor: '#e0f2fe', intensity: 1.9, shake: 12 },
    explainKo: '알루미늄이 산소와 결합하며 -3,351 kJ/mol의 엄청난 열과 백색 스파크를 방출하고 초경도 산화알루미늄을 형성합니다.',
    explainEn: 'Releases massive heat (-3,351 kJ/mol) and brilliant white sparks while forming sapphire-hard Al₂O₃.',
    realWorldKo: '고체 로켓 추진제와 테르밋 용접의 에너지원이며, 결정화되면 루비와 사파이어 보석이 됩니다.',
    realWorldEn: 'Fuels solid rocket boosters and thermite welding; crystalline Al₂O₃ forms rubies and sapphires.',
    buildProducts: (counts) => {
      if (counts.Al < 2 || counts.O < 3) return null;
      return {
        products: [{ formula: 'Al₂O₃', baseFormula: 'Al2O3', nameKo: '산화알루미늄 (강옥)', nameEn: 'Aluminum Oxide', pHContribution: 0, ...makeSesquioxide('Al', 'O', '³⁺', '²⁻', 190) }],
        used: { Al: 2, O: 3 }
      };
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
    id: 'si_o',
    priority: 78,
    domain: 'organic',
    titleKo: '규소의 고온 산화 (석영 · 유리 SiO₂)',
    titleEn: 'Silicon Oxidation (Quartz SiO₂)',
    categoryKo: '공유 결정 산화',
    categoryEn: 'Network Covalent Oxidation',
    equation: 'Si(s) + O₂(g) → SiO₂(s)',
    elements: ['Si', 'O'],
    minTemp: 800,
    activationEa: 230,
    enthalpyNum: -910.7,
    enthalpy: '-910.7 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '강한 공유결합 망상 구조',
    bondTypeEn: 'Network Covalent',
    geometryKo: 'SiO₂ 단위체 (고체는 4배위 석영 망상)',
    geometryEn: 'SiO₂ Unit (Tetrahedral Quartz Network)',
    vfx: { type: 'crystal', color1: '#38bdf8', color2: '#f8fafc', flashColor: '#7dd3fc', intensity: 1.2, shake: 5 },
    explainKo: '고온에서 규소가 산소와 결합해 투명하고 단단한 석영·유리(SiO₂) 구조를 형성합니다.',
    explainEn: 'Silicon oxidizes at high heat into transparent, ultra-durable silica (quartz/glass).',
    realWorldKo: '반도체 MOSFET 트랜지스터의 게이트 절연막과 광섬유·유리의 원료입니다.',
    realWorldEn: 'Forms optical fibers, quartz crystals, and microchip gate insulators.',
    buildProducts: (counts) => {
      if (counts.O < 2) return null;
      return { products: [{ formula: 'SiO₂', baseFormula: 'SiO2', nameKo: '이산화규소 (석영)', nameEn: 'Silicon Dioxide', pHContribution: 0, ...makeLinear3('Si', 'O', 2, 1.34, 'covalent', '', '', 161) }], used: { Si: 1, O: 2 } };
    }
  },
  {
    id: 'ca_o',
    priority: 78,
    domain: 'metal',
    titleKo: '칼슘의 주황-적색 불꽃 산화 (생석회 CaO)',
    titleEn: 'Calcium Brick-Red Flame Oxidation (CaO)',
    categoryKo: '알칼리 토금속 산화',
    categoryEn: 'Alkaline Earth Oxidation',
    equation: '2Ca(s) + O₂(g) → 2CaO(s)',
    elements: ['Ca', 'O'],
    minTemp: 300,
    activationEa: 115,
    enthalpyNum: -1270.2,
    enthalpy: '-1270.2 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온결합 (Ca²⁺ O²⁻)',
    bondTypeEn: 'Ionic (Ca²⁺ O²⁻)',
    geometryKo: '입방 산화칼슘 결정',
    geometryEn: 'Cubic CaO Crystal',
    vfx: { type: 'flame', color1: '#fb7185', color2: '#fb923c', flashColor: '#f97316', intensity: 1.5, shake: 8, transferElectron: true },
    explainKo: '칼슘이 주황-적색 불꽃을 내며 산화칼슘(생석회)이 됩니다. 수용액 모드를 켜면 즉시 발열 수화해 석회수(Ca(OH)₂)가 됩니다!',
    explainEn: 'Calcium burns brick-red into quicklime (CaO), which slakes exothermically into limewater in Aqueous mode.',
    realWorldKo: '발열 도시락, 건조제, 시멘트 제조의 핵심 물질입니다.',
    realWorldEn: 'Core ingredient in Portland cement and self-heating meal packs.',
    buildProducts: (counts) => {
      const chunk = Math.min(counts.Ca, counts.O) >= 2 ? 2 : 1;
      return {
        products: [{ formula: chunk > 1 ? `CaO (×${chunk})` : 'CaO', baseFormula: 'CaO', nameKo: '산화칼슘 (생석회)', nameEn: 'Calcium Oxide', isCrystal: true, crystalPairs: chunk, crystalCat: 'Ca', crystalAn: 'O', pHContribution: 1.5, ...makeIonicLattice('Ca', 'O', '²⁺', '²⁻', chunk, 240) }],
        used: { Ca: chunk, O: chunk }
      };
    }
  },
  {
    id: 'na_o',
    priority: 77,
    domain: 'metal',
    titleKo: '나트륨의 황색 불꽃 연소 (과산화나트륨 Na₂O₂)',
    titleEn: 'Sodium Golden Flame Combustion (Na₂O₂)',
    categoryKo: '알칼리 금속 산화',
    categoryEn: 'Alkali Oxidation',
    equation: '2Na(s) + O₂(g) → Na₂O₂(s)',
    elements: ['Na', 'O'],
    minTemp: 150,
    activationEa: 75,
    enthalpyNum: -510.9,
    enthalpy: '-510.9 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온결합 (2Na⁺ O₂²⁻)',
    bondTypeEn: 'Ionic Peroxide (2Na⁺ O₂²⁻)',
    geometryKo: '과산화 이온 결합체 (Na⁺–O–O–Na⁺)',
    geometryEn: 'Sodium Peroxide (Na⁺–O–O–Na⁺)',
    vfx: { type: 'flame', color1: '#f59e0b', color2: '#fef08a', flashColor: '#eab308', intensity: 1.5, shake: 8, transferElectron: true },
    explainKo: '나트륨을 충분한 산소에서 연소시키면 589 nm 황색 불꽃과 함께 주생성물인 과산화나트륨(Na₂O₂)이 형성됩니다. (산소가 제한된 조건에서는 Na₂O가 생성됩니다.)',
    explainEn: 'Burning sodium in excess O₂ emits its 589 nm golden doublet and primarily yields sodium peroxide (Na₂O₂).',
    realWorldKo: '과산화나트륨(Na₂O₂)은 이산화탄소를 흡수해 산소를 방출하므로 잠수함 공기 정화제와 표백제에 쓰입니다.',
    realWorldEn: 'Used in submarine air scrubbers (absorbs CO₂, releases O₂) and industrial bleaching.',
    buildProducts: (counts) => {
      if (counts.Na < 2) return null;
      if (counts.O >= 2) {
        return {
          products: [{ formula: 'Na₂O₂', baseFormula: 'Na2O2', nameKo: '과산화나트륨', nameEn: 'Sodium Peroxide', pHContribution: 2.2, ...makePeroxide('Na', 149) }],
          used: { Na: 2, O: 2 }
        };
      }
      return {
        overrideId: 'na_o_oxide',
        overrideTitleKo: '나트륨의 제한 산화 (산화나트륨 Na₂O)',
        overrideTitleEn: 'Limited Sodium Oxidation (Na₂O)',
        overrideEquation: '4Na(s) + O₂(g) → 2Na₂O(s)',
        overrideEnthalpy: '-828.4 kJ/mol',
        overrideEnthalpyNum: -828.4,
        overrideGeometryKo: 'Na–O–Na 이온 단위체 (반형석 격자)',
        overrideGeometryEn: 'Na₂O Ionic Unit (Antifluorite)',
        overrideExplainKo: '산소가 제한된 조건에서 나트륨이 산화되어 산화나트륨(Na₂O)을 형성합니다.',
        overrideExplainEn: 'Under oxygen-limited conditions, sodium oxidizes into sodium oxide (Na₂O).',
        products: [{ formula: 'Na₂O', baseFormula: 'Na2O', nameKo: '산화나트륨', nameEn: 'Sodium Oxide', pHContribution: 2.0, ...makeLinear3('O', 'Na', 1, 1.32, 'ionic', '²⁻', '+', 240) }],
        used: { Na: 2, O: 1 }
      };
    }
  },
  {
    id: 'k_o',
    priority: 77,
    domain: 'metal',
    titleKo: '칼륨의 보랏빛 산화 (초과산화칼륨 KO₂)',
    titleEn: 'Potassium Lilac Oxidation (KO₂)',
    categoryKo: '알칼리 금속 산화',
    categoryEn: 'Alkali Oxidation',
    equation: 'K(s) + O₂(g) → KO₂(s)',
    elements: ['K', 'O'],
    minTemp: 100,
    activationEa: 60,
    enthalpyNum: -284.5,
    enthalpy: '-284.5 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온결합 (K⁺ O₂⁻)',
    bondTypeEn: 'Ionic Superoxide (K⁺ O₂⁻)',
    geometryKo: 'K⁺ + O₂⁻ 초과산화 이온 (O–O 128 pm)',
    geometryEn: 'Potassium Superoxide (K⁺ + O₂⁻)',
    vfx: { type: 'flame', color1: '#d946ef', color2: '#f0abfc', flashColor: '#c026d3', intensity: 1.5, shake: 9, transferElectron: true },
    explainKo: '큰 양이온 K⁺가 초과산화 이온(O₂⁻, O–O 결합차수 1.5)을 안정화시키며 보랏빛 불꽃과 함께 초과산화칼륨(KO₂)을 생성합니다.',
    explainEn: 'Large K⁺ stabilizes the superoxide anion O₂⁻ (bond order 1.5, 128 pm) in a vivid lilac flame to yield KO₂.',
    realWorldKo: '이산화탄소를 흡수하면서 산소를 방출해 우주선·잠수함의 생명유지 장치에 쓰입니다.',
    realWorldEn: 'Absorbs CO₂ while releasing breathable O₂ in submarines and space suits.',
    buildProducts: (counts) => {
      if (counts.K < 1 || counts.O < 2) return null;
      return {
        products: [{ formula: 'KO₂', baseFormula: 'KO2', nameKo: '초과산화칼륨', nameEn: 'Potassium Superoxide', pHContribution: 2.0, ...makeSuperoxide('K', 128) }],
        used: { K: 1, O: 2 }
      };
    }
  },
  {
    id: 'li_o',
    priority: 77,
    domain: 'metal',
    titleKo: '리튬의 진홍색 연소 (산화리튬 Li₂O)',
    titleEn: 'Lithium Crimson Combustion (Li₂O)',
    categoryKo: '알칼리 금속 산화',
    categoryEn: 'Alkali Oxidation',
    equation: '4Li(s) + O₂(g) → 2Li₂O(s)',
    elements: ['Li', 'O'],
    minTemp: 200,
    activationEa: 85,
    enthalpyNum: -1195.8,
    enthalpy: '-1195.8 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온결합',
    bondTypeEn: 'Ionic Bond',
    geometryKo: 'Li–O–Li 대칭 이온 단위체 (반형석 격자)',
    geometryEn: 'Symmetric Li₂O Ionic Unit',
    vfx: { type: 'flame', color1: '#f43f5e', color2: '#fda4af', flashColor: '#e11d48', intensity: 1.4, shake: 7, transferElectron: true },
    explainKo: '작은 양이온 Li⁺는 O²⁻와 강한 격자 에너지를 형성하므로 진홍색 불꽃과 함께 정상 산화물인 산화리튬(Li₂O)이 주생성물이 됩니다.',
    explainEn: 'Small Li⁺ forms a high-lattice-energy bond with O²⁻, burning crimson primarily into normal oxide Li₂O.',
    realWorldKo: '차세대 리튬-공기 초고밀도 배터리 연구의 핵심 반응입니다.',
    realWorldEn: 'Studied for next-generation ultra-high-energy lithium-air batteries.',
    buildProducts: (counts) => {
      if (counts.Li < 2 || counts.O < 1) return null;
      return {
        products: [{ formula: 'Li₂O', baseFormula: 'Li2O', nameKo: '산화리튬', nameEn: 'Lithium Oxide', pHContribution: 1.8, ...makeLinear3('O', 'Li', 1, 1.24, 'ionic', '²⁻', '+', 200) }],
        used: { Li: 2, O: 1 }
      };
    }
  },
  {
    id: 'fe_s',
    priority: 77,
    domain: 'metal',
    titleKo: '철과 황의 백열 화합 (황화철 FeS)',
    titleEn: 'Iron + Sulfur Incandescent Synthesis (FeS)',
    categoryKo: '금속-비금속 화합',
    categoryEn: 'Metal Sulfidation',
    equation: 'Fe(s) + S(s) → FeS(s)',
    elements: ['Fe', 'S'],
    minTemp: 400,
    activationEa: 140,
    enthalpyNum: -100.0,
    enthalpy: '-100.0 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온성 금속 황화물',
    bondTypeEn: 'Ionic Metal Sulfide',
    geometryKo: 'FeS 결정쌍',
    geometryEn: 'FeS Crystal Pair',
    vfx: { type: 'flame', color1: '#ef4444', color2: '#f59e0b', flashColor: '#dc2626', intensity: 1.3, shake: 5 },
    explainKo: '철과 황을 가열하면 붉은 백열빛이 퍼지며 자성을 잃은 검은 황화철 화합물이 됩니다.',
    explainEn: 'Heated iron and sulfur glow red-hot and fuse into non-magnetic black iron(II) sulfide.',
    realWorldKo: '혼합물과 화합물의 성질 차이를 보여주는 가장 유명한 화학 실험입니다.',
    realWorldEn: 'Classic demonstration contrasting physical mixtures against true chemical compounds.',
    buildProducts: (counts) => {
      const chunk = Math.min(counts.Fe, counts.S) >= 2 ? 2 : 1;
      return { products: [{ formula: chunk > 1 ? `FeS (×${chunk})` : 'FeS', baseFormula: 'FeS', nameKo: '황화철(II)', nameEn: 'Iron(II) Sulfide', pHContribution: 0, ...makeIonicLattice('Fe', 'S', '²⁺', '²⁻', chunk, 245) }], used: { Fe: chunk, S: chunk } };
    }
  },
  {
    id: 'ag_s',
    priority: 76,
    domain: 'metal',
    titleKo: '은의 흑변 반응 (황화은 Ag₂S)',
    titleEn: 'Silver Tarnishing (Ag₂S)',
    categoryKo: '귀금속 황화 변색',
    categoryEn: 'Noble Metal Tarnishing',
    equation: '2Ag(s) + S(s) → Ag₂S(s)',
    elements: ['Ag', 'S'],
    minTemp: 25,
    activationEa: 45,
    enthalpyNum: -32.6,
    enthalpy: '-32.6 kJ/mol',
    exo: true,
    needsSpark: false,
    needsCatalyst: false,
    bondTypeKo: '이온성 황화 결합',
    bondTypeEn: 'Ionic Sulfide',
    geometryKo: '굽은형 Ag-S-Ag',
    geometryEn: 'Bent Ag₂S',
    vfx: { type: 'gas', color1: '#94a3b8', color2: '#475569', flashColor: '#cbd5e1', intensity: 0.7, shake: 2 },
    explainKo: '은은 산소에는 녹슬지 않지만 황을 만나면 검게 변색(황화은)됩니다.',
    explainEn: 'Silver resists oxygen but tarnishes black upon encountering sulfur to form Ag₂S.',
    realWorldKo: '은반지가 유황 온천이나 삶은 달걀을 만나면 검게 변하는 이유입니다.',
    realWorldEn: 'Why sterling silver jewelry darkens in sulfur hot springs or around eggs.',
    buildProducts: (counts) => {
      if (counts.Ag < 2 || counts.S < 1) return null;
      return {
        products: [{ formula: 'Ag₂S', baseFormula: 'Ag2S', nameKo: '황화은 (흑변)', nameEn: 'Silver Sulfide', pHContribution: 0, ...makeBent3('S', 'Ag', 105, 1, 1.36, 'ionic', '²⁻', '+', 252) }],
        used: { Ag: 2, S: 1 }
      };
    }
  },
  {
    id: 'h_s',
    priority: 75,
    domain: 'gas',
    titleKo: '수소와 황의 반응 (황화수소 H₂S)',
    titleEn: 'Hydrogen Sulfide Formation (H₂S)',
    categoryKo: '비금속 공유결합',
    categoryEn: 'Covalent Synthesis',
    equation: 'H₂(g) + S(s) → H₂S(g)',
    elements: ['H', 'S'],
    minTemp: 300,
    activationEa: 130,
    enthalpyNum: -20.6,
    enthalpy: '-20.6 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '극성 공유결합',
    bondTypeEn: 'Polar Covalent',
    geometryKo: '굽은형 (결합각 92°)',
    geometryEn: 'Bent (92°)',
    vfx: { type: 'gas', color1: '#eab308', color2: '#fef08a', flashColor: '#ca8a04', intensity: 0.9, shake: 3 },
    explainKo: '수소와 황이 결합해 물과 같은 족의 굽은형(92°) 황화수소 분자를 만듭니다.',
    explainEn: 'Hydrogen and sulfur combine into bent 92° hydrogen sulfide gas.',
    realWorldKo: '유황 온천과 화산 지대의 특유한 냄새를 만드는 기체입니다.',
    realWorldEn: 'Responsible for the distinctive aroma of volcanic fumaroles and sulfur springs.',
    buildProducts: (counts) => {
      if (counts.H < 2) return null;
      return { products: [{ formula: 'H₂S', baseFormula: 'H2S', nameKo: '황화수소', nameEn: 'Hydrogen Sulfide', pHContribution: -1.0, ...makeBent3('S', 'H', 92, 1, 1.24, 'covalent', '', '', 134) }], used: { H: 2, S: 1 } };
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

export const PRESETS: PresetDef[] = [
  { id: 'p_no', labelKo: '⚡ N + O (번개 산화)', labelEn: '⚡ N + O (Lightning)', items: ['N', 'O', 'O'], temp: 25, catalyst: false, aqueous: false, hintKo: '⚡ 전기 방전을 누르면 N₂+O₂ → 2NO 후 적갈색 NO₂로 연쇄 산화됩니다!', hintEn: 'Press ⚡ Spark for N₂+O₂ → 2NO cascading into brown NO₂!' },
  { id: 'p_h2o', labelKo: '💥 H + O (물 폭발)', labelEn: '💥 H + O (Water)', items: ['H', 'H', 'O'], temp: 25, catalyst: false, aqueous: false, hintKo: '⚡ 점화를 눌러 2H₂ + O₂ → 2H₂O 로켓 연소 폭발을 확인하세요!', hintEn: 'Ignite with ⚡ Spark to synthesize bent 104.5° H₂O!' },
  { id: 'p_nacl', labelKo: '🧂 Na + Cl (소금 큐브)', labelEn: '🧂 Na + Cl (Salt Cube)', items: ['Na', 'Na', 'Na', 'Na', 'Cl', 'Cl'], temp: 25, catalyst: false, aqueous: false, hintKo: '황색 불꽃과 함께 3D 정육면체 NaCl 결정 격자가 자동 조립됩니다!', hintEn: 'Golden flame self-assembles an 8-ion 3D cubic NaCl crystal!' },
  { id: 'p_goldrain', labelKo: '✨ Pb + I (황금비 앙금)', labelEn: '✨ Pb + I (Golden Rain)', items: ['Pb', 'I'], temp: 25, catalyst: false, aqueous: true, indicator: 'none', hintKo: '수용액 속에서 반짝이는 황금빛 PbI₂↓ 결정이 침전됩니다!', hintEn: 'Shimmering golden PbI₂↓ precipitates in aqueous solution!' },
  { id: 'p_neutral', labelKo: '🧪 산·염기 중화 (BTB)', labelEn: '🧪 Acid-Base (BTB)', items: ['H', 'Cl'], temp: 25, catalyst: false, aqueous: true, indicator: 'btb', hintKo: '① ⚡ 점화로 HCl(노란 산성) 생성 → ② Na 투입(NaOH 생성) → ③ pH 7.0 초록 중화!', hintEn: '1) ⚡ Spark for acidic HCl (yellow) → 2) Add Na → 3) Neutralizes to green pH 7.0!' },
  { id: 'p_cs_water', labelKo: '🌊 Cs + H₂O (세슘 폭발)', labelEn: '🌊 Cs + H₂O (Detonation)', items: ['Cs', 'Cs'], temp: 25, catalyst: false, aqueous: true, indicator: 'phenolphthalein', hintKo: '최강 알칼리 금속 세슘의 물 위 청자색 폭발(2Cs + 2H₂O → 2CsOH + H₂)과 페놀프탈레인 자홍색 변색!', hintEn: 'Cesium detonates on water (2Cs + 2H₂O → 2CsOH + H₂) and snaps Phenolphthalein bright magenta!' },
  { id: 'p_xef4', labelKo: '💎 Xe + F (비활성 깨기)', labelEn: '💎 Xe + F (XeF₄)', items: ['Xe', 'F', 'F'], temp: 450, catalyst: false, aqueous: false, hintKo: '비활성 기체 제논이 플루오린과 결합해 평면 정사각형 XeF₄가 됩니다!', hintEn: 'Noble gas xenon reacts with fluorine to form square-planar XeF₄!' },
  { id: 'p_haber', labelKo: '🏭 N + H (촉매 암모니아)', labelEn: '🏭 N + H (Haber-Bosch)', items: ['N', 'H', 'H', 'H'], temp: 450, catalyst: true, aqueous: false, hintKo: '에너지 다이어그램에서 촉매가 활성화 에너지 장벽을 낮추는 모습을 확인하세요!', hintEn: 'See the catalyst lower Ea on the live energy diagram!' },
  { id: 'p_sf6', labelKo: '🔷 S + F (정팔면체 SF₆)', labelEn: '🔷 S + F (Octahedral)', items: ['S', 'F', 'F', 'F'], temp: 25, catalyst: false, aqueous: false, hintKo: '6방향 90° 완벽 대칭 정팔면체 SF₆가 조립됩니다!', hintEn: 'Assembles perfectly symmetric octahedral SF₆!' },
  { id: 'p_bronze', labelKo: '⚔️ Cu + Sn (청동 합금)', labelEn: '⚔️ Cu + Sn (Bronze)', items: ['Cu', 'Sn'], temp: 1200, catalyst: false, aqueous: false, hintKo: '1,200°C 용융으로 구리와 주석이 청동 합금으로 융합됩니다!', hintEn: 'Melts copper and tin at 1,200°C into historic Bronze!' }
];
