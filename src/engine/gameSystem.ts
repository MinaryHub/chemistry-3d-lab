import { REACTIONS } from '../data/reactions';
import { Lang, ReactionRecord } from '../types/chemistry';

export type RarityTier = 'common' | 'rare' | 'epic' | 'legendary';

export interface RarityMeta {
  tier: RarityTier;
  xp: number;
  labelKo: string;
  labelEn: string;
  badgeClass: string;
  cardBorderClass: string;
}

export const RARITY_META: Record<RarityTier, RarityMeta> = {
  common: {
    tier: 'common',
    xp: 30,
    labelKo: '일반',
    labelEn: 'COMMON',
    badgeClass: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
    cardBorderClass: 'border-[var(--border)]'
  },
  rare: {
    tier: 'rare',
    xp: 55,
    labelKo: '희귀',
    labelEn: 'RARE',
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    cardBorderClass: 'border-emerald-500/35'
  },
  epic: {
    tier: 'epic',
    xp: 85,
    labelKo: '영웅',
    labelEn: 'EPIC',
    badgeClass: 'bg-purple-500/15 text-purple-400 border-purple-500/40',
    cardBorderClass: 'border-purple-500/40'
  },
  legendary: {
    tier: 'legendary',
    xp: 130,
    labelKo: '전설',
    labelEn: 'LEGENDARY',
    badgeClass: 'bg-amber-500/20 text-amber-400 border-amber-400/50',
    cardBorderClass: 'border-amber-400/55'
  }
};

const LEGENDARY_IDS = new Set([
  'xe_f',
  'xef2_to_xef4',
  'cs_h2o',
  'p_o',
  'alloy_Ag_Au'
]);

const EPIC_IDS = new Set([
  'no_to_no2',
  'so2_to_so3',
  'hcl_naoh',
  'hcl_koh',
  'ch4_burn',
  's_f',
  'sf4_to_sf6',
  'xe_f2',
  'c_h_acetylene',
  'fe_cucl2',
  'alloy_Cr_Fe',
  'plasma_ne',
  'plasma_ar',
  'plasma_xe'
]);

const RARE_IDS = new Set([
  'pb_i_precip',
  'ag_cl_precip',
  'ag_i_precip',
  'n_h',
  'c_h',
  'k_h2o',
  'na_h2o',
  'na_h2o_mol',
  'zn_hcl',
  'mg_hcl',
  'co2_h2o',
  'cao_h2o',
  'k_o',
  'na_o',
  'p_o_trioxide',
  's_f4',
  'sf2_to_sf4',
  'co_to_co2',
  'feo_to_fe2o3',
  'al_br',
  'f_si',
  'alloy_Cu_Sn',
  'alloy_Cu_Zn',
  'alloy_Fe_Ni',
  'alloy_Al_Mg'
]);

export function getReactionRarity(reactionId: string): RarityTier {
  if (LEGENDARY_IDS.has(reactionId)) return 'legendary';
  if (EPIC_IDS.has(reactionId)) return 'epic';
  if (RARE_IDS.has(reactionId)) return 'rare';
  if (reactionId.startsWith('alloy_')) return 'rare';
  if (reactionId.startsWith('plasma_')) return 'epic';
  return 'common';
}

export interface RankTierDef {
  level: number;
  minXp: number;
  icon: string;
  titleKo: string;
  titleEn: string;
}

export const RANK_TIERS: RankTierDef[] = [
  { level: 1, minXp: 0, icon: '🌱', titleKo: '호기심 입문자', titleEn: 'Curious Novice' },
  { level: 2, minXp: 200, icon: '🧪', titleKo: '실험실 견습생', titleEn: 'Lab Apprentice' },
  { level: 3, minXp: 500, icon: '🧭', titleKo: '원소 탐험가', titleEn: 'Element Explorer' },
  { level: 4, minXp: 900, icon: '⚖️', titleKo: '화학양론 전술가', titleEn: 'Stoichiometry Tactician' },
  { level: 5, minXp: 1400, icon: '⚗️', titleKo: '촉매 엔지니어', titleEn: 'Catalytic Engineer' },
  { level: 6, minXp: 2000, icon: '🔮', titleKo: '분자 연금술사', titleEn: 'Molecular Alchemist' },
  { level: 7, minXp: 2800, icon: '⚛️', titleKo: '양자 구조 설계자', titleEn: 'Quantum Architect' },
  { level: 8, minXp: 3800, icon: '👑', titleKo: '노벨 화학 마스터', titleEn: 'Nobel Chemist' }
];

export interface RankProgress {
  level: number;
  icon: string;
  label: string;
  xp: number;
  currentFloorXp: number;
  nextLevelXp: number;
  progressPct: number;
}

export function computeRankInfo(totalXp: number, lang: Lang): RankProgress {
  let current = RANK_TIERS[0];
  let next: RankTierDef | null = null;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (totalXp >= RANK_TIERS[i].minXp) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }
  const floor = current.minXp;
  const ceil = next ? next.minXp : current.minXp + 1200;
  const pct = next
    ? Math.min(100, Math.max(0, Math.round(((totalXp - floor) / Math.max(1, ceil - floor)) * 100)))
    : 100;

  return {
    level: current.level,
    icon: current.icon,
    label: lang === 'ko' ? current.titleKo : current.titleEn,
    xp: totalXp,
    currentFloorXp: floor,
    nextLevelXp: ceil,
    progressPct: pct
  };
}

export interface AchievementContext {
  discoveredIds: Set<string>;
  maxCombo: number;
  puzzleStars: Record<string, number>;
  bestRushScore: number;
  dailyStreak: number;
  hasCubicCrystal: boolean;
  experiencedAcid: boolean;
  experiencedBase: boolean;
  hasChainReaction: boolean;
}

export interface AchievementDef {
  id: string;
  icon: string;
  xpReward: number;
  titleKo: string;
  titleEn: string;
  descKo: string;
  descEn: string;
  check: (ctx: AchievementContext) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_spark',
    icon: '⚡',
    xpReward: 60,
    titleKo: '첫 번째 스파크',
    titleEn: 'First Spark',
    descKo: '첫 화학 반응을 성공시켜 도감을 개방하세요.',
    descEn: 'Trigger your very first 3D chemical reaction.',
    check: ({ discoveredIds }) => discoveredIds.size >= 1
  },
  {
    id: 'ach_chain_reactor',
    icon: '🔗',
    xpReward: 100,
    titleKo: '연쇄 반응 설계자',
    titleEn: 'Chain Reactor',
    descKo: '생성된 분자를 다시 반응시키는 2단계 연쇄 반응을 성공시키세요.',
    descEn: 'Complete a multi-stage molecular chain reaction.',
    check: ({ hasChainReaction, discoveredIds }) =>
      hasChainReaction ||
      ['no_to_no2', 'so2_to_so3', 'hcl_naoh', 'hcl_koh', 'ch4_burn', 'sf4_to_sf6', 'xef2_to_xef4'].some(id =>
        discoveredIds.has(id)
      )
  },
  {
    id: 'ach_perfect_yield',
    icon: '⚖️',
    xpReward: 110,
    titleKo: '무결점 화학양론 (★★★)',
    titleEn: 'Perfect Stoichiometry',
    descKo: '합성 퍼즐에서 남는 원자 없이 ★★★ 완벽 수율을 달성하세요.',
    descEn: 'Earn a ★★★ Perfect Yield rating on any Synthesis Puzzle.',
    check: ({ puzzleStars }) => Object.values(puzzleStars).some(s => s >= 3)
  },
  {
    id: 'ach_combo_3',
    icon: '🔥',
    xpReward: 110,
    titleKo: '연금술 3연속 콤보',
    titleEn: '3× Alchemy Streak',
    descKo: '연속 반응으로 3× 이상의 반응 콤보를 달성하세요.',
    descEn: 'Reach a 3× or higher reaction combo streak.',
    check: ({ maxCombo }) => maxCombo >= 3
  },
  {
    id: 'ach_rule_breaker',
    icon: '💎',
    xpReward: 140,
    titleKo: '전설의 발견자',
    titleEn: 'Rule Breaker',
    descKo: '전설(Legendary) 등급 반응(XeF₄, Cs 폭발, P₄O₁₀, 일렉트럼)을 발견하세요.',
    descEn: 'Discover any Legendary reaction (XeF₄, Cs+H₂O, P₄O₁₀, or Electrum).',
    check: ({ discoveredIds }) => Array.from(discoveredIds).some(id => getReactionRarity(id) === 'legendary')
  },
  {
    id: 'ach_crystal_cube',
    icon: '🧊',
    xpReward: 100,
    titleKo: '결정 격자 건축가',
    titleEn: 'Crystal Architect',
    descKo: '8개 이온이 정렬된 3D 정육면체 이온 결정(×4)을 조립하세요.',
    descEn: 'Grow an 8-ion 3D cubic crystal lattice (×4 pairs).',
    check: ({ hasCubicCrystal }) => hasCubicCrystal
  },
  {
    id: 'ach_ph_virtuoso',
    icon: '🌈',
    xpReward: 120,
    titleKo: 'pH 스펙트럼 마스터',
    titleEn: 'pH Virtuoso',
    descKo: '수용액에서 강산, 강염기, 그리고 산·염기 중화를 모두 경험하세요.',
    descEn: 'Experience strong acid, strong base, and neutralization in water.',
    check: ({ experiencedAcid, experiencedBase, discoveredIds }) =>
      experiencedAcid && experiencedBase && (discoveredIds.has('hcl_naoh') || discoveredIds.has('hcl_koh'))
  },
  {
    id: 'ach_metallurgist',
    icon: '⚔️',
    xpReward: 130,
    titleKo: '고대 대장장이',
    titleEn: 'Master Metallurgist',
    descKo: '1,000°C 이상의 용광로에서 서로 다른 금속 합금 3종을 주조하세요.',
    descEn: 'Forge 3 distinct high-temperature metallic alloys.',
    check: ({ discoveredIds }) => Array.from(discoveredIds).filter(id => id.startsWith('alloy_')).length >= 3
  },
  {
    id: 'ach_neon_nights',
    icon: '🌟',
    xpReward: 90,
    titleKo: '네온 플라즈마 야경',
    titleEn: 'Neon Nights',
    descKo: '비활성 기체(Ne, Ar, Xe)에 고전압 방전을 가해 플라즈마 발광을 관찰하세요.',
    descEn: 'Excite a noble gas (Ne, Ar, or Xe) into glowing plasma.',
    check: ({ discoveredIds }) =>
      discoveredIds.has('plasma_ne') || discoveredIds.has('plasma_ar') || discoveredIds.has('plasma_xe')
  },
  {
    id: 'ach_puzzle_15',
    icon: '🎯',
    xpReward: 150,
    titleKo: '합성 퍼즐 마에스트로',
    titleEn: 'Puzzle Maestro',
    descKo: '합성 퍼즐에서 누적 별 15개(★15) 이상을 획득하세요.',
    descEn: 'Collect 15 or more stars across Synthesis Puzzles.',
    check: ({ puzzleStars }) => Object.values(puzzleStars).reduce((a, b) => a + b, 0) >= 15
  },
  {
    id: 'ach_speed_rush',
    icon: '⏱️',
    xpReward: 150,
    titleKo: '60초 스피드 연금술사',
    titleEn: 'Speed Alchemist',
    descKo: '60초 타임어택 러시에서 400점 이상을 기록하세요.',
    descEn: 'Score 400+ points in a 60s Time-Attack Rush.',
    check: ({ bestRushScore }) => bestRushScore >= 400
  },
  {
    id: 'ach_codex_25',
    icon: '📖',
    xpReward: 180,
    titleKo: '대백과사전 편찬자',
    titleEn: 'Grand Encyclopedist',
    descKo: '서로 다른 화학 반응 25종 이상을 발견해 도감에 기록하세요.',
    descEn: 'Discover 25 or more unique chemical reactions in the Codex.',
    check: ({ discoveredIds }) => discoveredIds.size >= 25
  }
];

export interface PuzzleScoreResult {
  stars: 1 | 2 | 3;
  xpReward: number;
}

export function scorePuzzleAttempt(params: {
  drops: number;
  parDrops: number;
  unreactedRawCount: number;
  hintUsed: boolean;
}): PuzzleScoreResult {
  const { drops, parDrops, unreactedRawCount, hintUsed } = params;
  const isExactYield = drops <= parDrops || unreactedRawCount === 0;
  let stars: 1 | 2 | 3;
  if (isExactYield && !hintUsed) {
    stars = 3;
  } else if (isExactYield || drops <= parDrops + 2) {
    stars = 2;
  } else {
    stars = 1;
  }
  const xpReward = stars === 3 ? 150 : stars === 2 ? 90 : 50;
  return { stars, xpReward };
}

export function computeComboBonusXp(comboCount: number, baseXp: number): number {
  if (comboCount <= 1) return 0;
  const mult = Math.min(1.5, (comboCount - 1) * 0.35);
  return Math.round(baseXp * mult);
}

export interface CodexCatalogItem {
  id: string;
  rarity: RarityTier;
  unlocked: boolean;
  record?: ReactionRecord;
  silhouetteHintKo: string;
  silhouetteHintEn: string;
}

interface ExtraSilhouetteDef {
  id: string;
  hintKo: string;
  hintEn: string;
}

const EXTRA_SHOWCASE_SILHOUETTES: ExtraSilhouetteDef[] = [
  { id: 'plasma_ne', hintKo: '비활성 기체 단독 + ⚡ 고전압 방전', hintEn: 'Noble gas alone + ⚡ High-Voltage Spark' },
  { id: 'plasma_ar', hintKo: '아르곤 기체 단독 + ⚡ 고전압 방전', hintEn: 'Argon gas alone + ⚡ High-Voltage Spark' },
  { id: 'plasma_xe', hintKo: '제논 기체 단독 + ⚡ 고전압 방전', hintEn: 'Xenon gas alone + ⚡ High-Voltage Spark' },
  { id: 'alloy_Cu_Sn', hintKo: '구리 + 주석 · ≥1,000°C 용광로 합금', hintEn: 'Copper + Tin · ≥1,000°C Furnace Alloy' },
  { id: 'alloy_Cu_Zn', hintKo: '구리 + 아연 · ≥1,000°C 황동 합금', hintEn: 'Copper + Zinc · ≥1,000°C Brass Alloy' },
  { id: 'alloy_Cr_Fe', hintKo: '크로뮴 + 철 · ≥1,000°C 스테인리스강', hintEn: 'Chromium + Iron · ≥1,000°C Stainless Steel' },
  { id: 'alloy_Ag_Au', hintKo: '은 + 금 · ≥1,000°C 고대 일렉트럼 귀금속 합금', hintEn: 'Silver + Gold · ≥1,000°C Electrum Noble Alloy' },
  { id: 'f_si', hintKo: '준금속 규소 + 플루오린 기체', hintEn: 'Metalloid Silicon + Fluorine Gas' },
  { id: 'cl_al', hintKo: '알루미늄 + 염소 기체 가열', hintEn: 'Aluminum + Chlorine Gas + Heat/Spark' }
];

const DOMAIN_TEASER: Record<string, { ko: string; en: string }> = {
  aqueous: { ko: '💧 수용액 이온 · pH / 앙금 반응', en: '💧 Aqueous Ion · pH / Precipitate' },
  gas: { ko: '💨 기체 합성 · 산화 연쇄 반응', en: '💨 Gas Synthesis · Oxidation Chain' },
  special: { ko: '💎 특수 초원자가 · 비활성 기체 반응', en: '💎 Hypervalent · Rare Special Reaction' },
  metal: { ko: '🔥 금속 산화 · 불꽃 스펙트럼 반응', en: '🔥 Metal Oxidation · Flame Spectrum' },
  organic: { ko: '⚗️ 탄화수소 유기 합성 · 연소', en: '⚗️ Hydrocarbon Synthesis · Combustion' },
  halogen: { ko: '🧪 할로젠 염 결정 · 할로젠화물', en: '🧪 Halogen Salt Lattice · Halide' }
};

export function buildCodexCatalog(discovered: Map<string, ReactionRecord>): CodexCatalogItem[] {
  const seen = new Set<string>();
  const items: CodexCatalogItem[] = [];

  // 1. All static defined reactions (skipping generic dynamic templates metal_f / metal_cl which emit f_* / cl_* IDs)
  for (const rx of REACTIONS) {
    if (rx.id === 'metal_f' || rx.id === 'metal_cl') continue;
    seen.add(rx.id);
    const rec = discovered.get(rx.id);
    const dom = DOMAIN_TEASER[rx.domain] ?? DOMAIN_TEASER.gas;
    const condKo = rx.requiresAqueous
      ? ' · 수용액 ON'
      : rx.needsCatalyst
        ? ` · 촉매 ON · ≥${rx.minTemp}°C`
        : rx.minTemp > 25
          ? ` · ≥${rx.minTemp}°C${rx.needsSpark ? ' 또는 ⚡' : ''}`
          : rx.needsSpark
            ? ' · ⚡ 방전'
            : '';
    const condEn = rx.requiresAqueous
      ? ' · Water ON'
      : rx.needsCatalyst
        ? ` · Catalyst ON · ≥${rx.minTemp}°C`
        : rx.minTemp > 25
          ? ` · ≥${rx.minTemp}°C${rx.needsSpark ? ' or ⚡' : ''}`
          : rx.needsSpark
            ? ' · ⚡ Spark'
            : '';

    items.push({
      id: rx.id,
      rarity: getReactionRarity(rx.id),
      unlocked: !!rec,
      record: rec,
      silhouetteHintKo: `${dom.ko}${condKo}`,
      silhouetteHintEn: `${dom.en}${condEn}`
    });
  }

  // 2. Showcase special reactions (plasma, famous alloys, dynamic halides)
  for (const ex of EXTRA_SHOWCASE_SILHOUETTES) {
    if (seen.has(ex.id)) continue;
    seen.add(ex.id);
    const rec = discovered.get(ex.id);
    items.push({
      id: ex.id,
      rarity: getReactionRarity(ex.id),
      unlocked: !!rec,
      record: rec,
      silhouetteHintKo: ex.hintKo,
      silhouetteHintEn: ex.hintEn
    });
  }

  // 3. Any additional dynamically discovered reactions (e.g., xe_f2, s_f4, c_h_acetylene, alloy_Fe_Ni, f_Na, etc.)
  for (const [id, rec] of discovered.entries()) {
    if (seen.has(id)) continue;
    seen.add(id);
    items.push({
      id,
      rarity: getReactionRarity(id),
      unlocked: true,
      record: rec,
      silhouetteHintKo: rec.categoryKo,
      silhouetteHintEn: rec.categoryEn
    });
  }

  // Sort: unlocked most-recently-discovered first, then locked sorted by rarity (legendary -> common)
  const rarityWeight: Record<RarityTier, number> = { legendary: 4, epic: 3, rare: 2, common: 1 };
  items.sort((a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    if (a.unlocked && b.unlocked) {
      return (b.record?.discoveredAt ?? 0) - (a.record?.discoveredAt ?? 0);
    }
    return rarityWeight[b.rarity] - rarityWeight[a.rarity];
  });

  return items;
}
