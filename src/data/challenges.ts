import { MoleculeInstance } from '../types/chemistry';

export type PuzzleDifficulty = 'easy' | 'pro' | 'master';

export interface PuzzleEvalContext {
  lastReactionId: string;
  molecules: MoleculeInstance[];
  aqueous: boolean;
  temp: number;
  catalyst: boolean;
  pH: number;
}

export interface SynthesisPuzzle {
  id: string;
  difficulty: PuzzleDifficulty;
  targetFormula: string;
  titleKo: string;
  titleEn: string;
  clueKo: string;
  clueEn: string;
  spoilerHintKo: string;
  spoilerHintEn: string;
  parDrops: number;
  /** Raw element symbols that are legitimate reaction products (not wasted input) */
  allowedRawByproducts?: string[];
  isSolved: (ctx: PuzzleEvalContext) => boolean;
}

export interface RushTarget {
  id: string;
  targetFormula: string;
  clueKo: string;
  clueEn: string;
  hintKo: string;
  hintEn: string;
  points: number;
  bonusSec: number;
  isSolved: (ctx: PuzzleEvalContext) => boolean;
}

export const SYNTHESIS_PUZZLES: SynthesisPuzzle[] = [
  {
    id: 'pz_water',
    difficulty: 'easy',
    targetFormula: 'H₂O',
    titleKo: '로켓 연료: 굽은형 물 분자',
    titleEn: 'Rocket Fuel: Bent Water',
    clueKo: '104.5° 굽은형(AX₂E₂) 극성 분자를 남는 원자 없이 합성하세요.',
    clueEn: 'Synthesize 104.5° bent (AX₂E₂) polar water with zero leftover atoms.',
    spoilerHintKo: 'H 2회 + O 1회 투입 후 ⚡ 방전·점화!',
    spoilerHintEn: 'Drop 2× H + 1× O, then press ⚡ Spark!',
    parDrops: 3,
    isSolved: ({ lastReactionId, molecules }) =>
      lastReactionId === 'h_o' || molecules.some(m => m.baseFormula === 'H2O')
  },
  {
    id: 'pz_hf_boom',
    difficulty: 'easy',
    targetFormula: 'HF',
    titleKo: '점화 불필요! 최강 할로젠 폭발',
    titleEn: 'No Spark Needed: Instant Halide',
    clueKo: '상온에서도 스파크 없이 즉시 결합하는 초강력 극성 할로젠화 수소를 만드세요.',
    clueEn: 'Synthesize the hydrogen halide that detonates spontaneously at 25°C.',
    spoilerHintKo: 'H 1회 + F 1회 투입 (상온 자동 반응)',
    spoilerHintEn: 'Drop 1× H + 1× F at room temperature.',
    parDrops: 2,
    isSolved: ({ lastReactionId, molecules }) =>
      lastReactionId === 'h_f' || molecules.some(m => m.baseFormula === 'HF')
  },
  {
    id: 'pz_salt_cube',
    difficulty: 'easy',
    targetFormula: 'NaCl (×4)',
    titleKo: '8이온 3D 정육면체 소금 결정',
    titleEn: '8-Ion 3D Cubic Salt Lattice',
    clueKo: '알칼리 금속과 황록색 할로젠 기체로 8개 이온(×4 쌍) 정육면체 결정을 조립하세요.',
    clueEn: 'Self-assemble a 4-pair (8-ion) 3D cubic NaCl crystal lattice.',
    spoilerHintKo: '건조 상태에서 Na 4회 + Cl 2회 투입!',
    spoilerHintEn: 'In dry mode, drop 4× Na + 2× Cl!',
    parDrops: 6,
    isSolved: ({ molecules }) =>
      molecules.some(m => m.baseFormula === 'NaCl' && m.crystalPairs >= 4)
  },
  {
    id: 'pz_mg_flare',
    difficulty: 'easy',
    targetFormula: 'MgO',
    titleKo: '눈부신 순백색 섬광탄',
    titleEn: 'Blinding White UV Flare',
    clueKo: '조명탄에 쓰이는 알칼리 토금속을 산소와 연소시켜 고융점 이온 결정을 만드세요.',
    clueEn: 'Burn the flare alkaline-earth metal in oxygen to form MgO.',
    spoilerHintKo: 'Mg 2회 + O 1회 투입 후 ⚡ 방전 또는 500°C 가열!',
    spoilerHintEn: 'Drop 2× Mg + 1× O, then press ⚡ Spark (or heat ≥500°C).',
    parDrops: 3,
    isSolved: ({ lastReactionId, molecules }) =>
      lastReactionId === 'mg_o' || molecules.some(m => m.baseFormula === 'MgO')
  },
  {
    id: 'pz_golden_rain',
    difficulty: 'easy',
    targetFormula: 'PbI₂↓',
    titleKo: '황금비 결정 침전',
    titleEn: 'Golden Rain Precipitate',
    clueKo: '수용액 속에서 중금속 양이온과 보라색 할로젠을 결합해 황금빛 앙금을 가라앉히세요.',
    clueEn: 'Precipitate shimmering golden PbI₂↓ crystals inside aqueous solution.',
    spoilerHintKo: '💧 수용액 ON → Pb 1회 + I 1회 투입!',
    spoilerHintEn: 'Enable 💧 Water ON, then drop 1× Pb + 1× I!',
    parDrops: 2,
    isSolved: ({ lastReactionId, molecules }) =>
      lastReactionId === 'pb_i_precip' || molecules.some(m => m.isPrecipitate && m.baseFormula === 'PbI2')
  },
  {
    id: 'pz_octahedral_sf6',
    difficulty: 'pro',
    targetFormula: 'SF₆',
    titleKo: '완벽한 대칭: 정팔면체 절연 기체',
    titleEn: 'Perfect Symmetry: Octahedral SF₆',
    clueKo: '옥텟 규칙을 확장해 6방향 90° 정팔면체(AX₆) 무극성 분자를 정확히 조립하세요.',
    clueEn: 'Expand the octet into a symmetric 90° octahedral (AX₆) SF₆ molecule.',
    spoilerHintKo: 'S 1회 + F 3회 투입 (SF₂ → SF₄ → SF₆ 연쇄 완성)',
    spoilerHintEn: 'Drop 1× S + 3× F (cascades SF₂ → SF₄ → SF₆).',
    parDrops: 4,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'SF6')
  },
  {
    id: 'pz_lightning_no2',
    difficulty: 'pro',
    targetFormula: 'NO₂',
    titleKo: '번개 질소 고정 2단계 연쇄',
    titleEn: '2-Stage Lightning Nitrogen Fixation',
    clueKo: 'N≡N 삼중 결합을 번개로 끊어 NO를 만든 뒤, 즉시 적갈색 NO₂로 연쇄 산화시키세요.',
    clueEn: 'Snap N≡N with lightning to form NO and cascade directly into brown NO₂.',
    spoilerHintKo: 'N 1회 + O 2회 투입 후 ⚡ 방전!',
    spoilerHintEn: 'Drop 1× N + 2× O, then hit ⚡ Spark!',
    parDrops: 3,
    isSolved: ({ lastReactionId, molecules }) =>
      lastReactionId === 'no_to_no2' || molecules.some(m => m.baseFormula === 'NO2')
  },
  {
    id: 'pz_haber_nh3',
    difficulty: 'pro',
    targetFormula: 'NH₃',
    titleKo: '하버-보슈 촉매 암모니아',
    titleEn: 'Haber-Bosch Catalytic Ammonia',
    clueKo: '촉매로 활성화 에너지(Eₐ) 장벽을 낮추고 가열해 삼각뿔(AX₃E) NH₃를 합성하세요.',
    clueEn: 'Lower Eₐ with a catalyst and heat to synthesize trigonal pyramidal NH₃.',
    spoilerHintKo: '⚗ 촉매 ON + 450°C 이상 + N 1회 + H 3회 투입!',
    spoilerHintEn: 'Enable ⚗ Catalyst ON + ≥450°C, then drop 1× N + 3× H!',
    parDrops: 4,
    isSolved: ({ lastReactionId, molecules }) =>
      lastReactionId === 'n_h' || molecules.some(m => m.baseFormula === 'NH3')
  },
  {
    id: 'pz_superoxide_ko2',
    difficulty: 'pro',
    targetFormula: 'KO₂',
    titleKo: '우주복 산소 재생기: 초과산화 칼륨',
    titleEn: 'Space-Suit Rebreather: KO₂',
    clueKo: '칼륨과 과잉 산소를 반응시켜 O₂⁻ 라디칼 음이온을 가진 KO₂를 만드세요.',
    clueEn: 'React Potassium with O₂ to form potassium superoxide (KO₂).',
    spoilerHintKo: '건조 상태에서 K 1회 + O 1회 투입 후 ⚡ 점화 (또는 200°C)!',
    spoilerHintEn: 'In dry mode, drop 1× K + 1× O, then press ⚡ Spark!',
    parDrops: 2,
    isSolved: ({ lastReactionId, molecules }) =>
      lastReactionId === 'k_o' || molecules.some(m => m.baseFormula === 'KO2')
  },
  {
    id: 'pz_cesium_water',
    difficulty: 'pro',
    targetFormula: 'CsOH',
    titleKo: '최강 알칼리 금속의 수중 폭발',
    titleEn: 'Cesium Detonation on Water',
    clueKo: '가장 반응성이 큰 알칼리 금속을 물에 던져 강염기 수용액과 수소를 폭발적으로 생성하세요.',
    clueEn: 'Detonate the most reactive alkali metal in water to form CsOH + H₂.',
    spoilerHintKo: '💧 수용액 ON + Cs 2회 투입!',
    spoilerHintEn: 'Enable 💧 Water ON, then drop 2× Cs!',
    parDrops: 2,
    allowedRawByproducts: ['H'],
    isSolved: ({ lastReactionId, molecules }) =>
      lastReactionId === 'cs_h2o' && molecules.some(m => m.baseFormula === 'CsOH')
  },
  {
    id: 'pz_neutralize',
    difficulty: 'master',
    targetFormula: 'NaCl(aq) + H₂O',
    titleKo: '산·염기 정밀 적정 중화',
    titleEn: 'Precision Acid-Base Neutralization',
    clueKo: '수용액에서 강산(HCl)을 먼저 합성한 뒤, 강염기(NaOH)와 1:1 당량 중화 반응을 일으키세요.',
    clueEn: 'Synthesize HCl in water, then neutralize stoichiometrically with NaOH.',
    spoilerHintKo: '💧 수용액 ON → H 1회 + Cl 1회 + ⚡ 방전(2 HCl) → Na 2회 투입!',
    spoilerHintEn: '💧 Water ON → 1× H + 1× Cl + ⚡ Spark (2 HCl) → drop 2× Na!',
    parDrops: 4,
    allowedRawByproducts: ['H'],
    isSolved: ({ lastReactionId }) =>
      lastReactionId === 'hcl_naoh' || lastReactionId === 'hcl_koh'
  },
  {
    id: 'pz_methane_burn',
    difficulty: 'master',
    targetFormula: 'CH₄ → CO₂ + 2H₂O',
    titleKo: '메탄 합성 후 완전 연소',
    titleEn: 'Methane Synthesis & Combustion',
    clueKo: '탄소와 수소로 정사면체 CH₄를 먼저 만든 뒤, 정확한 산소 비율로 완전 연소시키세요.',
    clueEn: 'First synthesize tetrahedral CH₄, then combust it completely with O₂.',
    spoilerHintKo: '⚗ 촉매 ON + 600°C → C 1회 + H 2회(CH₄) → O 2회 추가 후 ⚡ 점화!',
    spoilerHintEn: '⚗ Catalyst ON + 600°C → 1× C + 2× H (CH₄) → add 2× O + ⚡ Spark!',
    parDrops: 5,
    isSolved: ({ lastReactionId }) => lastReactionId === 'ch4_burn'
  },
  {
    id: 'pz_noble_xef4',
    difficulty: 'master',
    targetFormula: 'XeF₄',
    titleKo: '비활성 기체의 금기 파괴 (AX₄E₂)',
    titleEn: 'Break the Noble-Gas Rule: XeF₄',
    clueKo: '비활성 기체 제논을 고온에서 플루오린화하여 평면 정사각형(AX₄E₂) 결정을 만드세요.',
    clueEn: 'Fluorinate noble gas Xenon at high temp into square-planar (AX₄E₂) XeF₄.',
    spoilerHintKo: '450°C 가열 + Xe 1회 + F 2회 투입!',
    spoilerHintEn: 'Heat to 450°C, then drop 1× Xe + 2× F!',
    parDrops: 3,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'XeF4')
  },
  {
    id: 'pz_bronze_forge',
    difficulty: 'master',
    targetFormula: 'Cu·Sn',
    titleKo: '청동기 야금술: 1,200°C 용광로',
    titleEn: 'Bronze Age Metallurgy: Cu·Sn',
    clueKo: '건조 용광로 1,000°C 이상에서 두 금속을 녹여 자유전자 바다 청동 합금을 주조하세요.',
    clueEn: 'Melt Copper and Tin above 1,000°C in a dry furnace to forge Bronze.',
    spoilerHintKo: '💧 수용액 OFF + 1,200°C 가열 + Cu 1회 + Sn 1회!',
    spoilerHintEn: '💧 Water OFF + heat to 1,200°C + drop 1× Cu + 1× Sn!',
    parDrops: 2,
    isSolved: ({ lastReactionId }) => lastReactionId === 'alloy_Cu_Sn'
  },
  {
    id: 'pz_p4o10_cage',
    difficulty: 'master',
    targetFormula: 'P₄O₁₀',
    titleKo: '14원자 아다만탄 새장 결정',
    titleEn: '14-Atom Adamantane Cage: P₄O₁₀',
    clueKo: '인 원자 4개와 산소 원자 10개를 정확히 맞춰 입체 새장 구조 오산화 이인을 합성하세요.',
    clueEn: 'Combine exact 4 P and 5 O₂ to build the 14-atom P₄O₁₀ tetrahedral cage.',
    spoilerHintKo: 'P 4회 + O 5회 투입 (상온 자연 발화!)',
    spoilerHintEn: 'Drop 4× P + 5× O (spontaneous white smoke ignition!).',
    parDrops: 9,
    isSolved: ({ lastReactionId, molecules }) =>
      lastReactionId === 'p_o' || molecules.some(m => m.baseFormula === 'P4O10')
  }
];

export const RUSH_TARGETS: RushTarget[] = [
  {
    id: 'rush_hf',
    targetFormula: 'HF',
    clueKo: '상온 즉각 폭발 할로젠화 수소',
    clueEn: 'Instant room-temp hydrogen fluoride',
    hintKo: 'H + F',
    hintEn: 'H + F',
    points: 100,
    bonusSec: 4,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'HF')
  },
  {
    id: 'rush_h2o',
    targetFormula: 'H₂O',
    clueKo: '수소 + 산소 로켓 점화',
    clueEn: 'Ignite hydrogen + oxygen into water',
    hintKo: '2×H + O + ⚡',
    hintEn: '2×H + O + ⚡',
    points: 110,
    bonusSec: 5,
    isSolved: ({ lastReactionId }) => lastReactionId === 'h_o'
  },
  {
    id: 'rush_nacl',
    targetFormula: 'NaCl',
    clueKo: '소금 이온 결합 결정',
    clueEn: 'Sodium chloride ionic salt',
    hintKo: 'Na + Cl',
    hintEn: 'Na + Cl',
    points: 100,
    bonusSec: 4,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'NaCl')
  },
  {
    id: 'rush_co2',
    targetFormula: 'CO₂',
    clueKo: '탄소 완전 연소 (선형 180°)',
    clueEn: 'Complete carbon combustion (180°)',
    hintKo: 'C + O + ⚡',
    hintEn: 'C + O + ⚡',
    points: 110,
    bonusSec: 4,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'CO2')
  },
  {
    id: 'rush_mgo',
    targetFormula: 'MgO',
    clueKo: '백색 섬광 마그네슘 산화',
    clueEn: 'Blinding white magnesium oxide',
    hintKo: 'Mg + O + ⚡',
    hintEn: 'Mg + O + ⚡',
    points: 110,
    bonusSec: 4,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'MgO')
  },
  {
    id: 'rush_pbi2',
    targetFormula: 'PbI₂↓',
    clueKo: '수용액 황금비 앙금 침전',
    clueEn: 'Aqueous Golden Rain precipitate',
    hintKo: '💧 + Pb + I',
    hintEn: '💧 + Pb + I',
    points: 130,
    bonusSec: 5,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'PbI2')
  },
  {
    id: 'rush_agcl',
    targetFormula: 'AgCl↓',
    clueKo: '수용액 백색 염화은 앙금',
    clueEn: 'White silver chloride precipitate in water',
    hintKo: '💧 + Ag + Cl',
    hintEn: '💧 + Ag + Cl',
    points: 130,
    bonusSec: 5,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'AgCl')
  },
  {
    id: 'rush_so2',
    targetFormula: 'SO₂',
    clueKo: '파란 불꽃 이산화 황 (119°)',
    clueEn: 'Blue-flame sulfur dioxide',
    hintKo: 'S + O + ⚡',
    hintEn: 'S + O + ⚡',
    points: 110,
    bonusSec: 4,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'SO2')
  },
  {
    id: 'rush_sf6',
    targetFormula: 'SF₆',
    clueKo: '정팔면체(AX₆) 플루오린화 황',
    clueEn: 'Octahedral SF₆ gas',
    hintKo: 'S + 3×F',
    hintEn: 'S + 3×F',
    points: 150,
    bonusSec: 6,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'SF6')
  },
  {
    id: 'rush_xef4',
    targetFormula: 'XeF₄',
    clueKo: '고온 비활성 기체 화합물 (≥400°C)',
    clueEn: 'High-temp noble-gas fluoride (≥400°C)',
    hintKo: '450°C + Xe + 2×F',
    hintEn: '450°C + Xe + 2×F',
    points: 170,
    bonusSec: 6,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'XeF4')
  },
  {
    id: 'rush_nh3',
    targetFormula: 'NH₃',
    clueKo: '촉매 + 고온 하버-보슈 암모니아',
    clueEn: 'Catalyzed high-temp ammonia',
    hintKo: '⚗ + 450°C + N + 3×H',
    hintEn: '⚗ + 450°C + N + 3×H',
    points: 160,
    bonusSec: 6,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'NH3')
  },
  {
    id: 'rush_naoh',
    targetFormula: 'NaOH',
    clueKo: '나트륨 + 물 폭발 염기 생성',
    clueEn: 'Sodium explosion in water',
    hintKo: '💧 + Na',
    hintEn: '💧 + Na',
    points: 120,
    bonusSec: 4,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'NaOH')
  },
  {
    id: 'rush_hcl',
    targetFormula: 'HCl',
    clueKo: '수소 + 염소 광화학 점화',
    clueEn: 'Hydrogen + chlorine spark synthesis',
    hintKo: 'H + Cl + ⚡',
    hintEn: 'H + Cl + ⚡',
    points: 110,
    bonusSec: 4,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'HCl')
  },
  {
    id: 'rush_cuo',
    targetFormula: 'CuO',
    clueKo: '청록색 불꽃 산화 구리(II)',
    clueEn: 'Emerald-cyan flame copper oxide',
    hintKo: 'Cu + O + ⚡',
    hintEn: 'Cu + O + ⚡',
    points: 115,
    bonusSec: 4,
    isSolved: ({ molecules }) => molecules.some(m => m.baseFormula === 'CuO')
  },
  {
    id: 'rush_neon',
    targetFormula: 'Ne* (hν)',
    clueKo: '네온 플라즈마 방전 발광',
    clueEn: 'Neon sign plasma discharge',
    hintKo: 'Ne 단독 + ⚡',
    hintEn: 'Ne alone + ⚡',
    points: 125,
    bonusSec: 4,
    isSolved: ({ lastReactionId }) => lastReactionId === 'plasma_ne'
  },
  {
    id: 'rush_bronze',
    targetFormula: 'Cu·Sn',
    clueKo: '1,000°C 이상 건조 청동 합금',
    clueEn: 'Dry furnace ≥1,000°C Bronze alloy',
    hintKo: '1200°C + Cu + Sn',
    hintEn: '1200°C + Cu + Sn',
    points: 165,
    bonusSec: 6,
    isSolved: ({ lastReactionId }) => lastReactionId === 'alloy_Cu_Sn'
  }
];

export function getTodayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyPuzzle(dateKey = getTodayDateKey()): SynthesisPuzzle {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const idx = (hash >>> 0) % SYNTHESIS_PUZZLES.length;
  return SYNTHESIS_PUZZLES[idx];
}
