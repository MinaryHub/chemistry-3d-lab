import { ELEMENTS } from '../elements';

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

export interface ReplayStage {
  items: string[];
  temp?: number;
  catalyst?: boolean;
  aqueous?: boolean;
  indicator?: 'none' | 'btb' | 'phenolphthalein';
  spark?: boolean;
}

export const KNOWN_REACTION_TOTAL = 76;

export const ALLOY_NAMES: Record<string, { ko: string; en: string; descKo: string; descEn: string }> = {
  Cu_Sn: { ko: '청동 (Bronze)', en: 'Bronze', descKo: '구리와 주석을 녹여 만든 청동은 순수 구리보다 훨씬 단단해 청동기 문명을 열었습니다.', descEn: 'Forged from copper and tin, bronze is far harder than pure copper and launched the Bronze Age.' },
  Cu_Zn: { ko: '황동 (Brass)', en: 'Brass', descKo: '구리와 아연의 황금빛 합금으로, 뛰어난 음향 공명 덕분에 금관악기와 장식품에 쓰입니다.', descEn: 'Golden copper-zinc alloy prized for acoustic resonance in brass instruments and precision fittings.' },
  Cr_Fe: { ko: '스테인리스강 (Stainless Steel)', en: 'Stainless Steel', descKo: '철에 크로뮴을 합금하면 표면에 얇은 산화크로뮴 부동태 막이 생겨 녹슬지 않습니다.', descEn: 'Alloying chromium into iron forms a passive Cr₂O₃ shield that prevents rust and corrosion.' },
  Fe_Ni: { ko: '인바 / 니켈강 (Nickel Steel)', en: 'Nickel Steel', descKo: '철과 니켈의 고강도 합금으로 운석 철의 주성분이기도 합니다.', descEn: 'High-strength iron-nickel alloy also naturally found in metallic meteorites.' },
  Ag_Au: { ko: '일렉트럼 (Electrum)', en: 'Electrum', descKo: '금과 은의 천연 합금으로 고대 리디아 최초의 주화를 만드는 데 사용되었습니다.', descEn: 'Natural alloy of gold and silver used to strike the world’s earliest coins in ancient Lydia.' },
  Al_Mg: { ko: '마그날륨 (Magnalium)', en: 'Magnalium', descKo: '알루미늄과 마그네슘의 초경량 항공기·드론 합금입니다.', descEn: 'Ultralight aluminum-magnesium aerospace alloy with high strength-to-weight ratio.' }
};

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

const STATIC_REPLAY_RECIPES: Record<string, ReplayStage[]> = {
  // Multi-stage aqueous & cascading reactions
  hcl_naoh: [
    { items: ['H', 'Cl'], temp: 25, aqueous: true, indicator: 'btb', spark: true },
    { items: ['Na', 'Na'], aqueous: true }
  ],
  hcl_koh: [
    { items: ['H', 'Cl'], temp: 25, aqueous: true, indicator: 'btb', spark: true },
    { items: ['K', 'K'], aqueous: true }
  ],
  zn_hcl: [
    { items: ['H', 'Cl'], temp: 25, aqueous: true, spark: true },
    { items: ['Zn'], aqueous: true }
  ],
  mg_hcl: [
    { items: ['H', 'Cl'], temp: 25, aqueous: true, spark: true },
    { items: ['Mg'], aqueous: true }
  ],
  fe_cucl2: [
    { items: ['Cu', 'Cl'], temp: 250, spark: true },
    { items: ['Fe'], temp: 25, aqueous: true }
  ],
  co2_h2o: [
    { items: ['C', 'O'], temp: 600, aqueous: false, spark: true },
    { items: [], temp: 25, aqueous: true, indicator: 'btb' }
  ],
  cao_h2o: [
    { items: ['Ca', 'O'], temp: 400, aqueous: false, spark: true },
    { items: [], temp: 25, aqueous: true, indicator: 'btb' }
  ],
  ch4_burn: [
    { items: ['C', 'H', 'H'], temp: 600, catalyst: true },
    { items: ['O', 'O'], temp: 600, spark: true }
  ],
  no_to_no2: [
    { items: ['N', 'O', 'O'], temp: 25, spark: true }
  ],
  so2_to_so3: [
    { items: ['S', 'O'], temp: 450, catalyst: false, spark: true },
    { items: ['S', 'O', 'O'], temp: 450, catalyst: true }
  ],
  sf2_to_sf4: [
    { items: ['S', 'F'], temp: 25 },
    { items: ['F'], temp: 25 }
  ],
  sf4_to_sf6: [
    { items: ['S', 'F', 'F'], temp: 25 },
    { items: ['F'], temp: 25 }
  ],
  xef2_to_xef4: [
    { items: ['Xe', 'F'], temp: 450 },
    { items: ['F'], temp: 450 }
  ],
  co_to_co2: [
    { items: ['C', 'O'], temp: 600, spark: true }
  ],
  feo_to_fe2o3: [
    { items: ['Fe', 'Fe', 'O', 'O', 'O'], temp: 550, spark: true }
  ],
  na_h2o_mol: [
    { items: ['H', 'H', 'O'], temp: 25, spark: true },
    { items: ['Na', 'Na'], temp: 25 }
  ],
  // Primary elemental & override IDs
  n_o: [{ items: ['N', 'O'], temp: 25, spark: true }],
  h_o: [{ items: ['H', 'H', 'O'], temp: 25, spark: true }],
  xe_f: [{ items: ['Xe', 'F', 'F'], temp: 450 }],
  xe_f2: [{ items: ['Xe', 'F'], temp: 450 }],
  na_cl: [{ items: ['Na', 'Na', 'Na', 'Na', 'Cl', 'Cl'], temp: 25 }],
  k_cl: [{ items: ['K', 'K', 'Cl'], temp: 25 }],
  li_cl: [{ items: ['Li', 'Li', 'Cl'], temp: 25 }],
  mg_o: [{ items: ['Mg', 'Mg', 'O'], temp: 500, spark: true }],
  ba_o: [{ items: ['Ba', 'Ba', 'O'], temp: 350, spark: true }],
  c_o: [{ items: ['C', 'O'], temp: 600, spark: true }],
  c_o_incomplete: [{ items: ['C', 'C', 'O'], temp: 600, spark: true }],
  n_h: [{ items: ['N', 'H', 'H', 'H'], temp: 450, catalyst: true }],
  c_h: [{ items: ['C', 'H', 'H'], temp: 600, catalyst: true }],
  c_h_acetylene: [{ items: ['C', 'C', 'H'], temp: 600, catalyst: true }],
  s_o: [{ items: ['S', 'O'], temp: 300, spark: true }],
  fe_o: [{ items: ['Fe', 'Fe', 'O', 'O'], temp: 550, spark: true }],
  fe_o_wustite: [{ items: ['Fe', 'O'], temp: 550, spark: true }],
  cu_o: [{ items: ['Cu', 'Cu', 'O'], temp: 400, spark: true }],
  cu_cl: [{ items: ['Cu', 'Cl'], temp: 250, spark: true }],
  ti_o: [{ items: ['Ti', 'O'], temp: 650, spark: true }],
  p_o: [{ items: ['P', 'P', 'P', 'P', 'O', 'O', 'O', 'O', 'O'], temp: 25 }],
  p_o_trioxide: [{ items: ['P', 'P', 'P', 'P', 'O', 'O', 'O'], temp: 25 }],
  h_cl: [{ items: ['H', 'Cl'], temp: 300, spark: true }],
  h_f: [{ items: ['H', 'F'], temp: 25 }],
  h_br: [{ items: ['H', 'Br'], temp: 350, spark: true }],
  s_f: [{ items: ['S', 'F', 'F', 'F'], temp: 25 }],
  s_f4: [{ items: ['S', 'F', 'F'], temp: 25 }],
  s_f2: [{ items: ['S', 'F'], temp: 25 }],
  al_o: [{ items: ['Al', 'Al', 'O', 'O'], temp: 750, spark: true }],
  al_br: [{ items: ['Al', 'Br', 'Br'], temp: 25 }],
  si_o: [{ items: ['Si', 'O'], temp: 850, spark: true }],
  ca_o: [{ items: ['Ca', 'Ca', 'O'], temp: 350, spark: true }],
  na_o: [{ items: ['Na', 'Na', 'O'], temp: 200, spark: true }],
  na_o_oxide: [{ items: ['Na', 'Na', 'O'], temp: 200, spark: true }],
  k_o: [{ items: ['K', 'O'], temp: 150, spark: true }],
  li_o: [{ items: ['Li', 'Li', 'O'], temp: 250, spark: true }],
  fe_s: [{ items: ['Fe', 'S'], temp: 450, spark: true }],
  ag_s: [{ items: ['Ag', 'Ag', 'S'], temp: 25 }],
  h_s: [{ items: ['H', 'S'], temp: 350, spark: true }],
  pb_i_precip: [{ items: ['Pb', 'I'], temp: 25, aqueous: true, indicator: 'none' }],
  ag_cl_precip: [{ items: ['Ag', 'Cl'], temp: 25, aqueous: true, indicator: 'none' }],
  ag_i_precip: [{ items: ['Ag', 'I'], temp: 25, aqueous: true, indicator: 'none' }],
  cs_h2o: [{ items: ['Cs', 'Cs'], temp: 25, aqueous: true, indicator: 'phenolphthalein' }],
  k_h2o: [{ items: ['K', 'K'], temp: 25, aqueous: true, indicator: 'phenolphthalein' }],
  na_h2o: [{ items: ['Na', 'Na'], temp: 25, aqueous: true, indicator: 'phenolphthalein' }],
  li_h2o: [{ items: ['Li', 'Li'], temp: 25, aqueous: true, indicator: 'phenolphthalein' }]
};

function findElementSymbolCI(raw: string): string | null {
  const lower = raw.toLowerCase();
  return Object.keys(ELEMENTS).find(k => k.toLowerCase() === lower) ?? null;
}

export function getReplayRecipeForReaction(reactionId: string): ReplayStage[] | null {
  if (STATIC_REPLAY_RECIPES[reactionId]) return STATIC_REPLAY_RECIPES[reactionId];

  if (reactionId.startsWith('f_')) {
    const sym = findElementSymbolCI(reactionId.slice(2));
    if (!sym) return null;
    if (sym === 'Si') return [{ items: ['Si', 'F', 'F'], temp: 25 }];
    if (['Ba', 'Ca', 'Mg', 'Cu', 'Zn'].includes(sym)) return [{ items: [sym, 'F'], temp: 25 }];
    if (['Al', 'Fe'].includes(sym)) return [{ items: [sym, 'F', 'F'], temp: 25 }];
    return [{ items: [sym, sym, 'F'], temp: 25 }];
  }

  if (reactionId.startsWith('cl_')) {
    const sym = findElementSymbolCI(reactionId.slice(3));
    if (!sym) return null;
    if (['Al', 'Fe'].includes(sym)) return [{ items: [sym, 'Cl', 'Cl'], temp: 250, spark: true }];
    if (['Cs', 'Ag', 'Na', 'K', 'Li'].includes(sym)) return [{ items: [sym, sym, 'Cl'], temp: 250, spark: true }];
    return [{ items: [sym, 'Cl'], temp: 250, spark: true }];
  }

  if (reactionId.startsWith('alloy_')) {
    const parts = reactionId.slice(6).split('_');
    if (parts.length === 2 && ELEMENTS[parts[0]] && ELEMENTS[parts[1]]) {
      return [{ items: [parts[0], parts[1]], temp: 1200 }];
    }
    return null;
  }

  if (reactionId.startsWith('plasma_')) {
    const sym = findElementSymbolCI(reactionId.slice(7));
    if (!sym) return null;
    return [{ items: [sym], temp: 25, spark: true }];
  }

  return null;
}

export const MISSION_SETUP_RECIPES: Record<string, ReplayStage> = {
  m_lightning_no2: { items: ['N', 'O', 'O'], temp: 25, catalyst: false, aqueous: false },
  m_salt_cube: { items: ['Na', 'Na', 'Na', 'Na', 'Cl', 'Cl'], temp: 25, catalyst: false, aqueous: false },
  m_water_boom: { items: ['H', 'H', 'O'], temp: 25, catalyst: false, aqueous: false },
  m_alkali_water: { items: ['Na', 'Na'], temp: 25, catalyst: false, aqueous: true, indicator: 'phenolphthalein' },
  m_neutralization: { items: ['H', 'Cl'], temp: 25, catalyst: false, aqueous: true, indicator: 'btb' },
  m_golden_rain: { items: ['Pb', 'I'], temp: 25, catalyst: false, aqueous: true, indicator: 'none' },
  m_haber_bosch: { items: ['N', 'H', 'H', 'H'], temp: 450, catalyst: false, aqueous: false },
  m_flame_colors: { items: ['Cu', 'O'], temp: 25, catalyst: false, aqueous: false },
  m_methane_burn: { items: ['C', 'H', 'H'], temp: 600, catalyst: true, aqueous: false },
  m_noble_break: { items: ['Xe', 'F', 'F'], temp: 450, catalyst: false, aqueous: false },
  m_octahedral_sf6: { items: ['S', 'F', 'F', 'F'], temp: 25, catalyst: false, aqueous: false },
  m_alloy_forge: { items: ['Cu', 'Sn'], temp: 25, catalyst: false, aqueous: false }
};
