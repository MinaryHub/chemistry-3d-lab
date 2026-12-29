import { Lang, ReactionRecord } from '../types/chemistry';

const STORAGE_KEY = 'chemistry_3d_lab_v2_save';

export interface SavedLabState {
  discovered: ReactionRecord[];
  completedMissions: string[];
  lang: Lang;
  isLight: boolean;
  soundEnabled: boolean;
  bonusXp: number;
  unlockedBadges: string[];
  puzzleStars: Record<string, number>;
  bestRushScore: number;
  dailyCompletedDate: string;
  dailyStreak: number;
  maxCombo: number;
  experiencedAcid: boolean;
  experiencedBase: boolean;
  hasCubicCrystal: boolean;
}

const DEFAULT_SAVE: SavedLabState = {
  discovered: [],
  completedMissions: [],
  lang: 'en',
  isLight: false,
  soundEnabled: true,
  bonusXp: 0,
  unlockedBadges: [],
  puzzleStars: {},
  bestRushScore: 0,
  dailyCompletedDate: '',
  dailyStreak: 0,
  maxCombo: 1,
  experiencedAcid: false,
  experiencedBase: false,
  hasCubicCrystal: false
};

function getUrlLangOverride(): Lang | null {
  try {
    if (typeof window === 'undefined') return null;
    const p = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
    if (p === 'ko' || p === 'en') return p;
    return null;
  } catch {
    return null;
  }
}

export function loadLabState(): SavedLabState {
  const urlLang = getUrlLangOverride();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_SAVE, lang: urlLang ?? 'en' };
    }
    const parsed = JSON.parse(raw) as Partial<SavedLabState>;
    const savedLang: Lang = parsed.lang === 'ko' ? 'ko' : 'en';
    const rawStars = parsed.puzzleStars && typeof parsed.puzzleStars === 'object' ? parsed.puzzleStars : {};
    return {
      discovered: Array.isArray(parsed.discovered) ? parsed.discovered : [],
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      lang: urlLang ?? savedLang,
      isLight: !!parsed.isLight,
      soundEnabled: parsed.soundEnabled !== false,
      bonusXp: typeof parsed.bonusXp === 'number' ? parsed.bonusXp : 0,
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      puzzleStars: rawStars,
      bestRushScore: typeof parsed.bestRushScore === 'number' ? parsed.bestRushScore : 0,
      dailyCompletedDate: typeof parsed.dailyCompletedDate === 'string' ? parsed.dailyCompletedDate : '',
      dailyStreak: typeof parsed.dailyStreak === 'number' ? parsed.dailyStreak : 0,
      maxCombo: typeof parsed.maxCombo === 'number' ? parsed.maxCombo : 1,
      experiencedAcid: !!parsed.experiencedAcid,
      experiencedBase: !!parsed.experiencedBase,
      hasCubicCrystal: !!parsed.hasCubicCrystal
    };
  } catch {
    return { ...DEFAULT_SAVE, lang: urlLang ?? 'en' };
  }
}

export function saveLabState(data: SavedLabState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSavedLabState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
