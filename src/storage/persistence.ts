import { Lang, ReactionRecord } from '../types/chemistry';

const STORAGE_KEY = 'chemistry_3d_lab_v2_save';

export interface SavedLabState {
  discovered: ReactionRecord[];
  completedMissions: string[];
  lang: Lang;
  isLight: boolean;
  soundEnabled: boolean;
}

const DEFAULT_SAVE: SavedLabState = {
  discovered: [],
  completedMissions: [],
  lang: 'en',
  isLight: false,
  soundEnabled: true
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
    return {
      discovered: Array.isArray(parsed.discovered) ? parsed.discovered : [],
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      lang: urlLang ?? savedLang,
      isLight: !!parsed.isLight,
      soundEnabled: parsed.soundEnabled !== false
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
