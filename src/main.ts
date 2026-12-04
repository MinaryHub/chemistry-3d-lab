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

const saved = loadLabState();
let lang: Lang = saved.lang;
let isLight = saved.isLight;
soundFx.enabled = saved.soundEnabled;

let activeTab: 'elements' | 'analysis' | 'missions' | 'log' = 'elements';
let filterCat: ElementCategory | 'all' = 'all';
let searchQuery = '';
let selectedMolecule: MoleculeInstance | null = null;
let activeReaction: ReactionRecord | null = null;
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

declare const __APP_VERSION__: string;
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.0.1';

function mountShell(): void {
  if (isLight) document.documentElement.classList.add('light');
  else document.documentElement.classList.remove('light');

  const root = document.getElementById('app')!;
  root.innerHTML = `
    <header class="border-b border-[var(--border)] bg-[var(--card)] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-8 h-8 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">3D</div>
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h1 id="hdrTitle" class="text-sm sm:text-base font-semibold leading-tight truncate"></h1>
            <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[10px] font-mono text-[var(--muted-foreground)] shrink-0">v${APP_VERSION}</span>
          </div>
          <p id="hdrSub" class="text-xs text-[var(--muted-foreground)] hidden sm:block truncate"></p>
        </div>
      </div>

      <div class="flex items-center gap-1.5 flex-wrap">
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
    </header>

    <main class="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3 min-h-0 max-w-[1680px] w-full mx-auto">
      <!-- Left/Center 3D Reaction Chamber -->
      <section class="lg:col-span-8 flex flex-col bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden min-h-[480px] lg:min-h-[660px]">
        <!-- Composition Bar -->
        <div class="px-3 py-2 border-b border-[var(--border)] flex items-center justify-between gap-2 text-xs min-h-[40px]">
          <div id="chamberChips" class="flex items-center gap-1.5 flex-wrap min-w-0"></div>
          <span id="atomCounter" class="text-[var(--muted-foreground)] font-mono tabular-nums shrink-0"></span>
        </div>

        <!-- Three.js WebGL Viewport -->
        <div id="canvasWrap" class="relative flex-1 min-h-[340px] lg:min-h-[470px] overflow-hidden studio-backdrop">
          <!-- Top-left telemetry badges -->
          <div class="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5 text-xs z-10">
            <div id="tempBadge" class="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-mono tabular-nums font-medium"></div>
            <div id="catBadge" class="hidden px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-medium text-[var(--warning)]"></div>
            <div id="phBadge" class="hidden px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-mono tabular-nums font-semibold flex items-center gap-1.5">
              <span id="phDot" class="w-2.5 h-2.5 rounded-full"></span>
              <span id="phText">pH 7.0</span>
            </div>
          </div>

          <!-- Top-right Camera & Speed Controls -->
          <div class="absolute top-3 right-3 flex items-center gap-1 z-10 flex-wrap justify-end">
            <div class="inline-flex rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur p-0.5 text-[11px] font-mono">
              <button data-speed="0" class="spd-btn px-1.5 py-0.5 rounded">⏸</button>
              <button data-speed="0.25" class="spd-btn px-1.5 py-0.5 rounded">0.25x</button>
              <button data-speed="1" class="spd-btn px-1.5 py-0.5 rounded bg-[var(--primary)] text-[var(--primary-foreground)]">1x</button>
              <button data-speed="2" class="spd-btn px-1.5 py-0.5 rounded">2x</button>
            </div>
            <button id="btnZoomIn" class="w-7 h-7 rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs font-bold hover:bg-[var(--secondary)]">+</button>
            <button id="btnZoomOut" class="w-7 h-7 rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs font-bold hover:bg-[var(--secondary)]">−</button>
            <button id="btnResetCam" class="px-2 h-7 rounded-lg border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs hover:bg-[var(--secondary)]">↺</button>
          </div>

          <!-- Floating 3D Molecule Click Inspector -->
          <div id="molInspector" class="hidden absolute top-14 right-3 w-64 rounded-xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur p-3 shadow-lg text-xs z-20 animate-pop space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div id="inspTitle" class="text-[11px] text-[var(--muted-foreground)]"></div>
                <div id="inspFormula" class="text-base font-bold font-mono"></div>
                <div id="inspName" class="text-xs text-[var(--muted-foreground)]"></div>
              </div>
              <button id="btnCloseInsp" class="px-1.5 py-0.5 rounded hover:bg-[var(--secondary)] text-[var(--muted-foreground)]">✕</button>
            </div>
            <div class="grid grid-cols-2 gap-1.5 pt-1 border-t border-[var(--border)]">
              <div class="rounded bg-[var(--background)] p-1.5">
                <div id="lblInspMass" class="text-[10px] text-[var(--muted-foreground)]"></div>
                <div id="inspMass" class="font-mono font-semibold"></div>
              </div>
              <div class="rounded bg-[var(--background)] p-1.5">
                <div id="lblInspAngle" class="text-[10px] text-[var(--muted-foreground)]"></div>
                <div id="inspAngle" class="font-mono font-semibold"></div>
              </div>
              <div class="rounded bg-[var(--background)] p-1.5">
                <div id="lblInspLen" class="text-[10px] text-[var(--muted-foreground)]"></div>
                <div id="inspLen" class="font-mono font-semibold"></div>
              </div>
              <div class="rounded bg-[var(--background)] p-1.5">
                <div id="lblInspPolar" class="text-[10px] text-[var(--muted-foreground)]"></div>
                <div id="inspPolar" class="font-semibold"></div>
              </div>
            </div>
          </div>

          <!-- Actionable Bottom Banner -->
          <div id="chamberBanner" class="hidden absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-lg rounded-xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur px-3.5 py-2.5 shadow-sm z-20 animate-pop">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <div id="bannerTitle" class="text-xs font-semibold"></div>
                <div id="bannerDesc" class="text-xs text-[var(--muted-foreground)] mt-0.5 leading-relaxed"></div>
              </div>
              <button id="bannerAction" class="hidden shrink-0 px-2.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-medium hover:opacity-90"></button>
            </div>
          </div>

          <div id="orbitHint" class="pointer-events-none absolute bottom-2.5 right-3 hidden sm:block text-[11px] text-[var(--muted-foreground)] opacity-75 z-10"></div>
        </div>

        <!-- Lab Condition Controls -->
        <div class="border-t border-[var(--border)] bg-[var(--card)] px-3.5 py-3 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <!-- Temperature Slider -->
            <div class="flex-1 min-w-[210px] space-y-1">
              <div class="flex items-center justify-between text-xs">
                <label id="lblTemp" for="tempSlider" class="font-medium"></label>
                <div class="flex items-center gap-1.5">
                  <button data-temp="25" id="btnTempRoom" class="temp-preset px-1.5 py-0.5 rounded border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"></button>
                  <button data-temp="600" id="btnTempHeat" class="temp-preset px-1.5 py-0.5 rounded border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"></button>
                  <button data-temp="1800" id="btnTempHigh" class="temp-preset px-1.5 py-0.5 rounded border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--secondary)]"></button>
                  <span id="tempReadout" class="font-mono tabular-nums font-semibold w-14 text-right">25°C</span>
                </div>
              </div>
              <input id="tempSlider" type="range" min="25" max="2500" step="25" value="25" class="w-full h-1.5 rounded-lg cursor-pointer" />
            </div>

            <!-- Action Controls -->
            <div class="flex items-center gap-1.5 flex-wrap">
              <button id="btnAqueous" class="px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:bg-[var(--secondary)]"></button>
              <select id="selIndicator" class="hidden px-2 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--foreground)]">
                <option value="btb">BTB</option>
                <option value="phenolphthalein">Phenolphthalein</option>
                <option value="none">None</option>
              </select>
              <button id="btnCatalyst" class="px-2.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-medium hover:bg-[var(--secondary)]"></button>
              <button id="btnSpark" class="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 shadow-sm">
                <span>⚡</span>
                <span id="lblSpark"></span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Right Panel: 4 Commercial Tabs -->
      <aside class="lg:col-span-4 flex flex-col bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden min-h-[460px] lg:max-h-[760px]">
        <div class="grid grid-cols-4 border-b border-[var(--border)] text-xs font-medium">
          <button data-tab="elements" id="tabBtnElements" class="tab-btn py-2.5 px-1 border-b-2"></button>
          <button data-tab="analysis" id="tabBtnAnalysis" class="tab-btn py-2.5 px-1 border-b-2"></button>
          <button data-tab="missions" id="tabBtnMissions" class="tab-btn py-2.5 px-1 border-b-2"></button>
          <button data-tab="log" id="tabBtnLog" class="tab-btn py-2.5 px-1 border-b-2"></button>
        </div>

        <!-- Tab 1: Elements & Presets -->
        <div id="tab-elements" class="tab-panel flex-1 overflow-y-auto thin-scroll p-3 space-y-3">
          <div>
            <h2 id="lblPresetsTitle" class="text-xs font-semibold text-[var(--muted-foreground)] mb-1.5"></h2>
            <div id="presetList" class="flex flex-wrap gap-1.5"></div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <h2 id="lblElementsTitle" class="text-xs font-semibold text-[var(--muted-foreground)]"></h2>
              <span id="elCountBadge" class="text-[11px] font-mono text-[var(--muted-foreground)]">36</span>
            </div>
            <input id="elSearch" type="search" class="w-full px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:border-[var(--primary)]" />
            <div id="catFilterBar" class="flex gap-1 overflow-x-auto thin-scroll pb-1"></div>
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
        <div id="tab-analysis" class="tab-panel hidden flex-1 overflow-y-auto thin-scroll p-3.5 space-y-3">
          <div id="stoichBox" class="hidden rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5 text-xs space-y-1.5">
            <div id="lblStoichTitle" class="font-semibold text-[var(--muted-foreground)]"></div>
            <div id="stoichChips" class="flex flex-wrap gap-1.5"></div>
          </div>

          <div id="analysisEmpty" class="py-8 text-center space-y-2">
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

            <!-- Live Reaction Coordinate Energy Diagram -->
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
          <div class="pt-2 border-t border-[var(--border)] flex justify-end">
            <button id="btnResetProgress" class="px-2.5 py-1 rounded border border-[var(--border)] text-xs text-[var(--muted-foreground)] hover:text-[var(--error)] hover:bg-[var(--secondary)]"></button>
          </div>
        </div>
      </aside>
    </main>
  `;
}

function applyLocalizedLabels(): void {
  const tr = t();
  document.getElementById('hdrTitle')!.textContent = tr.appTitle;
  document.getElementById('hdrSub')!.textContent = tr.appSubtitle;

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
    btn.classList.toggle('text-[var(--muted-foreground)]', !active);
  });

  document.getElementById('btnAutoRotate')!.textContent = scene3D?.autoRotate ? tr.rotateOn : tr.rotateOff;
  document.getElementById('btnSound')!.textContent = soundFx.enabled ? tr.soundOn : tr.soundOff;
  document.getElementById('btnLang')!.textContent = lang === 'ko' ? 'EN' : '한글';
  document.getElementById('btnTheme')!.textContent = isLight ? tr.themeDark : tr.themeLight;
  document.getElementById('btnSnapshot')!.textContent = `📸 ${tr.snapshot}`;
  document.getElementById('btnClear')!.textContent = tr.clear;
  document.getElementById('orbitHint')!.textContent = tr.orbitHint;

  document.getElementById('lblTemp')!.textContent = tr.tempLabel;
  document.getElementById('btnTempRoom')!.textContent = tr.tempRoom;
  document.getElementById('btnTempHeat')!.textContent = tr.tempHeat;
  document.getElementById('btnTempHigh')!.textContent = tr.tempHigh;
  document.getElementById('lblSpark')!.textContent = tr.sparkBtn;

  document.getElementById('tabBtnElements')!.textContent = tr.tabElements;
  document.getElementById('tabBtnAnalysis')!.textContent = tr.tabAnalysis;
  document.getElementById('tabBtnMissions')!.textContent = `${tr.tabMissions} ${completedMissions.size}/${MISSIONS.length}`;
  document.getElementById('tabBtnLog')!.textContent = `${tr.tabLog} ${discovered.size}`;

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
    btn.className = `shrink-0 px-2 py-1 rounded-full text-[11px] font-medium border transition-colors ${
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
    btn.className = 'el-btn rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] p-2 text-left flex flex-col justify-between min-h-[62px]';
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

function showElementInfo(el: ElementDef): void {
  document.getElementById('elInfoTitle')!.textContent = `${el.symbol} · ${el.ko} (${el.en})`;
  document.getElementById('elInfoMeta')!.textContent = `#${el.num} · ${CATEGORY_LABELS[lang][el.cat]} · ${lang === 'ko' ? el.stateKo : el.stateEn}`;
  document.getElementById('elInfoSub')!.textContent = `Mass ${el.mass} · EN ${el.eneg ?? '—'} · ${el.config}`;
  document.getElementById('elInfoDesc')!.textContent = lang === 'ko' ? el.descKo : el.descEn;
}

function buildPresets(): void {
  const wrap = document.getElementById('presetList')!;
  wrap.innerHTML = '';
  for (const p of PRESETS) {
    const btn = document.createElement('button');
    btn.className = 'px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-medium transition-colors';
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
            `⚡ ${t().sparkBtn}`,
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

  const btnCat = document.getElementById('btnCatalyst')!;
  const catBadge = document.getElementById('catBadge')!;
  btnCat.textContent = engine.catalyst ? tr.catalystOn : tr.catalystOff;
  btnCat.classList.toggle('bg-[var(--secondary)]', engine.catalyst);
  catBadge.textContent = tr.catalystOn;
  catBadge.classList.toggle('hidden', !engine.catalyst);

  const btnAq = document.getElementById('btnAqueous')!;
  const selInd = document.getElementById('selIndicator')!;
  const phBadge = document.getElementById('phBadge')!;
  btnAq.textContent = engine.aqueous ? tr.aqueousOn : tr.aqueousOff;
  btnAq.classList.toggle('bg-[var(--secondary)]', engine.aqueous);
  selInd.classList.toggle('hidden', !engine.aqueous);
  phBadge.classList.toggle('hidden', !engine.aqueous);

  if (engine.aqueous) {
    const pH = engine.computePH();
    const stateStr = pH < 6.5 ? (lang === 'ko' ? '산성' : 'Acidic') : pH > 7.5 ? (lang === 'ko' ? '염기성' : 'Basic') : (lang === 'ko' ? '중성' : 'Neutral');
    document.getElementById('phText')!.textContent = `pH ${pH.toFixed(1)} · ${stateStr}`;
    (document.getElementById('phDot') as HTMLElement).style.background = engine.getIndicatorColorHex(pH);
  }

  // Re-render energy diagram live if catalyst changed!
  if (activeReaction) {
    document.getElementById('energyDiagramWrap')!.innerHTML = renderEnergyDiagramSVG(activeReaction, engine.catalyst, lang);
  }
}

function updateChamberUI(): void {
  const chips = document.getElementById('chamberChips')!;
  const totalAtoms = engine.molecules.reduce((s, m) => s + m.atoms.length, 0);
  document.getElementById('atomCounter')!.textContent = `${t().particles} ${totalAtoms}`;

  // Update stoichiometry strip in Analysis tab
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
    chips.innerHTML = `<span class="text-[var(--muted-foreground)]">${t().emptyChamber}</span>`;
    return;
  }

  const grouped = new Map<string, number>();
  for (const m of engine.molecules) {
    grouped.set(m.formula, (grouped.get(m.formula) ?? 0) + 1);
  }
  chips.innerHTML = '';
  for (const [formula, count] of grouped.entries()) {
    const chip = document.createElement('button');
    chip.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs font-mono';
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

  // VFX + Sound + Haptics
  scene3D.triggerReactionVFX(vfx, center);
  scene3D.syncMolecules();

  if (vfx.type === 'explosion') soundFx.play('explosion');
  else if (vfx.type === 'lightning' || vfx.type === 'neon') soundFx.play('spark');
  else if (vfx.type === 'crystal' || vfx.type === 'precipitate') soundFx.play('crystal');
  else if (vfx.type === 'bubbles') soundFx.play('bubbles');
  else soundFx.play('flame');

  const isNew = !discovered.has(record.id);
  if (isNew) {
    discovered.set(record.id, record);
  }

  // Evaluate mission completions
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
  if (newlyCompleted.length > 0) {
    soundFx.play('mission');
  }

  persist();
  renderAnalysisPanel(record);
  renderMissions();
  renderDiscoveryLog();
  updateChamberUI();
  document.getElementById('tabBtnMissions')!.textContent = `${t().tabMissions} ${completedMissions.size}/${MISSIONS.length}`;
  document.getElementById('tabBtnLog')!.textContent = `${t().tabLog} ${discovered.size}`;

  const bannerHead = newlyCompleted.length > 0
    ? `🏆 ${lang === 'ko' ? '미션 달성! ' : 'Mission Clear! '}${newlyCompleted[0]}`
    : `${isNew ? (lang === 'ko' ? '✨ 새 반응 발견! ' : '✨ Discovered! ') : ''}${lang === 'ko' ? record.titleKo : record.titleEn}`;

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
    showBanner(title, desc, `⚡ ${t().sparkBtn}`, triggerSpark);
  } else if (hint.actionType === 'heat' && hint.actionTemp) {
    showBanner(title, desc, `${hint.actionTemp}°C`, () => {
      setTemperature(hint.actionTemp!);
      runReactionEvaluation(false);
    });
  } else if (hint.actionType === 'catalyst') {
    showBanner(title, desc, t().catalystOn, () => {
      engine.catalyst = true;
      if (hint.actionTemp) setTemperature(Math.max(engine.temp, hint.actionTemp + 50));
      updateControlsUI();
      runReactionEvaluation(false);
    });
  } else if (hint.actionType === 'aqueous') {
    showBanner(title, desc, t().aqueousOn, () => {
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
  document.getElementById('inspMass')!.textContent = `${mol.mass.toFixed(2)} g/mol`;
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

function bindEvents(): void {
  document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab as typeof activeTab));
  });

  document.querySelectorAll<HTMLButtonElement>('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      scene3D.setRenderMode(btn.dataset.mode as RenderMode);
      applyLocalizedLabels();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.spd-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      scene3D.timeScale = Number(btn.dataset.speed);
      document.querySelectorAll<HTMLButtonElement>('.spd-btn').forEach(b => {
        const on = Number(b.dataset.speed) === scene3D.timeScale;
        b.classList.toggle('bg-[var(--primary)]', on);
        b.classList.toggle('text-[var(--primary-foreground)]', on);
      });
    });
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

  document.getElementById('btnLang')!.addEventListener('click', () => {
    lang = lang === 'ko' ? 'en' : 'ko';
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
    const title = activeReaction ? (lang === 'ko' ? activeReaction.titleKo : activeReaction.titleEn) : t().appTitle;
    const eq = activeReaction ? activeReaction.equation : '3D Molecular Lab Snapshot';
    const dataUrl = scene3D.captureSnapshot(title, eq);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `chemistry-3d-${Date.now()}.png`;
    a.click();
  });

  document.getElementById('btnClear')!.addEventListener('click', clearChamber);
  document.getElementById('btnCloseInsp')!.addEventListener('click', () => {
    selectedMolecule = null;
    scene3D.selectedMolId = null;
    document.getElementById('molInspector')!.classList.add('hidden');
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

  document.getElementById('btnCatalyst')!.addEventListener('click', () => {
    engine.catalyst = !engine.catalyst;
    updateControlsUI();
    runReactionEvaluation(false);
  });

  document.getElementById('btnAqueous')!.addEventListener('click', () => {
    engine.aqueous = !engine.aqueous;
    updateControlsUI();
    runReactionEvaluation(false);
  });

  document.getElementById('selIndicator')!.addEventListener('change', (e) => {
    engine.indicator = (e.target as HTMLSelectElement).value as IndicatorType;
    updateControlsUI();
  });

  document.getElementById('btnSpark')!.addEventListener('click', triggerSpark);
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

  // Desktop keyboard shortcuts (Space = Spark, Ctrl/Cmd+K = Clear)
  window.addEventListener('keydown', (e) => {
    if (document.activeElement?.tagName === 'INPUT') return;
    if (e.code === 'Space') {
      e.preventDefault();
      triggerSpark();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      clearChamber();
    }
  });

  // Android hardware back button support
  try {
    CapApp.addListener('backButton', () => {
      if (selectedMolecule) {
        selectedMolecule = null;
        scene3D.selectedMolId = null;
        document.getElementById('molInspector')!.classList.add('hidden');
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
    ? '상온(25°C)에선 질소 삼중결합이 강해 공존합니다. [⚡ 전기 방전]을 눌러 2단계 연쇄 산화(NO → NO₂)를 보거나, 오른쪽 [미션 도전]을 시작해 보세요!'
    : 'N≡N triple bonds stay inert at 25°C. Press ⚡ Spark to trigger N₂+O₂ → 2NO → 2NO₂, or try the Missions tab!',
  `⚡ ${t().sparkBtn}`,
  triggerSpark
);
