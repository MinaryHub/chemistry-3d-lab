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
  lang: 'ko',
  isLight: false,
  soundEnabled: true
};

export function loadLabState(): SavedLabState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SavedLabState>;
    return {
      discovered: Array.isArray(parsed.discovered) ? parsed.discovered : [],
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      lang: parsed.lang === 'en' ? 'en' : 'ko',
      isLight: !!parsed.isLight,
      soundEnabled: parsed.soundEnabled !== false
    };
  } catch {
    return { ...DEFAULT_SAVE };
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
