import { MissionDef } from '../types/chemistry';

export const MISSIONS: MissionDef[] = [
  {
    id: 'm_lightning_no2',
    level: 1,
    titleKo: '번개로 공기 속 질소 고정하기',
    titleEn: 'Fix Atmospheric Nitrogen with Lightning',
    descKo: '질소(N₂)와 산소(O₂)를 섞고 전기 방전으로 NO를 만든 뒤, 연쇄 산화로 적갈색 NO₂까지 완성하세요.',
    descEn: 'Mix N₂ and O₂, trigger electric discharge to form NO, and cascade into reddish-brown NO₂.',
    hintKo: 'N 1회, O 2회 투입 후 ⚡ 전기 방전을 눌러보세요.',
    hintEn: 'Add 1× N and 2× O, then press ⚡ Spark / Ignite.',
    targetReactionIds: ['no_to_no2'],
    rewardXp: 100
  },
  {
    id: 'm_salt_cube',
    level: 1,
    titleKo: '3D 정육면체 소금 결정 조립',
    titleEn: 'Assemble a 3D Cubic Salt Crystal',
    descKo: '나트륨(Na)과 염소(Cl₂)를 충분히 반응시켜 8개 이온이 모인 정육면체 NaCl 결정 격자를 만드세요.',
    descEn: 'Combine Na and Cl₂ to grow an 8-ion 3D cubic NaCl crystal lattice.',
    hintKo: 'Na를 4번, Cl을 2번 투입하면 자동으로 정육면체(×4 결정)로 합쳐집니다.',
    hintEn: 'Add 4× Na and 2× Cl to self-assemble the 4-pair NaCl cube.',
    checkCustom: ({ molecules }) => molecules.some(m => m.baseFormula === 'NaCl' && m.crystalPairs >= 4),
    rewardXp: 120
  },
  {
    id: 'm_water_boom',
    level: 1,
    titleKo: '로켓 추진 연소: 물 생성',
    titleEn: 'Rocket Engine Combustion: Synthesize H₂O',
    descKo: '수소와 산소에 활성화 에너지를 가해 104.5° 굽은형 물 분자(H₂O)를 합성하세요.',
    descEn: 'Ignite H₂ and O₂ to synthesize bent 104.5° water molecules.',
    hintKo: 'H 2회, O 1회 투입 후 ⚡ 점화를 누르세요.',
    hintEn: 'Add 2× H and 1× O, then ignite with ⚡ Spark.',
    targetReactionIds: ['h_o'],
    rewardXp: 100
  },
  {
    id: 'm_alkali_water',
    level: 1,
    titleKo: '알칼리 금속의 물 위 폭발',
    titleEn: 'Alkali Metal Explosion on Water',
    descKo: '수용액(H₂O) 모드를 켜고 Na, K 또는 Cs를 투입해 수소 기포 폭발과 염기성 변화를 관찰하세요.',
    descEn: 'Enable Aqueous mode and drop Na, K, or Cs to trigger H₂ bubbles and basic pH shift.',
    hintKo: '[수용액(H₂O) ON]을 켠 뒤 Na, K, 또는 Cs를 클릭하세요.',
    hintEn: 'Turn on Aqueous (H₂O) mode, then add Na, K, or Cs.',
    targetReactionIds: ['na_h2o', 'k_h2o', 'cs_h2o'],
    rewardXp: 130
  },
  {
    id: 'm_neutralization',
    level: 2,
    titleKo: '산·염기 완벽 중화 반응 (pH 7.0)',
    titleEn: 'Acid-Base Neutralization (pH 7.0)',
    descKo: '수용액에서 염화수소(HCl)와 수산화나트륨(NaOH)을 만나게 해 소금과 물로 중화하세요.',
    descEn: 'React HCl and NaOH in aqueous solution to neutralize into NaCl and H₂O.',
    hintKo: '수용액 ON + BTB 지시약 켜기 → H+Cl 점화(HCl 생성, 노란 산성) → Na 추가(NaOH 생성) → 즉시 중화!',
    hintEn: 'Enable Aqueous + BTB → make HCl (H+Cl+Spark) → add Na to form NaOH → watch instant neutralization!',
    targetReactionIds: ['hcl_naoh', 'hcl_koh'],
    rewardXp: 180
  },
  {
    id: 'm_golden_rain',
    level: 2,
    titleKo: '황금비 앙금 결정 (PbI₂↓)',
    titleEn: 'Golden Rain Precipitate (PbI₂↓)',
    descKo: '수용액에서 납(Pb)과 아이오딘(I)을 반응시켜 눈부신 황금빛 결정 앙금(PbI₂↓)을 침전시키세요.',
    descEn: 'Precipitate dazzling golden PbI₂↓ crystals from Lead and Iodine in aqueous mode.',
    hintKo: '[수용액 ON] 상태에서 Pb와 I를 투입해 보세요!',
    hintEn: 'Turn on Aqueous mode and add Pb + I.',
    targetReactionIds: ['pb_i_precip'],
    rewardXp: 160
  },
  {
    id: 'm_haber_bosch',
    level: 2,
    titleKo: '하버-보슈 촉매 암모니아 합성',
    titleEn: 'Haber-Bosch Catalytic Ammonia',
    descKo: '고압·촉매를 활성화해 에너지 장벽을 낮추고 질소와 수소로부터 암모니아(NH₃)를 합성하세요.',
    descEn: 'Enable Catalyst + heat to lower Ea and synthesize trigonal pyramidal NH₃.',
    hintKo: 'N 1회 + H 3회 투입, [고압·촉매 ON], 온도 450°C 이상으로 설정하세요.',
    hintEn: 'Add 1× N + 3× H, toggle Catalyst ON, and raise Temp ≥ 450°C.',
    targetReactionIds: ['n_h'],
    rewardXp: 170
  },
  {
    id: 'm_flame_colors',
    level: 2,
    titleKo: '불꽃 반응 스펙트럼 마스터',
    titleEn: 'Flame Test Spectrum Master',
    descKo: '구리(청록), 칼륨(보라), 마그네슘(순백) 중 2가지 이상의 금속 산화 불꽃 반응을 발견하세요.',
    descEn: 'Discover at least 2 distinct metal flame oxidation reactions (Cu cyan, K violet, Mg white).',
    hintKo: 'Cu+O, K+O, Mg+O, Ba+O 조합을 가열하거나 ⚡ 점화해 보세요.',
    hintEn: 'Ignite combinations like Cu+O, K+O, Mg+O, or Ba+O.',
    checkCustom: ({ discoveredIds }) => {
      const flames = ['cu_o', 'k_o', 'mg_o', 'ba_o', 'li_o', 'ca_o', 'na_o'];
      return flames.filter(id => discoveredIds.has(id)).length >= 2;
    },
    rewardXp: 180
  },
  {
    id: 'm_methane_burn',
    level: 2,
    titleKo: '유기 연소: 메탄 합성 후 완전 연소',
    titleEn: 'Organic Combustion: CH₄ → CO₂ + H₂O',
    descKo: '탄소와 수소로 정사면체 메탄(CH₄)을 만든 뒤, 산소를 넣고 점화해 완전 연소시키세요.',
    descEn: 'Synthesize tetrahedral CH₄ from C and H₂, then combust it with O₂.',
    hintKo: '촉매 ON + 600°C에서 C + H×2 → CH₄ 생성 후, O×2 투입 + ⚡ 점화!',
    hintEn: 'Make CH₄ (C + 2×H, Catalyst ON, 600°C), then add 2×O and press ⚡ Spark!',
    targetReactionIds: ['ch4_burn'],
    rewardXp: 200
  },
  {
    id: 'm_noble_break',
    level: 3,
    titleKo: '불가능을 깨다: 비활성 기체 화합물 XeF₄',
    titleEn: 'Break the Noble Gas Taboo: XeF₄',
    descKo: '비활성 기체 제논(Xe)과 최강 산화제 플루오린(F₂)을 고온 반응시켜 평면 사각형 XeF₄를 합성하세요.',
    descEn: 'Force noble gas Xenon to bond with Fluorine at high temperature to form square-planar XeF₄.',
    hintKo: 'Xe 1회 + F 2회 투입 후 온도를 400°C 이상으로 높이거나 ⚡ 방전하세요.',
    hintEn: 'Add 1× Xe + 2× F and heat ≥ 400°C or trigger ⚡ Spark.',
    targetReactionIds: ['xe_f', 'xef2_to_xef4'],
    checkCustom: ({ molecules }) => molecules.some(m => m.baseFormula === 'XeF4'),
    rewardXp: 250
  },
  {
    id: 'm_octahedral_sf6',
    level: 3,
    titleKo: '완벽한 대칭: 정팔면체 SF₆',
    titleEn: 'Perfect Symmetry: Octahedral SF₆',
    descKo: '황(S) 1개와 플루오린(F₂) 3분자를 결합해 6방향 90° 정팔면체 SF₆를 만드세요.',
    descEn: 'Combine 1 Sulfur with 3 Fluorine molecules to build octahedral SF₆.',
    hintKo: 'S 1회, F 3회 투입하면 상온에서 즉시 완성됩니다.',
    hintEn: 'Add 1× S and 3× F at room temperature.',
    targetReactionIds: ['s_f', 'sf4_to_sf6'],
    checkCustom: ({ molecules }) => molecules.some(m => m.baseFormula === 'SF6'),
    rewardXp: 200
  },
  {
    id: 'm_alloy_forge',
    level: 3,
    titleKo: '고대 야금술: 청동 또는 황동 합금 주조',
    titleEn: 'Metallurgy: Forge Bronze or Brass Alloy',
    descKo: '구리(Cu)와 주석(Sn) 또는 아연(Zn)을 1,000°C 이상 초고온으로 녹여 합금을 주조하세요.',
    descEn: 'Melt Copper with Tin (Bronze) or Zinc (Brass) above 1,000°C.',
    hintKo: 'Cu + Sn(청동) 또는 Cu + Zn(황동)을 넣고 온도를 1,200°C 이상 올리세요.',
    hintEn: 'Add Cu + Sn (Bronze) or Cu + Zn (Brass) and heat above 1,000°C.',
    checkCustom: ({ discoveredIds }) =>
      discoveredIds.has('alloy_Cu_Sn') || discoveredIds.has('alloy_Cu_Zn') || discoveredIds.has('alloy_Cr_Fe'),
    rewardXp: 220
  }
];
