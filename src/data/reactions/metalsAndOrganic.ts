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

export const METALS_AND_ORGANIC_REACTIONS: ReactionDef[] = [
  {
    id: 'feo_to_fe2o3',
    priority: 106,
    domain: 'metal',
    titleKo: '산화철(II)의 추가 산화 (적철석 Fe₂O₃)',
    titleEn: 'Oxidation of Wüstite (FeO → Fe₂O₃)',
    categoryKo: '금속 산화 연쇄 반응',
    categoryEn: 'Cascade Metal Oxidation',
    equation: '4FeO(s) + O₂(g) → 2Fe₂O₃(s)',
    requiresMolecules: { FeO: 4, O2: 1 },
    consumeMolecules: { FeO: 4, O2: 1 },
    minTemp: 450,
    activationEa: 145,
    enthalpyNum: -560.4,
    enthalpy: '-560.4 kJ/mol',
    exo: true,
    needsSpark: true,
    needsCatalyst: false,
    bondTypeKo: '이온성 금속 산화물',
    bondTypeEn: 'Ionic Metal Oxide',
    geometryKo: '적철석 산화철 클러스터',
    geometryEn: 'Hematite Fe₂O₃ Cluster',
    vfx: { type: 'sparkler', color1: '#fb923c', color2: '#ef4444', flashColor: '#f59e0b', intensity: 1.4, shake: 6, transferElectron: true },
    explainKo: '검은색 FeO의 Fe²⁺ 이온이 산소와 가열되며 전자 1개를 더 잃어 붉은 적철석(Fe₂O₃, Fe³⁺)으로 완전 산화됩니다.',
    explainEn: 'Fe²⁺ ions in black FeO oxidize further in O₂ to Fe³⁺, producing reddish-brown hematite (Fe₂O₃).',
    realWorldKo: '제철 공정과 자연 풍화에서 철 광석이 붉은 녹으로 변하는 대표 산화 단계입니다.',
    realWorldEn: 'Explains how dark iron-bearing minerals weather into rusty red iron(III) oxide.',
    buildMoleculeProducts: () => [
      { formula: 'Fe₂O₃', baseFormula: 'Fe2O3', nameKo: '산화철(III)', nameEn: 'Iron(III) Oxide', pHContribution: 0, ...makeSesquioxide('Fe', 'O', '³⁺', '²⁻', 194) },
      { formula: 'Fe₂O₃', baseFormula: 'Fe2O3', nameKo: '산화철(III)', nameEn: 'Iron(III) Oxide', pHContribution: 0, ...makeSesquioxide('Fe', 'O', '³⁺', '²⁻', 194) }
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
  }
];
