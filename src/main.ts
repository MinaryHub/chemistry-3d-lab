import './styles.css';
import { ELEMENT_ORDER, ELEMENTS } from './data/elements';
import { MISSIONS } from './data/missions';
import { PRESETS, REACTIONS } from './data/reactions';
import { soundFx } from './engine/audio';
import { ChemistryEngine, ReactionOutcome } from './engine/chemistryEngine';
import { renderEnergyDiagramSVG } from './engine/energyDiagram';
import { ThreeChemistryScene } from './engine/threeScene';
import { CATEGORY_COLORS, CATEGORY_LABELS, UI_TEXT } from './i18n/translations';
import { clearSavedLabState, loadLabState, saveLabState } from './storage/persistence';
import {
  ElementCategory,
  ElementDef,
  IndicatorType,
  Lang,
  MoleculeInstance,
  ReactionRecord,
  RenderMode
} from './types/chemistry';

declare const __APP_VERSION__: string;
declare const __APP_BUILD__: number;
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.2.0';
const APP_BUILD = typeof __APP_BUILD__ !== 'undefined' ? __APP_BUILD__ : 20200;

const STARTER_ELEMENTS = ['H', 'C', 'N', 'O', 'F', 'Na', 'Mg', 'S', 'Cl', 'K', 'Fe', 'Cu'];

interface ComboTip {
  addEl?: string;
  needAqueous?: boolean;
  labelKo: string;
  labelEn: string;
}

const COMBO_TIPS: Record<string, ComboTip[]> = {
  N:  [{ addEl: 'O', labelKo: '+ O (번개 NO₂)', labelEn: '+ O (Lightning NO₂)' }, { addEl: 'H', labelKo: '+ H (암모니아)', labelEn: '+ H (Ammonia)' }],
  O:  [{ addEl: 'H', labelKo: '+ H (물 폭발)', labelEn: '+ H (Water Boom)' }, { addEl: 'N', labelKo: '+ N (번개 산화)', labelEn: '+ N (Lightning NO)' }, { addEl: 'Mg', labelKo: '+ Mg (백색 섬광)', labelEn: '+ Mg (White Flash)' }],
  H:  [{ addEl: 'O', labelKo: '+ O (로켓 물 폭발)', labelEn: '+ O (Rocket H₂O)' }, { addEl: 'Cl', labelKo: '+ Cl (강산 HCl)', labelEn: '+ Cl (Strong Acid)' }, { addEl: 'F', labelKo: '+ F (즉각 폭발!)', labelEn: '+ F (Instant Boom!)' }],
  Na: [{ addEl: 'Cl', labelKo: '+ Cl (소금 큐브)', labelEn: '+ Cl (Salt Cube)' }, { needAqueous: true, labelKo: '💧 수용액 (폭발!)', labelEn: '💧 Water (Explode!)' }],
  Cl: [{ addEl: 'Na', labelKo: '+ Na (소금 큐브)', labelEn: '+ Na (Salt Cube)' }, { addEl: 'K', labelKo: '+ K (보라 불꽃)', labelEn: '+ K (Lilac Flame)' }, { addEl: 'H', labelKo: '+ H (염산)', labelEn: '+ H (HCl Acid)' }],
  C:  [{ addEl: 'O', labelKo: '+ O (연소 CO₂)', labelEn: '+ O (Burn CO₂)' }, { addEl: 'H', labelKo: '+ H (메탄 CH₄)', labelEn: '+ H (Methane)' }],
  S:  [{ addEl: 'O', labelKo: '+ O (파란 불꽃)', labelEn: '+ O (Blue Flame)' }, { addEl: 'F', labelKo: '+ F (정팔면체 SF₆)', labelEn: '+ F (Octahedral SF₆)' }],
  Cu: [{ addEl: 'O', labelKo: '+ O (청록 불꽃)', labelEn: '+ O (Cyan Flame)' }, { addEl: 'Sn', labelKo: '+ Sn (청동 합금)', labelEn: '+ Sn (Bronze Alloy)' }],
  Fe: [{ addEl: 'O', labelKo: '+ O (철 스파크)', labelEn: '+ O (Iron Sparks)' }, { addEl: 'S', labelKo: '+ S (황화철)', labelEn: '+ S (Iron Sulfide)' }],
  Mg: [{ addEl: 'O', labelKo: '+ O (눈부신 섬광)', labelEn: '+ O (White Flare)' }],
  K:  [{ addEl: 'Cl', labelKo: '+ Cl (보라 결정)', labelEn: '+ Cl (Lilac Crystal)' }, { needAqueous: true, labelKo: '💧 수용액 (보라 폭발!)', labelEn: '💧 Water (Lilac Boom!)' }],
  Pb: [{ addEl: 'I', needAqueous: true, labelKo: '+ I + 💧 (황금비!)', labelEn: '+ I + 💧 (Golden Rain!)' }],
  I:  [{ addEl: 'Pb', needAqueous: true, labelKo: '+ Pb + 💧 (황금비!)', labelEn: '+ Pb + 💧 (Golden Rain!)' }],
  Xe: [{ addEl: 'F', labelKo: '+ F (비활성 깨기 XeF₄)', labelEn: '+ F (Break Noble XeF₄)' }],
  Cs: [{ needAqueous: true, labelKo: '💧 수용액 (초강력 폭발!)', labelEn: '💧 Water (Detonate!)' }],
  F:  [{ addEl: 'S', labelKo: '+ S (정팔면체 SF₆)', labelEn: '+ S (Octahedral SF₆)' }, { addEl: 'Xe', labelKo: '+ Xe (희귀 XeF₄)', labelEn: '+ Xe (Rare XeF₄)' }]
};

const saved = loadLabState();
let lang: Lang = saved.lang;
let isLight = saved.isLight;
soundFx.enabled = saved.soundEnabled;

let activeTab: 'mix' | 'story' | 'quests' = 'mix';
let showAllElements = false;
let filterCat: ElementCategory | 'all' = 'all';
let searchQuery = '';
let selectedMolecule: MoleculeInstance | null = null;
let activeReaction: ReactionRecord | null = null;
let currentInfoEl: ElementDef | null = null;
let mobileExpanded3D = false;
let tempDrawerOpen = false;
let settingsOpen = false;
let lastSurpriseIdx = -1;

const discovered = new Map<string, ReactionRecord>(saved.discovered.map(r => [r.id, r]));
const completedMissions = new Set<string>(saved.completedMissions);

const engine = new ChemistryEngine();
let scene3D: ThreeChemistryScene;

function persist(): void {
  saveLabState({
    discovered: Array.from(discovered.values()),
    completedMissions: Array.from(completedMissions),
    lang,
    isLight,
    soundEnabled: soundFx.enabled
  });
}

function t() {
  return UI_TEXT[lang];
}

function getRankTitle(): { level: number; label: string; xp: number; maxXp: number } {
  const xp =
    MISSIONS.filter(m => completedMissions.has(m.id)).reduce((s, m) => s + m.rewardXp, 0) +
    discovered.size * 30;
  const maxXp = MISSIONS.reduce((s, m) => s + m.rewardXp, 0) + 900;
  const ranks = t().rankTitles;
  const idx = xp >= 1200 ? 3 : xp >= 600 ? 2 : xp >= 200 ? 1 : 0;
  return { level: idx + 1, label: ranks[idx], xp, maxXp };
}

function mountShell(): void {
  if (isLight) document.documentElement.classList.add('light');
  else document.documentElement.classList.remove('light');

  const root = document.getElementById('app')!;
  root.className = 'app-shell flex flex-col overflow-hidden lg:overflow-visible';
  root.innerHTML = `
    <!-- Clean, Minimal Header (3 Focused Controls) -->
    <header class="safe-top shrink-0 border-b border-[var(--border)] bg-[var(--card)] px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-8 h-8 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">3D</div>
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 min-w-0">
            <h1 id="hdrTitle" class="text-sm sm:text-base font-bold tracking-tight truncate"></h1>
            <span class="px-1.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 text-[10px] sm:text-[11px] font-mono font-semibold shrink-0">v${APP_VERSION}</span>
          </div>
          <p id="hdrSub" class="text-xs text-[var(--muted-foreground)] hidden sm:block truncate"></p>
        </div>
      </div>

      <div class="flex items-center gap-1.5 shrink-0">
        <button id="btnSurprise" class="px-2 sm:px-3 py-1.5 rounded-full bg-[var(--secondary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] border border-[var(--border)] text-xs font-semibold transition-colors flex items-center gap-1 active:scale-95">
          <span>🎲</span>
          <span id="lblSurprise" class="hidden sm:inline"></span>
        </button>
        <button id="btnLang" aria-label="Switch Language" class="px-2.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-mono font-semibold active:scale-95">한글</button>
        <button id="btnSettings" aria-label="Settings" class="w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-sm flex items-center justify-center active:scale-95">⚙</button>
      </div>
    </header>

    <!-- Main Split Workspace -->
    <main class="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-0 lg:gap-3 p-0 lg:p-3 max-w-[1600px] w-full mx-auto overflow-hidden lg:overflow-visible">

      <!-- Left/Top Hero: 3D Reaction Chamber -->
      <section id="chamberSection" class="shrink-0 h-[46dvh] transition-[height] duration-200 lg:h-auto lg:col-span-7 xl:col-span-8 flex flex-col bg-[var(--card)] border-b lg:border border-[var(--border)] lg:rounded-2xl overflow-hidden lg:min-h-[650px]">

        <!-- Single-Row Composition Chips -->
        <div class="px-3 py-1.5 border-b border-[var(--border)] flex items-center justify-between gap-2 text-xs shrink-0 min-h-[36px]">
          <div id="chamberChips" class="flex items-center gap-1.5 flex-nowrap lg:flex-wrap overflow-x-auto no-scrollbar min-w-0"></div>
          <span id="discoveryPill" class="px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[11px] font-mono font-semibold text-[var(--primary)] shrink-0"></span>
        </div>

        <!-- Three.js WebGL 3D Stage -->
        <div id="canvasWrap" class="relative flex-1 min-h-[160px] lg:min-h-[480px] overflow-hidden studio-backdrop">
          <!-- Minimal Top-Left Status Pills -->
          <div class="pointer-events-none absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs z-10 max-w-[65%]">
            <div id="tempBadge" class="px-2.5 py-0.5 sm:py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-mono font-medium"></div>
            <div id="phBadge" class="hidden px-2.5 py-0.5 sm:py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-mono font-semibold flex items-center gap-1.5">
              <span id="phDot" class="w-2.5 h-2.5 rounded-full"></span>
              <span id="phText">pH 7.0</span>
            </div>
          </div>

          <!-- Minimal Top-Right Camera & Electron Arc Controls -->
          <div class="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 flex items-center gap-1 z-10">
            <button id="btnElectronFlow" class="h-8 px-2.5 rounded-full border border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)] backdrop-blur text-[11px] font-semibold flex items-center gap-1 hover:opacity-90 active:scale-95 transition-colors">
              <span>⚛</span>
              <span id="lblElectronFlow" class="hidden sm:inline"></span>
            </button>
            <button id="btnReplayElectrons" class="w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs flex items-center justify-center hover:bg-[var(--secondary)] active:scale-95">✦</button>
            <button id="btnResetCam" title="Reset Camera" class="w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs flex items-center justify-center hover:bg-[var(--secondary)] active:scale-95">↺</button>
            <button id="btnMobileExpand" title="Expand 3D" class="lg:hidden w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs flex items-center justify-center active:scale-95">⤢</button>
          </div>

          <!-- 3D Molecule Click Inspector (Appears when clicking any 3D molecule) -->
          <div id="molInspector" class="hidden absolute inset-x-2.5 bottom-2.5 sm:inset-auto sm:top-14 sm:right-3 sm:w-64 rounded-xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur p-3 shadow-lg text-xs z-30 animate-pop space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-baseline gap-2 sm:block">
                <div id="inspTitle" class="hidden sm:block text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider"></div>
                <div id="inspFormula" class="text-base font-bold font-mono"></div>
                <div id="inspName" class="text-xs text-[var(--muted-foreground)] truncate"></div>
              </div>
              <button id="btnCloseInsp" class="w-6 h-6 rounded-full hover:bg-[var(--secondary)] text-[var(--muted-foreground)] flex items-center justify-center shrink-0">✕</button>
            </div>
            <div class="grid grid-cols-4 sm:grid-cols-2 gap-1.5 pt-1 border-t border-[var(--border)]">
              <div class="rounded-lg bg-[var(--background)] p-1.5">
                <div id="lblInspMass" class="text-[10px] text-[var(--muted-foreground)] truncate"></div>
                <div id="inspMass" class="font-mono font-semibold text-[11px] sm:text-xs"></div>
              </div>
              <div class="rounded-lg bg-[var(--background)] p-1.5">
                <div id="lblInspAngle" class="text-[10px] text-[var(--muted-foreground)] truncate"></div>
                <div id="inspAngle" class="font-mono font-semibold text-[11px] sm:text-xs"></div>
              </div>
              <div class="rounded-lg bg-[var(--background)] p-1.5">
                <div id="lblInspLen" class="text-[10px] text-[var(--muted-foreground)] truncate"></div>
                <div id="inspLen" class="font-mono font-semibold text-[11px] sm:text-xs"></div>
              </div>
              <div class="rounded-lg bg-[var(--background)] p-1.5">
                <div id="lblInspPolar" class="text-[10px] text-[var(--muted-foreground)] truncate"></div>
                <div id="inspPolar" class="font-semibold text-[11px] sm:text-xs truncate"></div>
              </div>
            </div>
          </div>

          <!-- Compact Dismissible Discovery / Prompt Toast -->
          <div id="chamberBanner" class="hidden absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-auto sm:max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur px-3.5 py-2.5 shadow-lg z-20 animate-pop">
            <div class="flex items-center justify-between gap-2.5">
              <div class="min-w-0 flex-1">
                <div id="bannerTitle" class="text-xs font-bold truncate"></div>
                <div id="bannerDesc" class="text-[11px] sm:text-xs text-[var(--muted-foreground)] mt-0.5 line-clamp-2 leading-snug"></div>
              </div>
              <button id="bannerAction" class="hidden shrink-0 px-3 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold active:scale-95"></button>
              <button id="btnCloseBanner" aria-label="Close" class="shrink-0 w-6 h-6 rounded-full text-[var(--muted-foreground)] hover:bg-[var(--secondary)] flex items-center justify-center text-xs">✕</button>
            </div>
          </div>

          <!-- Subtle Version Watermark -->
          <div class="pointer-events-none absolute bottom-1.5 right-2.5 text-[10px] font-mono text-[var(--muted-foreground)] opacity-60 z-10">
            v${APP_VERSION}
          </div>
        </div>

        <!-- Simple Unified 4-Button Lab Action Bar -->
        <div class="border-t border-[var(--border)] bg-[var(--card)] px-2.5 sm:px-4 py-2 sm:py-2.5 shrink-0 space-y-2">
          <div class="flex items-center gap-1.5 sm:gap-2">
            <button id="btnTempToggle" class="px-2.5 sm:px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-mono font-semibold shrink-0 active:scale-95 transition-colors">🔥 25°C</button>
            <button id="btnAqueous" class="px-2.5 sm:px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-medium shrink-0 active:scale-95 transition-colors"></button>
            <button id="btnCatalyst" class="px-2.5 sm:px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-medium shrink-0 active:scale-95 transition-colors"></button>
            <button id="btnSpark" class="flex-1 py-2 px-3 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-95 transition-all">
              <span>⚡</span>
              <span id="lblSpark"></span>
            </button>
            <button id="btnClear" title="Clear" class="w-9 h-9 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs text-[var(--error)] flex items-center justify-center shrink-0 active:scale-95">🗑</button>
          </div>

          <!-- Collapsible Temperature & Water Indicator Drawer -->
          <div id="tempDrawer" class="hidden rounded-xl border border-[var(--border)] bg-[var(--background)] p-2.5 space-y-2 animate-pop">
            <div class="flex items-center justify-between gap-2 text-xs">
              <label id="lblTemp" for="tempSlider" class="font-semibold"></label>
              <div class="flex items-center gap-1">
                <button data-temp="25" id="btnTempRoom" class="temp-preset px-2 py-0.5 rounded-full border border-[var(--border)] text-[11px] hover:bg-[var(--secondary)]"></button>
                <button data-temp="600" id="btnTempHeat" class="temp-preset px-2 py-0.5 rounded-full border border-[var(--border)] text-[11px] hover:bg-[var(--secondary)]"></button>
                <button data-temp="1800" id="btnTempHigh" class="temp-preset px-2 py-0.5 rounded-full border border-[var(--border)] text-[11px] hover:bg-[var(--secondary)]"></button>
                <span id="tempReadout" class="font-mono font-bold w-14 text-right">25°C</span>
              </div>
            </div>
            <input id="tempSlider" type="range" min="25" max="2500" step="25" value="25" class="w-full h-2 rounded-lg cursor-pointer" />
            <div id="indicatorRow" class="hidden pt-1 flex items-center justify-between gap-2 text-xs border-t border-[var(--border)]">
              <span id="lblIndicator" class="text-[var(--muted-foreground)] font-medium"></span>
              <select id="selIndicator" class="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)]">
                <option value="btb">BTB</option>
                <option value="phenolphthalein">Phenolphthalein</option>
                <option value="none">None</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <!-- Right / Bottom Panel: 3 Simple Engaging Tabs -->
      <aside class="flex-1 min-h-0 lg:col-span-5 xl:col-span-4 flex flex-col bg-[var(--card)] lg:border border-[var(--border)] lg:rounded-2xl overflow-hidden lg:max-h-[760px]">
        <!-- Desktop 3-Tab Header -->
        <div class="hidden lg:grid grid-cols-3 border-b border-[var(--border)] text-xs font-semibold shrink-0">
          <button data-tab="mix" id="tabBtnMix" class="tab-btn py-3 px-2 border-b-2"></button>
          <button data-tab="story" id="tabBtnStory" class="tab-btn py-3 px-2 border-b-2"></button>
          <button data-tab="quests" id="tabBtnQuests" class="tab-btn py-3 px-2 border-b-2"></button>
        </div>

        <!-- TAB 1: MIX (Smart Hints + Instant Experiments + Clean Starter 12 / All 36 Grid) -->
        <div id="tab-mix" class="tab-panel flex-1 overflow-y-auto thin-scroll p-3 space-y-3">

          <!-- Live Smart Combo Hint Strip (Appears dynamically based on what's in the chamber!) -->
          <div id="comboHintBox" class="hidden rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/10 px-3 py-2 text-xs space-y-1.5 animate-pop">
            <div class="flex items-center gap-1.5 font-semibold text-[var(--primary)]">
              <span>💡</span>
              <span id="comboHintTitle"></span>
            </div>
            <div id="comboHintPills" class="flex flex-wrap gap-1.5"></div>
          </div>

          <!-- Instant Fun Presets -->
          <div class="space-y-1.5">
            <h2 id="lblPresetsTitle" class="text-xs font-semibold text-[var(--muted-foreground)]"></h2>
            <div id="presetList" class="flex flex-nowrap lg:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-0.5"></div>
          </div>

          <!-- Clean Element Picker (Starter 12 by default -> Expandable to All 36) -->
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <h2 id="lblElementsTitle" class="text-xs font-semibold text-[var(--muted-foreground)]"></h2>
              <button id="btnToggleAllEl" class="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-[11px] font-semibold text-[var(--primary)] active:scale-95"></button>
            </div>

            <!-- Search & Category Filter (Revealed only when viewing All 36!) -->
            <div id="allElTools" class="hidden space-y-1.5 animate-pop">
              <input id="elSearch" type="search" class="w-full px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:border-[var(--primary)]" />
              <div id="catFilterBar" class="flex gap-1 overflow-x-auto no-scrollbar pb-0.5"></div>
            </div>

            <div id="elementGrid" class="grid grid-cols-4 gap-2"></div>
          </div>

          <!-- Compact Element Fun-Fact Card (Shown when interacting with an element) -->
          <div id="elementInfoCard" class="hidden rounded-xl border border-[var(--border)] bg-[var(--background)] p-2.5 text-xs space-y-1 animate-pop">
            <div class="flex items-center justify-between gap-2">
              <span id="elInfoTitle" class="font-bold"></span>
              <span id="elInfoMeta" class="font-mono text-[11px] text-[var(--muted-foreground)]"></span>
            </div>
            <p id="elInfoDesc" class="text-[var(--muted-foreground)] leading-relaxed"></p>
          </div>
        </div>

        <!-- TAB 2: STORY (Reaction Story + Energy Curve + Real-World Fun Fact) -->
        <div id="tab-story" class="tab-panel hidden flex-1 overflow-y-auto thin-scroll p-3.5 space-y-3">
          <div id="storyEmpty" class="py-10 text-center space-y-2.5">
            <div class="text-3xl">🧪</div>
            <p id="lblStoryEmptyTitle" class="text-sm font-bold"></p>
            <p id="lblStoryEmptyDesc" class="text-xs text-[var(--muted-foreground)] leading-relaxed max-w-xs mx-auto"></p>
          </div>

          <div id="storyContent" class="hidden space-y-3 animate-pop">
            <div class="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3.5 space-y-2.5">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div id="rxCategory" class="text-[11px] font-medium text-[var(--muted-foreground)]"></div>
                  <h2 id="rxTitle" class="text-sm sm:text-base font-bold mt-0.5"></h2>
                </div>
                <span id="rxEnthalpyBadge" class="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border border-[var(--border)]"></span>
              </div>
              <div id="rxEquation" class="py-2.5 px-3 rounded-xl bg-[var(--card)] border border-[var(--border)] font-mono text-sm font-bold text-center"></div>
              <div class="grid grid-cols-2 gap-2 text-xs">
                <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-2">
                  <div id="lblBondType" class="text-[11px] text-[var(--muted-foreground)]"></div>
                  <div id="rxBondType" class="font-semibold mt-0.5"></div>
                </div>
                <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] p-2">
                  <div id="lblGeom" class="text-[11px] text-[var(--muted-foreground)]"></div>
                  <div id="rxGeometry" class="font-semibold mt-0.5"></div>
                </div>
              </div>
            </div>

            <div class="space-y-1 text-xs px-0.5">
              <h3 id="lblMechTitle" class="font-bold"></h3>
              <p id="rxExplain" class="text-[var(--muted-foreground)] leading-relaxed"></p>
            </div>

            <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 space-y-1 text-xs">
              <div class="font-bold flex items-center gap-1.5"><span>🌍</span><span id="lblRealTitle"></span></div>
              <p id="rxRealWorld" class="text-[var(--muted-foreground)] leading-relaxed"></p>
            </div>

            <div id="rxNextStepBox" class="hidden rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/10 p-3 text-xs space-y-1">
              <div class="font-bold text-[var(--primary)] flex items-center gap-1.5"><span>🔥</span><span id="lblNextTitle"></span></div>
              <p id="rxNextStepText" class="text-[var(--foreground)]/90 leading-relaxed"></p>
            </div>

            <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 space-y-1">
              <div id="lblEnergyTitle" class="text-xs font-semibold text-[var(--muted-foreground)]"></div>
              <div id="energyDiagramWrap"></div>
            </div>
          </div>
        </div>

        <!-- TAB 3: QUESTS & CODEX (Rank + Missions + Discovered Collection) -->
        <div id="tab-quests" class="tab-panel hidden flex-1 overflow-y-auto thin-scroll p-3 space-y-4">
          <!-- Chemist Rank & Progress Card -->
          <div class="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3.5 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div>
                <div id="rankLabel" class="text-sm font-bold"></div>
                <div id="rankStats" class="text-[11px] text-[var(--muted-foreground)] font-mono mt-0.5"></div>
              </div>
              <span id="rankXpBadge" class="px-2.5 py-1 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-mono text-xs font-bold"></span>
            </div>
            <div class="w-full h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
              <div id="rankProgBar" class="h-full bg-[var(--success)] transition-all duration-300" style="width:0%"></div>
            </div>
          </div>

          <!-- Missions -->
          <div class="space-y-2">
            <h3 id="lblQuestsTitle" class="text-xs font-bold text-[var(--muted-foreground)]"></h3>
            <div id="missionList" class="space-y-2"></div>
          </div>

          <!-- Discovered Codex -->
          <div class="space-y-2 pt-2 border-t border-[var(--border)]">
            <div class="flex items-center justify-between">
              <h3 id="lblCodexTitle" class="text-xs font-bold text-[var(--muted-foreground)]"></h3>
              <button id="btnResetProgress" class="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--error)] underline"></button>
            </div>
            <div id="logList" class="space-y-1.5"></div>
          </div>
        </div>
      </aside>
    </main>

    <!-- Ergonomic 3-Tab Mobile Bottom Navigation (< lg) -->
    <nav class="lg:hidden safe-bottom shrink-0 border-t border-[var(--border)] bg-[var(--card)] grid grid-cols-3 text-[11px] font-semibold">
      <button data-tab="mix" class="mob-tab-btn py-2 flex flex-col items-center justify-center gap-0.5 active:scale-95">
        <span class="text-base leading-none">🧪</span>
        <span id="mobTabMix"></span>
      </button>
      <button data-tab="story" class="mob-tab-btn py-2 flex flex-col items-center justify-center gap-0.5 active:scale-95">
        <span class="text-base leading-none">💡</span>
        <span id="mobTabStory"></span>
      </button>
      <button data-tab="quests" class="mob-tab-btn py-2 flex flex-col items-center justify-center gap-0.5 active:scale-95">
        <span class="text-base leading-none">🏆</span>
        <span id="mobTabQuests"></span>
      </button>
    </nav>

    <!-- Clean Settings & 3D View Drawer Modal (Shared cleanly on Mobile & Desktop!) -->
    <div id="settingsModal" class="hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="w-full sm:max-w-md bg-[var(--card)] border-t sm:border border-[var(--border)] rounded-t-2xl sm:rounded-2xl p-4 pb-6 safe-bottom space-y-4 animate-sheet shadow-2xl">
        <div class="flex items-center justify-between">
          <h2 id="lblSettingsTitle" class="text-sm font-bold"></h2>
          <button id="btnCloseSettings" class="px-3 py-1 rounded-full bg-[var(--secondary)] text-xs font-semibold"></button>
        </div>

        <div class="space-y-1.5">
          <div id="lblRenderMode" class="text-xs font-semibold text-[var(--muted-foreground)]"></div>
          <div class="grid grid-cols-2 gap-1.5 text-xs">
            <button data-mode="ballstick" class="mode-btn py-2 px-3 rounded-xl border border-[var(--border)] font-medium text-center"></button>
            <button data-mode="spacefill" class="mode-btn py-2 px-3 rounded-xl border border-[var(--border)] font-medium text-center"></button>
            <button data-mode="orbital" class="mode-btn py-2 px-3 rounded-xl border border-[var(--border)] font-medium text-center"></button>
            <button data-mode="esp" class="mode-btn py-2 px-3 rounded-xl border border-[var(--border)] font-medium text-center"></button>
          </div>
        </div>

        <div class="space-y-1.5">
          <div id="lblSpeedSection" class="text-xs font-semibold text-[var(--muted-foreground)]"></div>
          <div class="grid grid-cols-4 gap-1.5 text-xs font-mono">
            <button data-speed="0" class="spd-btn py-2 rounded-xl border border-[var(--border)]">⏸</button>
            <button data-speed="0.25" class="spd-btn py-2 rounded-xl border border-[var(--border)]">0.25x</button>
            <button data-speed="1" class="spd-btn py-2 rounded-xl border border-[var(--border)] bg-[var(--primary)] text-[var(--primary-foreground)]">1x</button>
            <button data-speed="2" class="spd-btn py-2 rounded-xl border border-[var(--border)]">2x</button>
          </div>
        </div>

        <div class="space-y-1.5">
          <div id="lblAppOptions" class="text-xs font-semibold text-[var(--muted-foreground)]"></div>
          <div class="grid grid-cols-2 gap-1.5 text-xs">
            <button id="btnAutoRotate" class="py-2 px-3 rounded-xl border border-[var(--border)] bg-[var(--background)] font-medium"></button>
            <button id="btnSound" class="py-2 px-3 rounded-xl border border-[var(--border)] bg-[var(--background)] font-medium"></button>
            <button id="btnTheme" class="py-2 px-3 rounded-xl border border-[var(--border)] bg-[var(--background)] font-medium"></button>
            <button id="btnSnapshot" class="py-2 px-3 rounded-xl border border-[var(--border)] bg-[var(--background)] font-medium"></button>
          </div>
        </div>

        <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 flex items-center justify-between text-xs">
          <div>
            <div id="lblVersionInfo" class="text-[11px] text-[var(--muted-foreground)]"></div>
            <div class="font-bold mt-0.5">Chemistry 3D Lab</div>
          </div>
          <div class="text-right font-mono">
            <div class="text-sm font-bold text-[var(--primary)]">v${APP_VERSION}</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">Build ${APP_BUILD}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function setSettingsOpen(open: boolean): void {
  settingsOpen = open;
  document.getElementById('settingsModal')!.classList.toggle('hidden', !open);
}

function toggleMobileExpand3D(): void {
  mobileExpanded3D = !mobileExpanded3D;
  const sec = document.getElementById('chamberSection')!;
  sec.classList.toggle('h-[46dvh]', !mobileExpanded3D);
  sec.classList.toggle('h-[74dvh]', mobileExpanded3D);
  document.getElementById('btnMobileExpand')!.textContent = mobileExpanded3D ? '⤡' : '⤢';
  setTimeout(() => scene3D.resize(), 220);
}

function setTempDrawer(open: boolean): void {
  tempDrawerOpen = open;
  document.getElementById('tempDrawer')!.classList.toggle('hidden', !open);
  document.getElementById('btnTempToggle')!.classList.toggle('border-[var(--primary)]', open);
  setTimeout(() => scene3D.resize(), 60);
}

function switchTab(tab: typeof activeTab): void {
  activeTab = tab;
  document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach(btn => {
    const on = btn.dataset.tab === tab;
    btn.classList.toggle('border-[var(--primary)]', on);
    btn.classList.toggle('text-[var(--foreground)]', on);
    btn.classList.toggle('border-transparent', !on);
    btn.classList.toggle('text-[var(--muted-foreground)]', !on);
  });
  document.querySelectorAll<HTMLButtonElement>('.mob-tab-btn').forEach(btn => {
    const on = btn.dataset.tab === tab;
    btn.classList.toggle('text-[var(--primary)]', on);
    btn.classList.toggle('text-[var(--muted-foreground)]', !on);
  });
  document.querySelectorAll<HTMLElement>('.tab-panel').forEach(p => {
    p.classList.toggle('hidden', p.id !== `tab-${tab}`);
  });
}

function showBanner(title: string, desc: string, actionLabel?: string, onAction?: () => void): void {
  const box = document.getElementById('chamberBanner')!;
  document.getElementById('bannerTitle')!.textContent = title;
  document.getElementById('bannerDesc')!.textContent = desc;
  const btn = document.getElementById('bannerAction') as HTMLButtonElement;
  if (actionLabel && onAction) {
    btn.textContent = actionLabel;
    btn.classList.remove('hidden');
    btn.onclick = onAction;
  } else {
    btn.classList.add('hidden');
    btn.onclick = null;
  }
  box.classList.remove('hidden');
}

function hideBanner(): void {
  document.getElementById('chamberBanner')!.classList.add('hidden');
}

function applyLocalizedLabels(): void {
  const tr = t();
  document.documentElement.lang = lang;
  document.title = `${tr.appTitle} — v${APP_VERSION}`;
  document.getElementById('hdrTitle')!.textContent = tr.appTitle;
  document.getElementById('hdrSub')!.textContent = tr.appSubtitle;
  document.getElementById('lblSurprise')!.textContent = tr.surpriseBtn;
  document.getElementById('btnLang')!.textContent = lang === 'ko' ? 'EN' : '한글';

  const modeLabels: Record<RenderMode, string> = {
    ballstick: tr.modeBallStick,
    spacefill: tr.modeSpaceFill,
    orbital: tr.modeOrbital,
    esp: tr.modeEsp
  };
  document.querySelectorAll<HTMLButtonElement>('.mode-btn').forEach(btn => {
    const m = btn.dataset.mode as RenderMode;
    btn.textContent = modeLabels[m];
    const active = scene3D && scene3D.renderMode === m;
    btn.classList.toggle('bg-[var(--primary)]', active);
    btn.classList.toggle('text-[var(--primary-foreground)]', active);
    btn.classList.toggle('bg-[var(--background)]', !active);
  });

  document.getElementById('btnAutoRotate')!.textContent = `🔄 ${scene3D?.autoRotate ? tr.rotateOn : tr.rotateOff}`;
  document.getElementById('btnSound')!.textContent = `🔊 ${soundFx.enabled ? tr.soundOn : tr.soundOff}`;
  document.getElementById('btnTheme')!.textContent = `${isLight ? '🌙' : '☀'} ${isLight ? tr.themeDark : tr.themeLight}`;
  document.getElementById('btnSnapshot')!.textContent = `📸 ${tr.snapshot}`;
  document.getElementById('btnClear')!.title = tr.clear;

  const efBtn = document.getElementById('btnElectronFlow')!;
  const efOn = scene3D ? scene3D.showElectronFlow : true;
  document.getElementById('lblElectronFlow')!.textContent = tr.electronFlowShort;
  efBtn.title = tr.electronFlowTitle;
  efBtn.className = efOn
    ? 'h-8 px-2.5 rounded-full border border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)] backdrop-blur text-[11px] font-semibold flex items-center gap-1 hover:opacity-90 active:scale-95 transition-colors'
    : 'h-8 px-2.5 rounded-full border border-[var(--border)] bg-[var(--card)]/90 text-[var(--muted-foreground)] backdrop-blur text-[11px] font-medium flex items-center gap-1 hover:bg-[var(--secondary)] active:scale-95 transition-colors';
  document.getElementById('btnReplayElectrons')!.title = tr.replayElectronsTitle;

  document.getElementById('lblTemp')!.textContent = tr.tempLabel;
  document.getElementById('btnTempRoom')!.textContent = tr.tempRoom;
  document.getElementById('btnTempHeat')!.textContent = tr.tempHeat;
  document.getElementById('btnTempHigh')!.textContent = tr.tempHigh;
  document.getElementById('lblIndicator')!.textContent = tr.indicatorLabel;
  document.getElementById('lblSpark')!.textContent = tr.sparkShort;

  document.getElementById('lblSettingsTitle')!.textContent = tr.settingsTitle;
  document.getElementById('lblRenderMode')!.textContent = tr.renderModeLabel;
  document.getElementById('lblSpeedSection')!.textContent = tr.speedSectionLabel;
  document.getElementById('lblAppOptions')!.textContent = tr.appOptionsLabel;
  document.getElementById('lblVersionInfo')!.textContent = tr.versionInfoLabel;
  document.getElementById('btnCloseSettings')!.textContent = tr.close;

  // 3 Clean Tabs (Desktop + Mobile)
  document.getElementById('tabBtnMix')!.textContent = `🧪 ${tr.tabMix}`;
  document.getElementById('tabBtnStory')!.textContent = `💡 ${tr.tabStory}`;
  document.getElementById('tabBtnQuests')!.textContent = `🏆 ${tr.tabQuests} (${completedMissions.size}/${MISSIONS.length})`;
  document.getElementById('mobTabMix')!.textContent = tr.tabMix;
  document.getElementById('mobTabStory')!.textContent = tr.tabStory;
  document.getElementById('mobTabQuests')!.textContent = `${tr.tabQuests} (${completedMissions.size}/${MISSIONS.length})`;

  document.getElementById('lblPresetsTitle')!.textContent = tr.presetsTitle;
  document.getElementById('lblElementsTitle')!.textContent = showAllElements ? tr.allElementsTitle : tr.starterTitle;
  document.getElementById('btnToggleAllEl')!.textContent = showAllElements ? tr.showStarterElements : tr.showAllElements;
  (document.getElementById('elSearch') as HTMLInputElement).placeholder = tr.searchPlaceholder;

  document.getElementById('lblStoryEmptyTitle')!.textContent = tr.storyEmptyTitle;
  document.getElementById('lblStoryEmptyDesc')!.textContent = tr.storyEmptyDesc;
  document.getElementById('lblBondType')!.textContent = tr.bondType;
  document.getElementById('lblGeom')!.textContent = tr.geometry;
  document.getElementById('lblEnergyTitle')!.textContent = tr.energyDiagramTitle;
  document.getElementById('lblMechTitle')!.textContent = tr.mechanismTitle;
  document.getElementById('lblRealTitle')!.textContent = tr.realWorldTitle;
  document.getElementById('lblNextTitle')!.textContent = tr.nextStepTitle;

  document.getElementById('lblQuestsTitle')!.textContent = tr.questsSectionTitle;
  document.getElementById('lblCodexTitle')!.textContent = tr.codexSectionTitle;
  document.getElementById('btnResetProgress')!.textContent = tr.resetProgress;

  document.getElementById('inspTitle')!.textContent = tr.inspectorTitle;
  document.getElementById('lblInspMass')!.textContent = tr.molarMass;
  document.getElementById('lblInspAngle')!.textContent = tr.bondAngle;
  document.getElementById('lblInspLen')!.textContent = tr.bondLength;
  document.getElementById('lblInspPolar')!.textContent = tr.polarity;

  const sel = document.getElementById('selIndicator') as HTMLSelectElement;
  sel.options[0].text = tr.indicatorBtb;
  sel.options[1].text = tr.indicatorPhen;
  sel.options[2].text = tr.indicatorNone;

  updateControlsUI();
  buildCategoryFilters();
  buildPresets();
  buildElementPalette();
  renderStoryPanel(activeReaction);
  renderQuestsAndCodex();
  updateChamberUI();
  if (currentInfoEl) showElementInfo(currentInfoEl);
  if (selectedMolecule) renderMoleculeInspector(selectedMolecule);
}

function buildCategoryFilters(): void {
  const bar = document.getElementById('catFilterBar')!;
  bar.innerHTML = '';
  const cats: (ElementCategory | 'all')[] = ['all', 'nonmetal', 'alkali', 'alkaline', 'transition', 'metal', 'metalloid', 'halogen', 'noble'];
  for (const c of cats) {
    const btn = document.createElement('button');
    const active = filterCat === c;
    btn.className = `shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
      active
        ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]'
        : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)]'
    }`;
    btn.textContent = CATEGORY_LABELS[lang][c];
    btn.addEventListener('click', () => {
      filterCat = c;
      buildCategoryFilters();
      buildElementPalette();
    });
    bar.appendChild(btn);
  }
}

function buildElementPalette(): void {
  const grid = document.getElementById('elementGrid')!;
  grid.innerHTML = '';
  const q = searchQuery.trim().toLowerCase();
  const source = showAllElements ? ELEMENT_ORDER : STARTER_ELEMENTS;

  const filtered = source.filter(sym => {
    const el = ELEMENTS[sym];
    if (showAllElements && filterCat !== 'all' && el.cat !== filterCat) return false;
    if (!showAllElements || !q) return true;
    return (
      el.symbol.toLowerCase().includes(q) ||
      el.ko.toLowerCase().includes(q) ||
      el.en.toLowerCase().includes(q) ||
      String(el.num) === q
    );
  });

  for (const sym of filtered) {
    const el = ELEMENTS[sym];
    const btn = document.createElement('button');
    btn.className = 'el-btn rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] p-2 text-left flex flex-col justify-between min-h-[60px] shadow-xs';
    btn.innerHTML = `
      <div class="flex items-center justify-between w-full">
        <span class="text-[10px] font-mono text-[var(--muted-foreground)]">${el.num}</span>
        <span class="w-2.5 h-2.5 rounded-full" style="background:${CATEGORY_COLORS[el.cat]}"></span>
      </div>
      <div class="text-lg font-extrabold leading-tight tracking-tight">${el.symbol}</div>
      <div class="text-[11px] text-[var(--muted-foreground)] truncate">${lang === 'ko' ? el.ko : el.en}</div>
    `;
    btn.addEventListener('click', () => {
      showElementInfo(el);
      addElement(sym);
    });
    grid.appendChild(btn);
  }
}

function showElementInfo(el: ElementDef): void {
  currentInfoEl = el;
  const card = document.getElementById('elementInfoCard')!;
  card.classList.remove('hidden');
  document.getElementById('elInfoTitle')!.textContent =
    lang === 'ko' ? `${el.symbol} · ${el.ko} (${el.en})` : `${el.symbol} · ${el.en} (${el.ko})`;
  document.getElementById('elInfoMeta')!.textContent = `#${el.num} · ${CATEGORY_LABELS[lang][el.cat]}`;
  document.getElementById('elInfoDesc')!.textContent = lang === 'ko' ? el.descKo : el.descEn;
}

function renderComboHints(): void {
  const box = document.getElementById('comboHintBox')!;
  const pills = document.getElementById('comboHintPills')!;
  const rawCounts = engine.getRawElementCounts();
  const keys = Object.keys(rawCounts);

  if (keys.length !== 1) {
    box.classList.add('hidden');
    return;
  }
  const el = keys[0];
  const tips = COMBO_TIPS[el];
  if (!tips || tips.length === 0) {
    box.classList.add('hidden');
    return;
  }

  document.getElementById('comboHintTitle')!.textContent =
    lang === 'ko' ? `${ELEMENTS[el].ko}(${el})와 어울리는 ${t().comboHintPrefix}` : `${t().comboHintPrefix} with ${ELEMENTS[el].en} (${el})`;
  pills.innerHTML = '';

  for (const tip of tips) {
    const btn = document.createElement('button');
    btn.className = 'px-2.5 py-1 rounded-full bg-[var(--card)] border border-[var(--primary)]/40 hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] text-xs font-semibold transition-colors active:scale-95';
    btn.textContent = lang === 'ko' ? tip.labelKo : tip.labelEn;
    btn.addEventListener('click', () => {
      if (tip.needAqueous && !engine.aqueous) {
        engine.aqueous = true;
        updateControlsUI();
      }
      if (tip.addEl) {
        addElement(tip.addEl);
      } else {
        runReactionEvaluation(false);
      }
    });
    pills.appendChild(btn);
  }
  box.classList.remove('hidden');
}

function launchPreset(p: (typeof PRESETS)[number], autoSpark = false): void {
  clearChamber();
  setTemperature(p.temp);
  engine.catalyst = p.catalyst;
  engine.aqueous = !!p.aqueous;
  if (p.indicator) {
    engine.indicator = p.indicator;
    (document.getElementById('selIndicator') as HTMLSelectElement).value = p.indicator;
  }
  updateControlsUI();
  p.items.forEach((sym, i) => {
    setTimeout(() => addElement(sym, i > 0), i * 65);
  });
  setTimeout(() => {
    if (!activeReaction) {
      if (autoSpark) {
        triggerSpark();
      } else {
        showBanner(
          lang === 'ko' ? p.labelKo : p.labelEn,
          lang === 'ko' ? p.hintKo : p.hintEn,
          `⚡ ${t().sparkShort}`,
          triggerSpark
        );
      }
    }
  }, p.items.length * 70 + 180);
}

function buildPresets(): void {
  const wrap = document.getElementById('presetList')!;
  wrap.innerHTML = '';
  for (const p of PRESETS) {
    const btn = document.createElement('button');
    btn.className = 'shrink-0 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] hover:border-[var(--primary)]/50 text-xs font-medium transition-colors active:scale-95';
    btn.textContent = lang === 'ko' ? p.labelKo : p.labelEn;
    btn.addEventListener('click', () => launchPreset(p, false));
    wrap.appendChild(btn);
  }
}

function addElement(symbol: string, silent = false): void {
  const mol = engine.addElement(symbol);
  if (!mol) {
    showBanner(
      lang === 'ko' ? '반응실이 가득 찼어요' : 'Chamber Full',
      lang === 'ko' ? '🗑 비우기를 누르고 새 조합을 시작해 보세요!' : 'Tap 🗑 Clear to start a fresh combination!'
    );
    return;
  }
  if (!silent) soundFx.play('drop');
  scene3D.spawnBurst(mol.x, mol.y, mol.z, 6, 'flame', ELEMENTS[symbol].color, '#ffffff', 0.45);
  scene3D.syncMolecules();
  updateChamberUI();
  runReactionEvaluation(false);
}

function clearChamber(): void {
  engine.reset();
  activeReaction = null;
  selectedMolecule = null;
  document.getElementById('molInspector')!.classList.add('hidden');
  scene3D.selectedMolId = null;
  scene3D.syncMolecules();
  hideBanner();
  updateChamberUI();
  renderStoryPanel(null);
}

function setTemperature(val: number): void {
  engine.temp = Math.max(25, Math.min(2500, Math.round(val)));
  (document.getElementById('tempSlider') as HTMLInputElement).value = String(engine.temp);
  document.getElementById('tempReadout')!.textContent = `${engine.temp}°C`;
  updateControlsUI();
}

function updateControlsUI(): void {
  const tr = t();
  const tempLbl = engine.temp < 100 ? tr.tempRoom : engine.temp < 500 ? tr.tempHeat : tr.tempHigh;
  const tb = document.getElementById('tempBadge')!;
  tb.textContent = `${engine.temp}°C · ${tempLbl}`;
  tb.style.color = engine.temp >= 1000 ? 'var(--error)' : engine.temp >= 400 ? 'var(--warning)' : 'var(--foreground)';

  const tempBtn = document.getElementById('btnTempToggle')!;
  tempBtn.textContent = `🔥 ${engine.temp}°C`;
  tempBtn.style.color = engine.temp >= 1000 ? 'var(--error)' : engine.temp >= 400 ? 'var(--warning)' : 'var(--foreground)';

  const btnCat = document.getElementById('btnCatalyst')!;
  btnCat.textContent = `⚗ ${tr.catalystShort}${engine.catalyst ? ' ON' : ''}`;
  btnCat.classList.toggle('bg-[var(--secondary)]', engine.catalyst);
  btnCat.classList.toggle('border-[var(--warning)]', engine.catalyst);

  const btnAq = document.getElementById('btnAqueous')!;
  btnAq.textContent = `💧 ${tr.aqueousShort}${engine.aqueous ? ' ON' : ''}`;
  btnAq.classList.toggle('bg-[var(--secondary)]', engine.aqueous);
  btnAq.classList.toggle('border-[var(--link)]', engine.aqueous);

  document.getElementById('indicatorRow')!.classList.toggle('hidden', !engine.aqueous);
  const phBadge = document.getElementById('phBadge')!;
  phBadge.classList.toggle('hidden', !engine.aqueous);
  if (engine.aqueous) {
    const pH = engine.computePH();
    const stateStr = pH < 6.5 ? (lang === 'ko' ? '산성' : 'Acid') : pH > 7.5 ? (lang === 'ko' ? '염기' : 'Base') : (lang === 'ko' ? '중성' : 'Neutral');
    document.getElementById('phText')!.textContent = `pH ${pH.toFixed(1)} · ${stateStr}`;
    (document.getElementById('phDot') as HTMLElement).style.background = engine.getIndicatorColorHex(pH);
  }

  if (activeReaction) {
    document.getElementById('energyDiagramWrap')!.innerHTML = renderEnergyDiagramSVG(activeReaction, engine.catalyst, lang);
  }
}

function updateChamberUI(): void {
  const chips = document.getElementById('chamberChips')!;
  document.getElementById('discoveryPill')!.textContent = `✨ ${t().discoveredCount} ${discovered.size}`;
  updateControlsUI();
  renderComboHints();

  if (engine.molecules.length === 0) {
    chips.innerHTML = `<span class="text-[var(--muted-foreground)] whitespace-nowrap">${t().emptyChamber}</span>`;
    return;
  }

  const grouped = new Map<string, number>();
  for (const m of engine.molecules) {
    grouped.set(m.formula, (grouped.get(m.formula) ?? 0) + 1);
  }
  chips.innerHTML = '';
  for (const [formula, count] of grouped.entries()) {
    const chip = document.createElement('button');
    chip.className = 'shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-mono';
    chip.innerHTML = `<span class="font-bold">${formula}</span><span class="text-[var(--muted-foreground)]">×${count}</span><span class="text-[var(--muted-foreground)] ml-0.5">×</span>`;
    chip.addEventListener('click', () => {
      engine.removeFormula(formula);
      scene3D.syncMolecules();
      updateChamberUI();
      showPendingHintIfAny();
    });
    chips.appendChild(chip);
  }
}

function handleReactionOutcome(outcome: ReactionOutcome): void {
  const { record, vfx, center } = outcome;
  activeReaction = record;
  engine.cascadeCooldownUntil = performance.now() + 1850;

  scene3D.triggerReactionVFX(vfx, center);
  scene3D.syncMolecules();

  if (vfx.type === 'explosion') soundFx.play('explosion');
  else if (vfx.type === 'lightning' || vfx.type === 'neon') soundFx.play('spark');
  else if (vfx.type === 'crystal' || vfx.type === 'precipitate') soundFx.play('crystal');
  else if (vfx.type === 'bubbles') soundFx.play('bubbles');
  else soundFx.play('flame');

  const isNew = !discovered.has(record.id);
  if (isNew) discovered.set(record.id, record);

  const newlyCompleted: string[] = [];
  const discoveredIds = new Set(discovered.keys());
  const pH = engine.computePH();
  for (const m of MISSIONS) {
    if (completedMissions.has(m.id)) continue;
    const hitById = m.targetReactionIds?.some(id => discoveredIds.has(id)) ?? false;
    const hitCustom = m.checkCustom ? m.checkCustom({ discoveredIds, pH, aqueous: engine.aqueous, molecules: engine.molecules }) : false;
    if (hitById || hitCustom) {
      completedMissions.add(m.id);
      newlyCompleted.push(lang === 'ko' ? m.titleKo : m.titleEn);
    }
  }
  if (newlyCompleted.length > 0) soundFx.play('mission');

  persist();
  renderStoryPanel(record);
  renderQuestsAndCodex();
  updateChamberUI();
  document.getElementById('tabBtnQuests')!.textContent = `🏆 ${t().tabQuests} (${completedMissions.size}/${MISSIONS.length})`;
  document.getElementById('mobTabQuests')!.textContent = `${t().tabQuests} (${completedMissions.size}/${MISSIONS.length})`;

  const bannerHead = newlyCompleted.length > 0
    ? `🏆 ${lang === 'ko' ? '미션 달성! ' : 'Quest Clear! '}${newlyCompleted[0]}`
    : `${isNew ? (lang === 'ko' ? '✨ 새 발견! ' : '✨ New Discovery! ') : ''}${lang === 'ko' ? record.titleKo : record.titleEn}`;

  showBanner(
    bannerHead,
    `${record.equation} · ${record.exo ? t().exo : t().endo}`,
    t().whyBtn,
    () => switchTab('story')
  );
}

function showPendingHintIfAny(): void {
  const hint = engine.getPendingHint();
  if (!hint) {
    if (engine.molecules.length === 0) hideBanner();
    return;
  }
  const title = lang === 'ko' ? hint.titleKo : hint.titleEn;
  const desc = lang === 'ko' ? hint.descKo : hint.descEn;

  if (hint.actionType === 'spark') {
    showBanner(title, desc, `⚡ ${t().sparkShort}`, triggerSpark);
  } else if (hint.actionType === 'heat' && hint.actionTemp) {
    showBanner(title, desc, `🔥 ${hint.actionTemp}°C`, () => {
      setTemperature(hint.actionTemp!);
      runReactionEvaluation(false);
    });
  } else if (hint.actionType === 'catalyst') {
    showBanner(title, desc, `⚗ ${t().catalystShort}`, () => {
      engine.catalyst = true;
      if (hint.actionTemp) setTemperature(Math.max(engine.temp, hint.actionTemp + 50));
      updateControlsUI();
      runReactionEvaluation(false);
    });
  } else if (hint.actionType === 'aqueous') {
    showBanner(title, desc, `💧 ${t().aqueousShort}`, () => {
      engine.aqueous = true;
      updateControlsUI();
      runReactionEvaluation(false);
    });
  } else {
    showBanner(title, desc);
  }
}

function runReactionEvaluation(isSpark: boolean): boolean {
  const outcome = engine.evaluateReactions(isSpark);
  if (outcome) {
    handleReactionOutcome(outcome);
    return true;
  }
  showPendingHintIfAny();
  return false;
}

function triggerSpark(): void {
  soundFx.play('spark');
  scene3D.triggerSparkVisual();
  const reacted = runReactionEvaluation(true);
  if (reacted) {
    setTimeout(() => runReactionEvaluation(false), 1950);
  }
}

function renderMoleculeInspector(mol: MoleculeInstance): void {
  selectedMolecule = mol;
  const box = document.getElementById('molInspector')!;
  box.classList.remove('hidden');
  document.getElementById('inspFormula')!.textContent = mol.formula;
  document.getElementById('inspName')!.textContent = lang === 'ko' ? mol.nameKo : mol.nameEn;
  document.getElementById('inspMass')!.textContent = `${mol.mass.toFixed(1)} g/mol`;
  document.getElementById('inspAngle')!.textContent = mol.bondAngleDeg ? `${mol.bondAngleDeg}°` : '—';
  document.getElementById('inspLen')!.textContent = mol.bondLengthPm ? `${mol.bondLengthPm} pm` : '—';
  document.getElementById('inspPolar')!.textContent = mol.polar === undefined ? '—' : mol.polar ? t().polarYes : t().polarNo;
}

function renderStoryPanel(rx: ReactionRecord | null): void {
  const empty = document.getElementById('storyEmpty')!;
  const content = document.getElementById('storyContent')!;
  if (!rx) {
    empty.classList.remove('hidden');
    content.classList.add('hidden');
    return;
  }
  empty.classList.add('hidden');
  content.classList.remove('hidden');

  document.getElementById('rxCategory')!.textContent = lang === 'ko' ? rx.categoryKo : rx.categoryEn;
  document.getElementById('rxTitle')!.textContent = lang === 'ko' ? rx.titleKo : rx.titleEn;
  document.getElementById('rxEquation')!.textContent = rx.equation;
  document.getElementById('rxBondType')!.textContent = lang === 'ko' ? rx.bondTypeKo : rx.bondTypeEn;
  document.getElementById('rxGeometry')!.textContent = lang === 'ko' ? rx.geometryKo : rx.geometryEn;
  document.getElementById('rxExplain')!.textContent = lang === 'ko' ? rx.explainKo : rx.explainEn;
  document.getElementById('rxRealWorld')!.textContent = lang === 'ko' ? rx.realWorldKo : rx.realWorldEn;

  const badge = document.getElementById('rxEnthalpyBadge')!;
  badge.textContent = `${rx.exo ? t().exo : t().endo} ${rx.enthalpy}`;
  badge.style.color = rx.exo ? 'var(--warning)' : 'var(--link)';

  document.getElementById('energyDiagramWrap')!.innerHTML = renderEnergyDiagramSVG(rx, engine.catalyst, lang);

  const nextBox = document.getElementById('rxNextStepBox')!;
  const nextTxt = lang === 'ko' ? rx.nextStepKo : rx.nextStepEn;
  if (nextTxt) {
    document.getElementById('rxNextStepText')!.textContent = nextTxt;
    nextBox.classList.remove('hidden');
  } else {
    nextBox.classList.add('hidden');
  }
}

function renderQuestsAndCodex(): void {
  const rank = getRankTitle();
  const totalKnown = REACTIONS.length + 5;
  document.getElementById('rankLabel')!.textContent = `Lv.${rank.level} ${rank.label}`;
  document.getElementById('rankStats')!.textContent = `${t().tabQuests}: ${completedMissions.size}/${MISSIONS.length} · ${t().discoveredCount}: ${discovered.size}/${totalKnown}`;
  document.getElementById('rankXpBadge')!.textContent = `${rank.xp} XP`;
  (document.getElementById('rankProgBar') as HTMLElement).style.width = `${Math.min(100, Math.round((rank.xp / rank.maxXp) * 100))}%`;

  const mList = document.getElementById('missionList')!;
  mList.innerHTML = '';
  for (const m of MISSIONS) {
    const done = completedMissions.has(m.id);
    const card = document.createElement('div');
    card.className = `rounded-xl border p-2.5 text-xs space-y-1 ${done ? 'border-[var(--success)]/50 bg-[var(--background)]/70' : 'border-[var(--border)] bg-[var(--background)]'}`;
    card.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="font-semibold flex items-center gap-1.5">
          <span>${done ? '✅' : '🎯'}</span>
          <span>${lang === 'ko' ? m.titleKo : m.titleEn}</span>
        </div>
        <span class="shrink-0 font-mono text-[11px] ${done ? 'text-[var(--success)] font-bold' : 'text-[var(--muted-foreground)]'}">${done ? t().missionCompleted : `+${m.rewardXp} XP`}</span>
      </div>
      <p class="text-[var(--muted-foreground)] leading-relaxed">${lang === 'ko' ? m.descKo : m.descEn}</p>
      <details class="text-[11px] text-[var(--muted-foreground)]">
        <summary class="cursor-pointer font-semibold text-[var(--link)]">${t().missionHint}</summary>
        <p class="mt-1 pl-2 border-l-2 border-[var(--border)]">${lang === 'ko' ? m.hintKo : m.hintEn}</p>
      </details>
    `;
    mList.appendChild(card);
  }

  const lList = document.getElementById('logList')!;
  lList.innerHTML = '';
  if (discovered.size === 0) {
    lList.innerHTML = `<div class="text-xs text-[var(--muted-foreground)] py-4 text-center">${t().discoveryEmpty}</div>`;
    return;
  }
  for (const rx of Array.from(discovered.values()).reverse()) {
    const btn = document.createElement('button');
    btn.className = 'w-full text-left rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] p-2.5 space-y-0.5 transition-colors';
    btn.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-semibold truncate">${lang === 'ko' ? rx.titleKo : rx.titleEn}</span>
        <span class="text-[11px] font-mono text-[var(--muted-foreground)] shrink-0">${rx.enthalpy}</span>
      </div>
      <div class="text-xs font-mono text-[var(--muted-foreground)]">${rx.equation}</div>
    `;
    btn.addEventListener('click', () => {
      activeReaction = rx;
      renderStoryPanel(rx);
      switchTab('story');
    });
    lList.appendChild(btn);
  }
}

function setSimSpeed(spd: number): void {
  scene3D.timeScale = spd;
  document.querySelectorAll<HTMLButtonElement>('.spd-btn').forEach(b => {
    const on = Number(b.dataset.speed) === spd;
    b.classList.toggle('bg-[var(--primary)]', on);
    b.classList.toggle('text-[var(--primary-foreground)]', on);
  });
}

function doSnapshot(): void {
  const title = activeReaction ? (lang === 'ko' ? activeReaction.titleKo : activeReaction.titleEn) : t().appTitle;
  const eq = activeReaction ? `${activeReaction.equation} · v${APP_VERSION}` : `Chemistry 3D Lab v${APP_VERSION}`;
  const dataUrl = scene3D.captureSnapshot(title, eq);
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `chemistry-3d-v${APP_VERSION}-${Date.now()}.png`;
  a.click();
}

function bindEvents(): void {
  document.querySelectorAll<HTMLButtonElement>('.tab-btn, .mob-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (mobileExpanded3D) toggleMobileExpand3D();
      switchTab(btn.dataset.tab as typeof activeTab);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      scene3D.setRenderMode(btn.dataset.mode as RenderMode);
      applyLocalizedLabels();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.spd-btn').forEach(btn => {
    btn.addEventListener('click', () => setSimSpeed(Number(btn.dataset.speed)));
  });

  // 🎲 Surprise Me!
  document.getElementById('btnSurprise')!.addEventListener('click', () => {
    let idx = Math.floor(Math.random() * PRESETS.length);
    if (idx === lastSurpriseIdx) idx = (idx + 1) % PRESETS.length;
    lastSurpriseIdx = idx;
    launchPreset(PRESETS[idx], true);
  });

  // Instant EN <-> KO Switch
  document.getElementById('btnLang')!.addEventListener('click', () => {
    lang = lang === 'ko' ? 'en' : 'ko';
    persist();
    applyLocalizedLabels();
    const bannerVisible = !document.getElementById('chamberBanner')!.classList.contains('hidden');
    if (bannerVisible) {
      if (activeReaction) {
        showBanner(
          lang === 'ko' ? activeReaction.titleKo : activeReaction.titleEn,
          `${activeReaction.equation} · ${activeReaction.exo ? t().exo : t().endo}`,
          t().whyBtn,
          () => switchTab('story')
        );
      } else {
        showPendingHintIfAny();
      }
    }
  });

  // Settings Modal
  document.getElementById('btnSettings')!.addEventListener('click', () => setSettingsOpen(true));
  document.getElementById('btnCloseSettings')!.addEventListener('click', () => setSettingsOpen(false));
  document.getElementById('settingsModal')!.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) setSettingsOpen(false);
  });

  document.getElementById('btnAutoRotate')!.addEventListener('click', () => {
    scene3D.setAutoRotate(!scene3D.autoRotate);
    applyLocalizedLabels();
  });
  document.getElementById('btnSound')!.addEventListener('click', () => {
    soundFx.enabled = !soundFx.enabled;
    persist();
    applyLocalizedLabels();
  });
  document.getElementById('btnTheme')!.addEventListener('click', () => {
    isLight = !isLight;
    document.documentElement.classList.toggle('light', isLight);
    scene3D.setTheme(isLight);
    persist();
    applyLocalizedLabels();
  });
  document.getElementById('btnSnapshot')!.addEventListener('click', () => {
    setSettingsOpen(false);
    doSnapshot();
  });

  // Starter 12 <-> All 36 Toggle
  document.getElementById('btnToggleAllEl')!.addEventListener('click', () => {
    showAllElements = !showAllElements;
    document.getElementById('allElTools')!.classList.toggle('hidden', !showAllElements);
    applyLocalizedLabels();
  });

  document.getElementById('elSearch')!.addEventListener('input', (e) => {
    searchQuery = (e.target as HTMLInputElement).value;
    buildElementPalette();
  });

  // 3D Stage & Lab Controls
  document.getElementById('btnElectronFlow')!.addEventListener('click', () => {
    scene3D.setElectronFlow(!scene3D.showElectronFlow);
    applyLocalizedLabels();
  });
  document.getElementById('btnReplayElectrons')!.addEventListener('click', () => {
    scene3D.replayElectronAnimation();
    soundFx.play('crystal');
  });
  document.getElementById('btnResetCam')!.addEventListener('click', () => scene3D.resetCamera());
  document.getElementById('btnMobileExpand')!.addEventListener('click', toggleMobileExpand3D);
  document.getElementById('btnCloseInsp')!.addEventListener('click', () => {
    selectedMolecule = null;
    scene3D.selectedMolId = null;
    document.getElementById('molInspector')!.classList.add('hidden');
  });
  document.getElementById('btnCloseBanner')!.addEventListener('click', hideBanner);

  document.getElementById('btnTempToggle')!.addEventListener('click', () => setTempDrawer(!tempDrawerOpen));
  document.getElementById('tempSlider')!.addEventListener('input', (e) => {
    setTemperature(Number((e.target as HTMLInputElement).value));
    runReactionEvaluation(false);
  });
  document.querySelectorAll<HTMLButtonElement>('.temp-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      setTemperature(Number(btn.dataset.temp));
      runReactionEvaluation(false);
    });
  });

  document.getElementById('btnAqueous')!.addEventListener('click', () => {
    engine.aqueous = !engine.aqueous;
    updateControlsUI();
    runReactionEvaluation(false);
  });
  document.getElementById('btnCatalyst')!.addEventListener('click', () => {
    engine.catalyst = !engine.catalyst;
    updateControlsUI();
    runReactionEvaluation(false);
  });
  document.getElementById('selIndicator')!.addEventListener('change', (e) => {
    engine.indicator = (e.target as HTMLSelectElement).value as IndicatorType;
    updateControlsUI();
  });
  document.getElementById('btnSpark')!.addEventListener('click', triggerSpark);
  document.getElementById('btnClear')!.addEventListener('click', clearChamber);

  document.getElementById('btnResetProgress')!.addEventListener('click', () => {
    discovered.clear();
    completedMissions.clear();
    clearSavedLabState();
    applyLocalizedLabels();
  });

  window.addEventListener('keydown', (e) => {
    if (document.activeElement?.tagName === 'INPUT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      triggerSpark();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      clearChamber();
    } else if (e.key === 'Escape' && settingsOpen) {
      setSettingsOpen(false);
    }
  });
}

// Boot
mountShell();
scene3D = new ThreeChemistryScene(document.getElementById('canvasWrap')!, engine);
scene3D.setTheme(isLight);
scene3D.onSelectMolecule = (mol) => {
  if (mol) renderMoleculeInspector(mol);
  else document.getElementById('molInspector')!.classList.add('hidden');
};
scene3D.onPeriodicReactionCheck = () => {
  runReactionEvaluation(false);
};

bindEvents();
switchTab('mix');
applyLocalizedLabels();

// Welcoming live showcase: N2 + O2 waiting for a 1-tap ⚡ Spark!
engine.addElement('N');
engine.addElement('O');
engine.addElement('O');
scene3D.syncMolecules();
updateChamberUI();
showBanner(
  lang === 'ko' ? '⚡ 번개를 날려볼까요? (질소 + 산소)' : '⚡ Ready to Spark? (Nitrogen + Oxygen)',
  lang === 'ko'
    ? '공기 속 질소와 산소에 ⚡ 방전을 가해 2단계 연쇄 산화(NO → NO₂)를 일으켜 보세요!'
    : 'Hit ⚡ Spark to snap N≡N triple bonds and watch N₂ + O₂ cascade into NO₂!',
  `⚡ ${t().sparkShort}`,
  triggerSpark
);
