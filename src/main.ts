import './styles.css';
import { App as CapApp } from '@capacitor/app';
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
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.1.0';
const APP_BUILD = typeof __APP_BUILD__ !== 'undefined' ? __APP_BUILD__ : 20100;

const saved = loadLabState();
let lang: Lang = saved.lang;
let isLight = saved.isLight;
soundFx.enabled = saved.soundEnabled;

let activeTab: 'elements' | 'analysis' | 'missions' | 'log' = 'elements';
let filterCat: ElementCategory | 'all' = 'all';
let searchQuery = '';
let selectedMolecule: MoleculeInstance | null = null;
let activeReaction: ReactionRecord | null = null;
let mobileExpanded3D = false;
let mobileTempDrawerOpen = false;
let settingsOpen = false;

const discovered = new Map<string, ReactionRecord>(saved.discovered.map(r => [r.id, r]));
const completedMissions = new Set<string>(saved.completedMissions);

const engine = new ChemistryEngine();
let scene3D: ThreeChemistryScene;

const SPEED_CYCLE = [1, 0.25, 2, 0] as const;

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

function formatSpeedLabel(spd: number): string {
  return spd === 0 ? '⏸' : `${spd}x`;
}

function mountShell(): void {
  if (isLight) document.documentElement.classList.add('light');
  else document.documentElement.classList.remove('light');

  const root = document.getElementById('app')!;
  root.className = 'app-shell flex flex-col overflow-hidden lg:overflow-visible';
  root.innerHTML = `
    <!-- Slim Native-Ready Header -->
    <header class="safe-top shrink-0 border-b border-[var(--border)] bg-[var(--card)] px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2 min-w-0">
        <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">3D</div>
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 min-w-0">
            <h1 id="hdrTitle" class="text-sm sm:text-base font-semibold leading-tight truncate"></h1>
            <span class="px-1.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 text-[10px] sm:text-[11px] font-mono font-semibold shrink-0">v${APP_VERSION}</span>
          </div>
          <p id="hdrSub" class="text-xs text-[var(--muted-foreground)] hidden lg:block truncate"></p>
        </div>
      </div>

      <!-- Desktop Toolbar (lg+) -->
      <div class="hidden lg:flex items-center gap-1.5 flex-wrap">
        <div class="inline-flex rounded-lg border border-[var(--border)] bg-[var(--background)] p-0.5 text-xs" role="group">
          <button data-mode="ballstick" class="mode-btn px-2 py-1 rounded-md font-medium"></button>
          <button data-mode="spacefill" class="mode-btn px-2 py-1 rounded-md font-medium"></button>
          <button data-mode="orbital" class="mode-btn px-2 py-1 rounded-md font-medium"></button>
          <button data-mode="esp" class="mode-btn px-2 py-1 rounded-md font-medium"></button>
        </div>
        <button id="btnAutoRotate" class="px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:bg-[var(--secondary)]"></button>
        <button id="btnSound" class="px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:bg-[var(--secondary)]"></button>
        <button id="btnLang" class="px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-mono font-semibold hover:bg-[var(--secondary)]">EN</button>
        <button id="btnTheme" class="px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:bg-[var(--secondary)]"></button>
        <button id="btnSnapshot" class="px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:bg-[var(--secondary)]"></button>
        <button id="btnClear" class="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium text-[var(--error)] hover:bg-[var(--secondary)]"></button>
      </div>

      <!-- Mobile Compact Actions (< lg) -->
      <div class="flex lg:hidden items-center gap-1.5 shrink-0">
        <button id="btnMobileLang" aria-label="Switch Language" class="px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-mono font-semibold active:scale-95">한글</button>
        <button id="btnMobileClear" class="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium text-[var(--error)] active:scale-95"></button>
        <button id="btnMobileSettings" aria-label="Settings" class="w-8 h-8 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm flex items-center justify-center active:scale-95">⚙</button>
      </div>
    </header>

    <!-- Main Split Workspace: Fixed Split on Mobile, 12-Col Grid on Desktop -->
    <main class="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-0 lg:gap-3 p-0 lg:p-3 max-w-[1680px] w-full mx-auto overflow-hidden lg:overflow-visible">

      <!-- Left/Top: 3D Reaction Chamber -->
      <section id="chamberSection" class="shrink-0 h-[44dvh] transition-[height] duration-200 lg:h-auto lg:col-span-8 flex flex-col bg-[var(--card)] border-b lg:border border-[var(--border)] lg:rounded-xl overflow-hidden lg:min-h-[660px]">

        <!-- Single-Row Scrollable Composition Bar -->
        <div class="px-2.5 sm:px-3 py-1.5 border-b border-[var(--border)] flex items-center justify-between gap-2 text-xs shrink-0 min-h-[34px]">
          <div id="chamberChips" class="flex items-center gap-1.5 flex-nowrap lg:flex-wrap overflow-x-auto no-scrollbar min-w-0"></div>
          <span id="atomCounter" class="text-[11px] text-[var(--muted-foreground)] font-mono tabular-nums shrink-0"></span>
        </div>

        <!-- Three.js WebGL Viewport -->
        <div id="canvasWrap" class="relative flex-1 min-h-[160px] lg:min-h-[470px] overflow-hidden studio-backdrop">
          <!-- Top-left Compact Telemetry -->
          <div class="pointer-events-none absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-wrap items-center gap-1 text-[11px] sm:text-xs z-10 max-w-[58%]">
            <div id="tempBadge" class="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-mono tabular-nums font-medium"></div>
            <div id="catBadge" class="hidden px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-medium text-[var(--warning)]"></div>
            <div id="phBadge" class="hidden px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-mono tabular-nums font-semibold flex items-center gap-1">
              <span id="phDot" class="w-2 h-2 rounded-full"></span>
              <span id="phText">pH 7.0</span>
            </div>
          </div>

          <!-- Top-right Camera & Speed Controls -->
          <div class="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1 z-10">
            <!-- Desktop full speed strip -->
            <div class="hidden sm:inline-flex rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur p-0.5 text-[11px] font-mono">
              <button data-speed="0" class="spd-btn px-1.5 py-0.5 rounded">⏸</button>
              <button data-speed="0.25" class="spd-btn px-1.5 py-0.5 rounded">0.25x</button>
              <button data-speed="1" class="spd-btn px-1.5 py-0.5 rounded bg-[var(--primary)] text-[var(--primary-foreground)]">1x</button>
              <button data-speed="2" class="spd-btn px-1.5 py-0.5 rounded">2x</button>
            </div>
            <!-- Mobile single-tap speed cycle -->
            <button id="btnMobileSpeed" class="sm:hidden px-2 h-7 rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-[11px] font-mono font-semibold active:scale-95">1x</button>
            <!-- Desktop +/- zoom -->
            <button id="btnZoomIn" class="hidden sm:inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs font-bold hover:bg-[var(--secondary)]">+</button>
            <button id="btnZoomOut" class="hidden sm:inline-flex items-center justify-center w-7 h-7 rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs font-bold hover:bg-[var(--secondary)]">−</button>
            <button id="btnResetCam" class="w-7 h-7 rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs flex items-center justify-center hover:bg-[var(--secondary)] active:scale-95">↺</button>
            <button id="btnMobileExpand" class="lg:hidden w-7 h-7 rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs flex items-center justify-center active:scale-95" aria-label="Expand 3D">⤢</button>
          </div>

          <!-- Floating 3D Molecule Click Inspector (Bottom sheet on mobile, top-right card on desktop) -->
          <div id="molInspector" class="hidden absolute inset-x-2 bottom-2 sm:inset-auto sm:top-14 sm:right-3 sm:w-64 rounded-xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur p-2.5 sm:p-3 shadow-lg text-xs z-30 animate-pop space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-baseline gap-2 sm:block">
                <div id="inspTitle" class="hidden sm:block text-[11px] text-[var(--muted-foreground)]"></div>
                <div id="inspFormula" class="text-sm sm:text-base font-bold font-mono"></div>
                <div id="inspName" class="text-xs text-[var(--muted-foreground)] truncate"></div>
              </div>
              <button id="btnCloseInsp" class="w-6 h-6 rounded hover:bg-[var(--secondary)] text-[var(--muted-foreground)] flex items-center justify-center shrink-0">✕</button>
            </div>
            <div class="grid grid-cols-4 sm:grid-cols-2 gap-1.5 pt-1 border-t border-[var(--border)]">
              <div class="rounded bg-[var(--background)] p-1.5">
                <div id="lblInspMass" class="text-[10px] text-[var(--muted-foreground)] truncate"></div>
                <div id="inspMass" class="font-mono font-semibold text-[11px] sm:text-xs"></div>
              </div>
              <div class="rounded bg-[var(--background)] p-1.5">
                <div id="lblInspAngle" class="text-[10px] text-[var(--muted-foreground)] truncate"></div>
                <div id="inspAngle" class="font-mono font-semibold text-[11px] sm:text-xs"></div>
              </div>
              <div class="rounded bg-[var(--background)] p-1.5">
                <div id="lblInspLen" class="text-[10px] text-[var(--muted-foreground)] truncate"></div>
                <div id="inspLen" class="font-mono font-semibold text-[11px] sm:text-xs"></div>
              </div>
              <div class="rounded bg-[var(--background)] p-1.5">
                <div id="lblInspPolar" class="text-[10px] text-[var(--muted-foreground)] truncate"></div>
                <div id="inspPolar" class="font-semibold text-[11px] sm:text-xs truncate"></div>
              </div>
            </div>
          </div>

          <!-- Dismissible Actionable Banner -->
          <div id="chamberBanner" class="hidden absolute bottom-2 left-2 right-2 sm:bottom-3 sm:left-3 sm:right-auto sm:max-w-lg rounded-xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-sm z-20 animate-pop">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex-1">
                <div id="bannerTitle" class="text-xs font-semibold truncate"></div>
                <div id="bannerDesc" class="text-[11px] sm:text-xs text-[var(--muted-foreground)] mt-0.5 line-clamp-2 leading-snug"></div>
              </div>
              <button id="bannerAction" class="hidden shrink-0 px-2.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium active:scale-95"></button>
              <button id="btnCloseBanner" aria-label="Close" class="shrink-0 w-6 h-6 rounded-md text-[var(--muted-foreground)] hover:bg-[var(--secondary)] flex items-center justify-center text-xs">✕</button>
            </div>
          </div>

          <!-- Subtle Version & Orbit Watermark -->
          <div class="pointer-events-none absolute bottom-1.5 right-2.5 flex items-center gap-2 text-[10px] sm:text-[11px] text-[var(--muted-foreground)] opacity-70 z-10">
            <span id="orbitHint" class="hidden sm:inline"></span>
            <span class="font-mono font-semibold">v${APP_VERSION}</span>
          </div>
        </div>

        <!-- Lab Controls: Compact Single-Row on Mobile (+ collapsible temp slider), Full on Desktop -->
        <div class="border-t border-[var(--border)] bg-[var(--card)] px-2.5 sm:px-3.5 py-2 sm:py-3 shrink-0 space-y-2">
          <!-- Mobile Quick Action Strip (< lg) -->
          <div class="flex lg:hidden items-center gap-1.5">
            <button id="btnMobileTempToggle" class="px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-mono font-medium shrink-0 active:scale-95">🌡 25°C</button>
            <button id="btnMobileAqueous" class="px-2 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium shrink-0 active:scale-95"></button>
            <button id="btnMobileCatalyst" class="px-2 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium shrink-0 active:scale-95"></button>
            <button id="btnMobileSpark" class="flex-1 py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold flex items-center justify-center gap-1 shadow-sm active:scale-95">
              <span>⚡</span>
              <span id="lblMobileSpark"></span>
            </button>
          </div>

          <!-- Temperature Slider & Indicator Drawer (Collapsible on Mobile, Always Open on Desktop) -->
          <div id="tempControlsWrap" class="hidden lg:flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex-1 min-w-[200px] space-y-1">
              <div class="flex items-center justify-between text-xs">
                <label id="lblTemp" for="tempSlider" class="font-medium"></label>
                <div class="flex items-center gap-1.5">
                  <button data-temp="25" id="btnTempRoom" class="temp-preset px-1.5 py-0.5 rounded border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"></button>
                  <button data-temp="600" id="btnTempHeat" class="temp-preset px-1.5 py-0.5 rounded border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"></button>
                  <button data-temp="1800" id="btnTempHigh" class="temp-preset px-1.5 py-0.5 rounded border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"></button>
                  <span id="tempReadout" class="font-mono tabular-nums font-semibold w-14 text-right">25°C</span>
                </div>
              </div>
              <input id="tempSlider" type="range" min="25" max="2500" step="25" value="25" class="w-full h-2 sm:h-1.5 rounded-lg cursor-pointer" />
            </div>

            <!-- Indicator Selector (shown whenever Aqueous is active) + Desktop Condition Buttons -->
            <div class="flex items-center gap-1.5 flex-wrap w-full lg:w-auto justify-end">
              <select id="selIndicator" class="hidden px-2 py-1.5 sm:py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)] w-full lg:w-auto">
                <option value="btb">BTB</option>
                <option value="phenolphthalein">Phenolphthalein</option>
                <option value="none">None</option>
              </select>
              <button id="btnAqueous" class="hidden lg:inline-flex px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:bg-[var(--secondary)]"></button>
              <button id="btnCatalyst" class="hidden lg:inline-flex px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:bg-[var(--secondary)]"></button>
              <button id="btnSpark" class="hidden lg:inline-flex px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold hover:opacity-90 active:scale-95 transition-all items-center gap-1.5 shadow-sm">
                <span>⚡</span>
                <span id="lblSpark"></span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Right / Bottom Panel: 4 Commercial Tabs -->
      <aside class="flex-1 min-h-0 lg:col-span-4 flex flex-col bg-[var(--card)] lg:border border-[var(--border)] lg:rounded-xl overflow-hidden lg:max-h-[760px]">
        <!-- Desktop Top Tab Bar (lg+) -->
        <div class="hidden lg:grid grid-cols-4 border-b border-[var(--border)] text-xs font-medium shrink-0">
          <button data-tab="elements" id="tabBtnElements" class="tab-btn py-2.5 px-1 border-b-2"></button>
          <button data-tab="analysis" id="tabBtnAnalysis" class="tab-btn py-2.5 px-1 border-b-2"></button>
          <button data-tab="missions" id="tabBtnMissions" class="tab-btn py-2.5 px-1 border-b-2"></button>
          <button data-tab="log" id="tabBtnLog" class="tab-btn py-2.5 px-1 border-b-2"></button>
        </div>

        <!-- Tab 1: Elements & Presets -->
        <div id="tab-elements" class="tab-panel flex-1 overflow-y-auto thin-scroll p-2.5 sm:p-3 space-y-2.5 sm:space-y-3">
          <div>
            <h2 id="lblPresetsTitle" class="text-[11px] sm:text-xs font-semibold text-[var(--muted-foreground)] mb-1"></h2>
            <!-- Single-row horizontal swipe on mobile, wrapped grid on desktop -->
            <div id="presetList" class="flex flex-nowrap lg:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-0.5"></div>
          </div>

          <div class="space-y-1.5 sm:space-y-2">
            <div class="flex items-center justify-between gap-2">
              <h2 id="lblElementsTitle" class="text-[11px] sm:text-xs font-semibold text-[var(--muted-foreground)]"></h2>
              <span id="elCountBadge" class="text-[11px] font-mono text-[var(--muted-foreground)]">36</span>
            </div>
            <div class="flex items-center gap-1.5">
              <input id="elSearch" type="search" class="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:border-[var(--primary)]" />
            </div>
            <div id="catFilterBar" class="flex gap-1 overflow-x-auto no-scrollbar pb-0.5"></div>
            <div id="elementGrid" class="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-4 gap-1.5"></div>
          </div>

          <div class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5 text-xs space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span id="elInfoTitle" class="font-semibold"></span>
              <span id="elInfoMeta" class="font-mono text-[11px] text-[var(--muted-foreground)]"></span>
            </div>
            <div id="elInfoSub" class="text-[11px] font-mono text-[var(--muted-foreground)]"></div>
            <p id="elInfoDesc" class="text-[var(--muted-foreground)] leading-relaxed"></p>
          </div>
        </div>

        <!-- Tab 2: Live Reaction Analysis & Energy Diagram -->
        <div id="tab-analysis" class="tab-panel hidden flex-1 overflow-y-auto thin-scroll p-3 space-y-3">
          <div id="stoichBox" class="hidden rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5 text-xs space-y-1.5">
            <div id="lblStoichTitle" class="font-semibold text-[var(--muted-foreground)]"></div>
            <div id="stoichChips" class="flex flex-wrap gap-1.5"></div>
          </div>

          <div id="analysisEmpty" class="py-6 text-center space-y-2">
            <p id="lblAnEmptyTitle" class="text-sm font-medium"></p>
            <p id="lblAnEmptyDesc" class="text-xs text-[var(--muted-foreground)] leading-relaxed"></p>
          </div>

          <div id="analysisContent" class="hidden space-y-3 animate-pop">
            <div class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div id="rxCategory" class="text-xs font-medium text-[var(--muted-foreground)]"></div>
                  <h2 id="rxTitle" class="text-sm font-bold mt-0.5"></h2>
                </div>
                <span id="rxEnthalpyBadge" class="shrink-0 px-2 py-0.5 rounded-full text-xs font-mono font-medium border border-[var(--border)]"></span>
              </div>
              <div id="rxEquation" class="py-2 px-3 rounded-md bg-[var(--card)] border border-[var(--border)] font-mono text-sm font-semibold text-center"></div>
              <div class="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div class="rounded-md bg-[var(--card)] border border-[var(--border)] p-2">
                  <div id="lblBondType" class="text-[var(--muted-foreground)]"></div>
                  <div id="rxBondType" class="font-semibold mt-0.5"></div>
                </div>
                <div class="rounded-md bg-[var(--card)] border border-[var(--border)] p-2">
                  <div id="lblGeom" class="text-[var(--muted-foreground)]"></div>
                  <div id="rxGeometry" class="font-semibold mt-0.5"></div>
                </div>
              </div>
            </div>

            <div class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5 space-y-1">
              <div id="lblEnergyTitle" class="text-xs font-semibold text-[var(--muted-foreground)]"></div>
              <div id="energyDiagramWrap"></div>
            </div>

            <div class="space-y-1 text-xs">
              <h3 id="lblMechTitle" class="font-semibold"></h3>
              <p id="rxExplain" class="text-[var(--muted-foreground)] leading-relaxed"></p>
            </div>

            <div class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5 space-y-1 text-xs">
              <div id="lblRealTitle" class="font-semibold"></div>
              <p id="rxRealWorld" class="text-[var(--muted-foreground)] leading-relaxed"></p>
            </div>

            <div id="rxNextStepBox" class="hidden rounded-lg border border-[var(--border)] bg-[var(--secondary)] p-2.5 text-xs space-y-1">
              <div id="lblNextTitle" class="font-semibold"></div>
              <p id="rxNextStepText" class="text-[var(--muted-foreground)] leading-relaxed"></p>
            </div>
          </div>
        </div>

        <!-- Tab 3: Interactive Curriculum Missions -->
        <div id="tab-missions" class="tab-panel hidden flex-1 overflow-y-auto thin-scroll p-3 space-y-3">
          <div class="rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5 space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span id="lblMissionProg" class="font-semibold"></span>
              <span id="missionXpReadout" class="font-mono font-semibold text-[var(--primary)]"></span>
            </div>
            <div class="w-full h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
              <div id="missionProgBar" class="h-full bg-[var(--success)] transition-all duration-300" style="width:0%"></div>
            </div>
          </div>
          <div id="missionList" class="space-y-2"></div>
        </div>

        <!-- Tab 4: Persisted Discovery Codex -->
        <div id="tab-log" class="tab-panel hidden flex-1 overflow-y-auto thin-scroll p-3 space-y-3">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span id="lblDiscProg" class="font-semibold"></span>
              <span id="discProgressText" class="font-mono text-[var(--muted-foreground)]"></span>
            </div>
            <div class="w-full h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
              <div id="discProgressBar" class="h-full bg-[var(--primary)] transition-all duration-300" style="width:0%"></div>
            </div>
          </div>
          <div id="logList" class="space-y-1.5"></div>
          <div class="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2 text-[11px] text-[var(--muted-foreground)]">
            <span class="font-mono">Chemistry 3D Lab v${APP_VERSION} (Build ${APP_BUILD})</span>
            <button id="btnResetProgress" class="px-2.5 py-1 rounded border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--error)] hover:bg-[var(--secondary)]"></button>
          </div>
        </div>
      </aside>
    </main>

    <!-- Native Mobile Bottom Navigation Bar (< lg) -->
    <nav class="lg:hidden safe-bottom shrink-0 border-t border-[var(--border)] bg-[var(--card)] grid grid-cols-4 text-[11px] font-medium">
      <button data-tab="elements" class="mob-tab-btn py-2 flex flex-col items-center justify-center gap-0.5 active:scale-95">
        <span class="text-base leading-none">⚛</span>
        <span id="mobTabElements"></span>
      </button>
      <button data-tab="analysis" class="mob-tab-btn py-2 flex flex-col items-center justify-center gap-0.5 active:scale-95">
        <span class="text-base leading-none">📊</span>
        <span id="mobTabAnalysis"></span>
      </button>
      <button data-tab="missions" class="mob-tab-btn py-2 flex flex-col items-center justify-center gap-0.5 active:scale-95 relative">
        <span class="text-base leading-none">🏆</span>
        <span id="mobTabMissions"></span>
      </button>
      <button data-tab="log" class="mob-tab-btn py-2 flex flex-col items-center justify-center gap-0.5 active:scale-95">
        <span class="text-base leading-none">📖</span>
        <span id="mobTabLog"></span>
      </button>
    </nav>

    <!-- Mobile Settings & Version Bottom-Sheet Modal -->
    <div id="settingsModal" class="hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="w-full sm:max-w-md bg-[var(--card)] border-t sm:border border-[var(--border)] rounded-t-2xl sm:rounded-2xl p-4 pb-6 safe-bottom space-y-4 animate-sheet shadow-2xl">
        <div class="flex items-center justify-between">
          <h2 id="lblSettingsTitle" class="text-sm font-bold"></h2>
          <button id="btnCloseSettings" class="px-2.5 py-1 rounded-lg bg-[var(--secondary)] text-xs font-medium"></button>
        </div>

        <div class="space-y-1.5">
          <div id="lblRenderMode" class="text-xs font-semibold text-[var(--muted-foreground)]"></div>
          <div class="grid grid-cols-2 gap-1.5 text-xs">
            <button data-mode="ballstick" class="mob-mode-btn py-2 px-3 rounded-lg border border-[var(--border)] font-medium text-center"></button>
            <button data-mode="spacefill" class="mob-mode-btn py-2 px-3 rounded-lg border border-[var(--border)] font-medium text-center"></button>
            <button data-mode="orbital" class="mob-mode-btn py-2 px-3 rounded-lg border border-[var(--border)] font-medium text-center"></button>
            <button data-mode="esp" class="mob-mode-btn py-2 px-3 rounded-lg border border-[var(--border)] font-medium text-center"></button>
          </div>
        </div>

        <div class="space-y-1.5">
          <div id="lblAppOptions" class="text-xs font-semibold text-[var(--muted-foreground)]"></div>
          <div class="grid grid-cols-2 gap-1.5 text-xs">
            <button id="btnMobAutoRotate" class="py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] font-medium"></button>
            <button id="btnMobSound" class="py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] font-medium"></button>
            <button id="btnMobLang" class="py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] font-mono font-semibold"></button>
            <button id="btnMobTheme" class="py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] font-medium"></button>
          </div>
          <button id="btnMobSnapshot" class="w-full py-2 px-3 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium"></button>
        </div>

        <!-- Explicit Version Info Card -->
        <div class="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 flex items-center justify-between text-xs">
          <div>
            <div id="lblVersionInfo" class="text-[11px] text-[var(--muted-foreground)]"></div>
            <div class="font-semibold mt-0.5">Chemistry 3D Lab</div>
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
  sec.classList.toggle('h-[44dvh]', !mobileExpanded3D);
  sec.classList.toggle('h-[74dvh]', mobileExpanded3D);
  const btn = document.getElementById('btnMobileExpand')!;
  btn.textContent = mobileExpanded3D ? '⤡' : '⤢';
  btn.title = mobileExpanded3D ? t().collapseView : t().expandView;
  setTimeout(() => scene3D.resize(), 220);
}

function setMobileTempDrawer(open: boolean): void {
  mobileTempDrawerOpen = open;
  const wrap = document.getElementById('tempControlsWrap')!;
  wrap.classList.toggle('hidden', !open);
  wrap.classList.toggle('flex', open);
  document.getElementById('btnMobileTempToggle')!.classList.toggle('border-[var(--primary)]', open);
  setTimeout(() => scene3D.resize(), 60);
}

function applyLocalizedLabels(): void {
  const tr = t();
  document.documentElement.lang = lang;
  document.title = `${tr.appTitle} — v${APP_VERSION}`;
  document.getElementById('hdrTitle')!.textContent = tr.appTitle;
  document.getElementById('hdrSub')!.textContent = tr.appSubtitle;

  const modeLabels: Record<RenderMode, string> = {
    ballstick: tr.modeBallStick,
    spacefill: tr.modeSpaceFill,
    orbital: tr.modeOrbital,
    esp: tr.modeEsp
  };

  document.querySelectorAll<HTMLButtonElement>('.mode-btn, .mob-mode-btn').forEach(btn => {
    const m = btn.dataset.mode as RenderMode;
    btn.textContent = modeLabels[m];
    const active = scene3D && scene3D.renderMode === m;
    btn.classList.toggle('bg-[var(--primary)]', active);
    btn.classList.toggle('text-[var(--primary-foreground)]', active);
    btn.classList.toggle('text-[var(--muted-foreground)]', !active && btn.classList.contains('mode-btn'));
    btn.classList.toggle('bg-[var(--background)]', !active && btn.classList.contains('mob-mode-btn'));
  });

  const spinTxt = scene3D?.autoRotate ? tr.rotateOn : tr.rotateOff;
  const soundTxt = soundFx.enabled ? tr.soundOn : tr.soundOff;
  const langTxt = lang === 'ko' ? 'EN' : '한글';
  const themeTxt = isLight ? tr.themeDark : tr.themeLight;
  const snapTxt = `📸 ${tr.snapshot}`;

  document.getElementById('btnAutoRotate')!.textContent = spinTxt;
  document.getElementById('btnMobAutoRotate')!.textContent = `🔄 ${spinTxt}`;
  document.getElementById('btnSound')!.textContent = soundTxt;
  document.getElementById('btnMobSound')!.textContent = `🔊 ${soundTxt}`;
  document.getElementById('btnLang')!.textContent = langTxt;
  document.getElementById('btnMobileLang')!.textContent = langTxt;
  document.getElementById('btnMobLang')!.textContent = `🌐 ${lang === 'ko' ? 'English' : '한국어'}`;
  document.getElementById('btnTheme')!.textContent = themeTxt;
  document.getElementById('btnMobTheme')!.textContent = `${isLight ? '🌙' : '☀'} ${themeTxt}`;
  document.getElementById('btnSnapshot')!.textContent = snapTxt;
  document.getElementById('btnMobSnapshot')!.textContent = snapTxt;
  document.getElementById('btnClear')!.textContent = tr.clear;
  document.getElementById('btnMobileClear')!.textContent = tr.clear;
  document.getElementById('orbitHint')!.textContent = tr.orbitHint;

  document.getElementById('lblTemp')!.textContent = tr.tempLabel;
  document.getElementById('btnTempRoom')!.textContent = tr.tempRoom;
  document.getElementById('btnTempHeat')!.textContent = tr.tempHeat;
  document.getElementById('btnTempHigh')!.textContent = tr.tempHigh;
  document.getElementById('lblSpark')!.textContent = tr.sparkBtn;
  document.getElementById('lblMobileSpark')!.textContent = tr.sparkShort;

  document.getElementById('lblSettingsTitle')!.textContent = tr.settingsTitle;
  document.getElementById('lblRenderMode')!.textContent = tr.renderModeLabel;
  document.getElementById('lblAppOptions')!.textContent = tr.appOptionsLabel;
  document.getElementById('lblVersionInfo')!.textContent = tr.versionInfoLabel;
  document.getElementById('btnCloseSettings')!.textContent = tr.close;

  // Desktop & Mobile Tabs
  document.getElementById('tabBtnElements')!.textContent = tr.tabElements;
  document.getElementById('tabBtnAnalysis')!.textContent = tr.tabAnalysis;
  document.getElementById('tabBtnMissions')!.textContent = `${tr.tabMissions} ${completedMissions.size}/${MISSIONS.length}`;
  document.getElementById('tabBtnLog')!.textContent = `${tr.tabLog} ${discovered.size}`;

  document.getElementById('mobTabElements')!.textContent = tr.tabElements;
  document.getElementById('mobTabAnalysis')!.textContent = tr.tabAnalysis;
  document.getElementById('mobTabMissions')!.textContent = `${tr.tabMissions} ${completedMissions.size}/${MISSIONS.length}`;
  document.getElementById('mobTabLog')!.textContent = `${tr.tabLog} (${discovered.size})`;

  document.getElementById('lblPresetsTitle')!.textContent = tr.presetsTitle;
  document.getElementById('lblElementsTitle')!.textContent = tr.elementsTitle;
  (document.getElementById('elSearch') as HTMLInputElement).placeholder = tr.searchPlaceholder;

  document.getElementById('lblStoichTitle')!.textContent = tr.stoichTitle;
  document.getElementById('lblAnEmptyTitle')!.textContent = tr.analysisEmptyTitle;
  document.getElementById('lblAnEmptyDesc')!.textContent = tr.analysisEmptyDesc;
  document.getElementById('lblBondType')!.textContent = tr.bondType;
  document.getElementById('lblGeom')!.textContent = tr.geometry;
  document.getElementById('lblEnergyTitle')!.textContent = tr.energyDiagramTitle;
  document.getElementById('lblMechTitle')!.textContent = tr.mechanismTitle;
  document.getElementById('lblRealTitle')!.textContent = tr.realWorldTitle;
  document.getElementById('lblNextTitle')!.textContent = tr.nextStepTitle;

  document.getElementById('lblMissionProg')!.textContent = tr.missionProgress;
  document.getElementById('lblDiscProg')!.textContent = tr.discoveryProgress;
  document.getElementById('btnResetProgress')!.textContent = tr.resetProgress;

  document.getElementById('inspTitle')!.textContent = tr.inspectorTitle;
  document.getElementById('lblInspMass')!.textContent = tr.molarMass;
  document.getElementById('lblInspAngle')!.textContent = tr.bondAngle;
  document.getElementById('lblInspLen')!.textContent = tr.bondLength;
  document.getElementById('lblInspPolar')!.textContent = tr.polarity;

  const sel = document.getElementById('selIndicator') as HTMLSelectElement;
  sel.options[0].text = `${tr.indicatorLabel}: ${tr.indicatorBtb}`;
  sel.options[1].text = `${tr.indicatorLabel}: ${tr.indicatorPhen}`;
  sel.options[2].text = `${tr.indicatorLabel}: ${tr.indicatorNone}`;

  updateControlsUI();
  buildCategoryFilters();
  buildPresets();
  buildElementPalette();
  renderAnalysisPanel(activeReaction);
  renderMissions();
  renderDiscoveryLog();
  updateChamberUI();
  if (selectedMolecule) renderMoleculeInspector(selectedMolecule);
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
        : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)] hover:text-[var(--foreground)]'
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
  const filtered = ELEMENT_ORDER.filter(sym => {
    const el = ELEMENTS[sym];
    if (filterCat !== 'all' && el.cat !== filterCat) return false;
    if (!q) return true;
    return (
      el.symbol.toLowerCase().includes(q) ||
      el.ko.toLowerCase().includes(q) ||
      el.en.toLowerCase().includes(q) ||
      String(el.num) === q
    );
  });

  document.getElementById('elCountBadge')!.textContent = `${filtered.length}/${ELEMENT_ORDER.length}`;

  for (const sym of filtered) {
    const el = ELEMENTS[sym];
    const btn = document.createElement('button');
    btn.className = 'el-btn rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] p-1.5 sm:p-2 text-left flex flex-col justify-between min-h-[56px] sm:min-h-[62px]';
    btn.innerHTML = `
      <div class="flex items-center justify-between w-full">
        <span class="text-[10px] font-mono text-[var(--muted-foreground)]">${el.num}</span>
        <span class="w-2 h-2 rounded-full" style="background:${CATEGORY_COLORS[el.cat]}"></span>
      </div>
      <div class="text-base font-bold leading-tight mt-0.5">${el.symbol}</div>
      <div class="text-[11px] text-[var(--muted-foreground)] truncate">${lang === 'ko' ? el.ko : el.en}</div>
    `;
    btn.addEventListener('mouseenter', () => showElementInfo(el));
    btn.addEventListener('focus', () => showElementInfo(el));
    btn.addEventListener('click', () => {
      showElementInfo(el);
      addElement(sym);
    });
    grid.appendChild(btn);
  }
}

let currentInfoEl: ElementDef = ELEMENTS.N;

function showElementInfo(el: ElementDef): void {
  currentInfoEl = el;
  document.getElementById('elInfoTitle')!.textContent =
    lang === 'ko' ? `${el.symbol} · ${el.ko} (${el.en})` : `${el.symbol} · ${el.en} (${el.ko})`;
  document.getElementById('elInfoMeta')!.textContent = `#${el.num} · ${CATEGORY_LABELS[lang][el.cat]} · ${lang === 'ko' ? el.stateKo : el.stateEn}`;
  document.getElementById('elInfoSub')!.textContent = `Mass ${el.mass} · EN ${el.eneg ?? '—'} · ${el.config}`;
  document.getElementById('elInfoDesc')!.textContent = lang === 'ko' ? el.descKo : el.descEn;
}

function buildPresets(): void {
  const wrap = document.getElementById('presetList')!;
  wrap.innerHTML = '';
  for (const p of PRESETS) {
    const btn = document.createElement('button');
    btn.className = 'shrink-0 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-medium transition-colors active:scale-95';
    btn.textContent = lang === 'ko' ? p.labelKo : p.labelEn;
    btn.addEventListener('click', () => {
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
        setTimeout(() => addElement(sym, i > 0), i * 70);
      });
      setTimeout(() => {
        if (!activeReaction) {
          showBanner(
            lang === 'ko' ? p.labelKo : p.labelEn,
            lang === 'ko' ? p.hintKo : p.hintEn,
            `⚡ ${t().sparkShort}`,
            triggerSpark
          );
        }
      }, p.items.length * 75 + 140);
    });
    wrap.appendChild(btn);
  }
}

function addElement(symbol: string, silent = false): void {
  const mol = engine.addElement(symbol);
  if (!mol) {
    showBanner(
      lang === 'ko' ? '반응실 최대 입자 수 도달' : 'Chamber Full',
      lang === 'ko' ? '최대 28개 분자까지 배치할 수 있습니다. [비우기] 후 다시 시도하세요.' : 'Up to 28 molecule units supported. Clear the chamber to continue.'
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
  renderAnalysisPanel(null);
}

function setTemperature(val: number): void {
  engine.temp = Math.max(25, Math.min(2500, Math.round(val)));
  (document.getElementById('tempSlider') as HTMLInputElement).value = String(engine.temp);
  document.getElementById('tempReadout')!.textContent = `${engine.temp}°C`;
  updateControlsUI();
}

function updateControlsUI(): void {
  const tr = t();
  const tempLbl = engine.temp < 100 ? tr.tempRoom : engine.temp < 500 ? tr.tempHeat : engine.temp < 1200 ? tr.tempHigh : tr.tempPlasma;
  const tb = document.getElementById('tempBadge')!;
  tb.textContent = `${engine.temp}°C (${tempLbl})`;
  tb.style.color = engine.temp >= 1000 ? 'var(--error)' : engine.temp >= 400 ? 'var(--warning)' : 'var(--foreground)';

  const mobTempBtn = document.getElementById('btnMobileTempToggle')!;
  mobTempBtn.textContent = `🌡 ${engine.temp}°C`;
  mobTempBtn.style.color = engine.temp >= 1000 ? 'var(--error)' : engine.temp >= 400 ? 'var(--warning)' : 'var(--foreground)';

  const btnCat = document.getElementById('btnCatalyst')!;
  const btnMobCat = document.getElementById('btnMobileCatalyst')!;
  const catBadge = document.getElementById('catBadge')!;
  btnCat.textContent = engine.catalyst ? tr.catalystOn : tr.catalystOff;
  btnCat.classList.toggle('bg-[var(--secondary)]', engine.catalyst);
  btnMobCat.textContent = `⚗ ${tr.catalystShort}${engine.catalyst ? ' ON' : ''}`;
  btnMobCat.classList.toggle('bg-[var(--secondary)]', engine.catalyst);
  btnMobCat.classList.toggle('border-[var(--warning)]', engine.catalyst);
  catBadge.textContent = tr.catalystShort;
  catBadge.classList.toggle('hidden', !engine.catalyst);

  const btnAq = document.getElementById('btnAqueous')!;
  const btnMobAq = document.getElementById('btnMobileAqueous')!;
  const selInd = document.getElementById('selIndicator')!;
  const phBadge = document.getElementById('phBadge')!;
  btnAq.textContent = engine.aqueous ? tr.aqueousOn : tr.aqueousOff;
  btnAq.classList.toggle('bg-[var(--secondary)]', engine.aqueous);
  btnMobAq.textContent = `💧 ${tr.aqueousShort}${engine.aqueous ? ' ON' : ''}`;
  btnMobAq.classList.toggle('bg-[var(--secondary)]', engine.aqueous);
  btnMobAq.classList.toggle('border-[var(--link)]', engine.aqueous);
  selInd.classList.toggle('hidden', !engine.aqueous);
  phBadge.classList.toggle('hidden', !engine.aqueous);

  if (engine.aqueous) {
    const pH = engine.computePH();
    const stateStr = pH < 6.5 ? (lang === 'ko' ? '산성' : 'Acid') : pH > 7.5 ? (lang === 'ko' ? '염기' : 'Base') : (lang === 'ko' ? '중성' : 'Neut');
    document.getElementById('phText')!.textContent = `pH ${pH.toFixed(1)} · ${stateStr}`;
    (document.getElementById('phDot') as HTMLElement).style.background = engine.getIndicatorColorHex(pH);
  }

  if (activeReaction) {
    document.getElementById('energyDiagramWrap')!.innerHTML = renderEnergyDiagramSVG(activeReaction, engine.catalyst, lang);
  }
}

function updateChamberUI(): void {
  const chips = document.getElementById('chamberChips')!;
  const totalAtoms = engine.molecules.reduce((s, m) => s + m.atoms.length, 0);
  document.getElementById('atomCounter')!.textContent = `${t().particles} ${totalAtoms}`;

  const stoich = engine.getStoichiometrySummary(lang);
  const stoichBox = document.getElementById('stoichBox')!;
  if (stoich.length > 0) {
    stoichBox.classList.remove('hidden');
    document.getElementById('stoichChips')!.innerHTML = stoich
      .map(s => `<span class="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--card)] font-mono">${s.symbol}: ${s.count}${s.isLimiting ? ` <strong class="text-[var(--warning)]">(${lang === 'ko' ? '한계' : 'Limiting'})</strong>` : ''}</span>`)
      .join('');
  } else {
    stoichBox.classList.add('hidden');
  }

  updateControlsUI();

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
    chip.className = 'shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-mono';
    chip.innerHTML = `<span class="font-semibold">${formula}</span><span class="text-[var(--muted-foreground)]">×${count}</span><span class="text-[var(--muted-foreground)] ml-0.5">×</span>`;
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
  renderAnalysisPanel(record);
  renderMissions();
  renderDiscoveryLog();
  updateChamberUI();
  document.getElementById('tabBtnMissions')!.textContent = `${t().tabMissions} ${completedMissions.size}/${MISSIONS.length}`;
  document.getElementById('tabBtnLog')!.textContent = `${t().tabLog} ${discovered.size}`;
  document.getElementById('mobTabMissions')!.textContent = `${t().tabMissions} ${completedMissions.size}/${MISSIONS.length}`;
  document.getElementById('mobTabLog')!.textContent = `${t().tabLog} (${discovered.size})`;

  const bannerHead = newlyCompleted.length > 0
    ? `🏆 ${lang === 'ko' ? '미션 달성! ' : 'Mission Clear! '}${newlyCompleted[0]}`
    : `${isNew ? (lang === 'ko' ? '✨ 새 반응! ' : '✨ New! ') : ''}${lang === 'ko' ? record.titleKo : record.titleEn}`;

  showBanner(
    bannerHead,
    `${record.equation} · ${record.exo ? t().exo : t().endo} (${record.enthalpy})`,
    t().tabAnalysis,
    () => switchTab('analysis')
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
    showBanner(title, desc, `${hint.actionTemp}°C`, () => {
      setTemperature(hint.actionTemp!);
      runReactionEvaluation(false);
    });
  } else if (hint.actionType === 'catalyst') {
    showBanner(title, desc, t().catalystShort, () => {
      engine.catalyst = true;
      if (hint.actionTemp) setTemperature(Math.max(engine.temp, hint.actionTemp + 50));
      updateControlsUI();
      runReactionEvaluation(false);
    });
  } else if (hint.actionType === 'aqueous') {
    showBanner(title, desc, t().aqueousShort, () => {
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

function renderAnalysisPanel(rx: ReactionRecord | null): void {
  const empty = document.getElementById('analysisEmpty')!;
  const content = document.getElementById('analysisContent')!;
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

function renderMissions(): void {
  const doneCount = completedMissions.size;
  const totalXp = MISSIONS.filter(m => completedMissions.has(m.id)).reduce((s, m) => s + m.rewardXp, 0);
  const maxXp = MISSIONS.reduce((s, m) => s + m.rewardXp, 0);
  document.getElementById('missionXpReadout')!.textContent = `${doneCount}/${MISSIONS.length} · ${totalXp}/${maxXp} XP`;
  (document.getElementById('missionProgBar') as HTMLElement).style.width = `${Math.round((doneCount / MISSIONS.length) * 100)}%`;

  const list = document.getElementById('missionList')!;
  list.innerHTML = '';
  for (const m of MISSIONS) {
    const done = completedMissions.has(m.id);
    const card = document.createElement('div');
    card.className = `rounded-lg border p-2.5 text-xs space-y-1.5 ${done ? 'border-[var(--success)]/50 bg-[var(--background)]' : 'border-[var(--border)] bg-[var(--background)]'}`;
    card.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="font-semibold flex items-center gap-1.5">
          <span>${done ? '✅' : `Lv.${m.level}`}</span>
          <span>${lang === 'ko' ? m.titleKo : m.titleEn}</span>
        </div>
        <span class="shrink-0 font-mono text-[11px] ${done ? 'text-[var(--success)]' : 'text-[var(--muted-foreground)]'}">${done ? t().missionCompleted : `+${m.rewardXp} XP`}</span>
      </div>
      <p class="text-[var(--muted-foreground)] leading-relaxed">${lang === 'ko' ? m.descKo : m.descEn}</p>
      <details class="text-[11px] text-[var(--muted-foreground)]">
        <summary class="cursor-pointer font-medium text-[var(--link)]">${t().missionHint}</summary>
        <p class="mt-1 pl-2 border-l-2 border-[var(--border)]">${lang === 'ko' ? m.hintKo : m.hintEn}</p>
      </details>
    `;
    list.appendChild(card);
  }
}

function renderDiscoveryLog(): void {
  const totalKnown = REACTIONS.length + 5;
  const count = discovered.size;
  document.getElementById('discProgressText')!.textContent = `${count} / ${totalKnown}`;
  (document.getElementById('discProgressBar') as HTMLElement).style.width = `${Math.min(100, Math.round((count / totalKnown) * 100))}%`;

  const list = document.getElementById('logList')!;
  list.innerHTML = '';
  if (count === 0) {
    list.innerHTML = `<div class="text-xs text-[var(--muted-foreground)] py-6 text-center">${t().discoveryEmpty}</div>`;
    return;
  }

  for (const rx of Array.from(discovered.values()).reverse()) {
    const btn = document.createElement('button');
    btn.className = 'w-full text-left rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] p-2.5 space-y-1 transition-colors';
    btn.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-semibold truncate">${lang === 'ko' ? rx.titleKo : rx.titleEn}</span>
        <span class="text-[11px] font-mono text-[var(--muted-foreground)] shrink-0">${rx.enthalpy}</span>
      </div>
      <div class="text-xs font-mono text-[var(--muted-foreground)]">${rx.equation}</div>
    `;
    btn.addEventListener('click', () => {
      activeReaction = rx;
      renderAnalysisPanel(rx);
      switchTab('analysis');
    });
    list.appendChild(btn);
  }
}

function setSimSpeed(spd: number): void {
  scene3D.timeScale = spd;
  document.getElementById('btnMobileSpeed')!.textContent = formatSpeedLabel(spd);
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
  // Desktop & Mobile Tabs
  document.querySelectorAll<HTMLButtonElement>('.tab-btn, .mob-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (mobileExpanded3D) toggleMobileExpand3D();
      switchTab(btn.dataset.tab as typeof activeTab);
    });
  });

  // Render Modes (Desktop + Mobile Modal)
  document.querySelectorAll<HTMLButtonElement>('.mode-btn, .mob-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      scene3D.setRenderMode(btn.dataset.mode as RenderMode);
      applyLocalizedLabels();
    });
  });

  // Speed Controls
  document.querySelectorAll<HTMLButtonElement>('.spd-btn').forEach(btn => {
    btn.addEventListener('click', () => setSimSpeed(Number(btn.dataset.speed)));
  });
  document.getElementById('btnMobileSpeed')!.addEventListener('click', () => {
    const idx = SPEED_CYCLE.indexOf(scene3D.timeScale as (typeof SPEED_CYCLE)[number]);
    const next = SPEED_CYCLE[(idx + 1) % SPEED_CYCLE.length];
    setSimSpeed(next);
  });

  // Auto-rotate, Sound, Lang, Theme, Snapshot, Clear (Desktop + Mobile)
  const toggleRotate = () => {
    scene3D.setAutoRotate(!scene3D.autoRotate);
    applyLocalizedLabels();
  };
  const toggleSound = () => {
    soundFx.enabled = !soundFx.enabled;
    persist();
    applyLocalizedLabels();
  };
  const toggleLang = () => {
    lang = lang === 'ko' ? 'en' : 'ko';
    persist();
    applyLocalizedLabels();
    showElementInfo(currentInfoEl);
    const bannerVisible = !document.getElementById('chamberBanner')!.classList.contains('hidden');
    if (bannerVisible) {
      if (activeReaction) {
        showBanner(
          lang === 'ko' ? activeReaction.titleKo : activeReaction.titleEn,
          `${activeReaction.equation} · ${activeReaction.exo ? t().exo : t().endo} (${activeReaction.enthalpy})`,
          t().tabAnalysis,
          () => switchTab('analysis')
        );
      } else {
        showPendingHintIfAny();
      }
    }
  };
  const toggleTheme = () => {
    isLight = !isLight;
    document.documentElement.classList.toggle('light', isLight);
    scene3D.setTheme(isLight);
    persist();
    applyLocalizedLabels();
  };

  document.getElementById('btnAutoRotate')!.addEventListener('click', toggleRotate);
  document.getElementById('btnMobAutoRotate')!.addEventListener('click', toggleRotate);
  document.getElementById('btnSound')!.addEventListener('click', toggleSound);
  document.getElementById('btnMobSound')!.addEventListener('click', toggleSound);
  document.getElementById('btnLang')!.addEventListener('click', toggleLang);
  document.getElementById('btnMobileLang')!.addEventListener('click', toggleLang);
  document.getElementById('btnMobLang')!.addEventListener('click', toggleLang);
  document.getElementById('btnTheme')!.addEventListener('click', toggleTheme);
  document.getElementById('btnMobTheme')!.addEventListener('click', toggleTheme);
  document.getElementById('btnSnapshot')!.addEventListener('click', doSnapshot);
  document.getElementById('btnMobSnapshot')!.addEventListener('click', () => {
    setSettingsOpen(false);
    doSnapshot();
  });

  document.getElementById('btnClear')!.addEventListener('click', clearChamber);
  document.getElementById('btnMobileClear')!.addEventListener('click', clearChamber);
  document.getElementById('btnMobileExpand')!.addEventListener('click', toggleMobileExpand3D);

  // Mobile Settings Modal
  document.getElementById('btnMobileSettings')!.addEventListener('click', () => setSettingsOpen(true));
  document.getElementById('btnCloseSettings')!.addEventListener('click', () => setSettingsOpen(false));
  document.getElementById('settingsModal')!.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) setSettingsOpen(false);
  });

  // Dismissible Inspector & Banner
  document.getElementById('btnCloseInsp')!.addEventListener('click', () => {
    selectedMolecule = null;
    scene3D.selectedMolId = null;
    document.getElementById('molInspector')!.classList.add('hidden');
  });
  document.getElementById('btnCloseBanner')!.addEventListener('click', hideBanner);

  // Lab Conditions (Desktop + Mobile)
  document.getElementById('btnMobileTempToggle')!.addEventListener('click', () => {
    setMobileTempDrawer(!mobileTempDrawerOpen);
  });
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

  const toggleCatalyst = () => {
    engine.catalyst = !engine.catalyst;
    updateControlsUI();
    runReactionEvaluation(false);
  };
  const toggleAqueous = () => {
    engine.aqueous = !engine.aqueous;
    updateControlsUI();
    // On mobile, briefly show indicator selector inside drawer if aqueous turned on
    if (engine.aqueous && window.innerWidth < 1024 && !mobileTempDrawerOpen) {
      setMobileTempDrawer(true);
    }
    runReactionEvaluation(false);
  };

  document.getElementById('btnCatalyst')!.addEventListener('click', toggleCatalyst);
  document.getElementById('btnMobileCatalyst')!.addEventListener('click', toggleCatalyst);
  document.getElementById('btnAqueous')!.addEventListener('click', toggleAqueous);
  document.getElementById('btnMobileAqueous')!.addEventListener('click', toggleAqueous);

  document.getElementById('selIndicator')!.addEventListener('change', (e) => {
    engine.indicator = (e.target as HTMLSelectElement).value as IndicatorType;
    updateControlsUI();
  });

  document.getElementById('btnSpark')!.addEventListener('click', triggerSpark);
  document.getElementById('btnMobileSpark')!.addEventListener('click', triggerSpark);
  document.getElementById('btnZoomIn')!.addEventListener('click', () => scene3D.zoomStep(-2.5));
  document.getElementById('btnZoomOut')!.addEventListener('click', () => scene3D.zoomStep(2.5));
  document.getElementById('btnResetCam')!.addEventListener('click', () => scene3D.resetCamera());

  document.getElementById('elSearch')!.addEventListener('input', (e) => {
    searchQuery = (e.target as HTMLInputElement).value;
    buildElementPalette();
  });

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

  // Android hardware back button support
  try {
    CapApp.addListener('backButton', () => {
      if (settingsOpen) {
        setSettingsOpen(false);
      } else if (selectedMolecule) {
        selectedMolecule = null;
        scene3D.selectedMolId = null;
        document.getElementById('molInspector')!.classList.add('hidden');
      } else if (mobileExpanded3D) {
        toggleMobileExpand3D();
      } else if (mobileTempDrawerOpen) {
        setMobileTempDrawer(false);
      } else if (activeTab !== 'elements') {
        switchTab('elements');
      } else {
        CapApp.exitApp();
      }
    });
  } catch {
    // Desktop browser no-op
  }
}

// Boot application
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
switchTab('elements');
applyLocalizedLabels();
showElementInfo(ELEMENTS.N);

// Initial welcoming showcase: N2 + 2 O2 ready for lightning oxidation!
engine.addElement('N');
engine.addElement('O');
engine.addElement('O');
scene3D.syncMolecules();
updateChamberUI();
showBanner(
  lang === 'ko' ? '실험 준비 완료: 질소(N₂) + 산소(O₂)' : 'Ready: Nitrogen (N₂) + Oxygen (O₂)',
  lang === 'ko'
    ? '상온(25°C)에선 질소 삼중결합이 강해 공존합니다. ⚡ 방전을 눌러 2단계 연쇄 산화(NO → NO₂)를 확인해 보세요!'
    : 'N≡N triple bonds stay inert at 25°C. Tap ⚡ Spark for N₂+O₂ → 2NO → 2NO₂!',
  `⚡ ${t().sparkShort}`,
  triggerSpark
);
