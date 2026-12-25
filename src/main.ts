import './styles.css';
import { ELEMENT_ORDER, ELEMENTS } from './data/elements';
import { MISSIONS } from './data/missions';
import {
  getReplayRecipeForReaction,
  KNOWN_REACTION_TOTAL,
  MISSION_SETUP_RECIPES,
  PRESETS,
  ReplayStage
} from './data/reactions';
import { soundFx } from './engine/audio';
import { ChemistryEngine, ReactionOutcome } from './engine/chemistryEngine';
import { renderEnergyDiagramSVG } from './engine/energyDiagram';
import type { ThreeChemistryScene } from './engine/threeScene';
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
import { ComboTip, ELEMENT_COMBO_TIPS, MOLECULE_CHAIN_TIPS } from './ui/comboTips';
import { renderMoleculeInspectorCard } from './ui/inspector';
import { buildAppShellHTML } from './ui/shellTemplate';

declare const __APP_VERSION__: string;
declare const __APP_BUILD__: number;
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.4.0';
const APP_BUILD = typeof __APP_BUILD__ !== 'undefined' ? __APP_BUILD__ : 20400;

const STARTER_ELEMENTS = ['H', 'C', 'N', 'O', 'F', 'Na', 'Mg', 'S', 'Cl', 'K', 'Fe', 'Cu'];

function normalizeSubscripts(s: string): string {
  return s.replace(/[₀-₉]/g, d => String(d.charCodeAt(0) - 0x2080));
}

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
let resetArmedUntil = 0;
let resetTimer: number | null = null;
let replayRunToken = 0;

const discovered = new Map<string, ReactionRecord>(saved.discovered.map(r => [r.id, r]));
const completedMissions = new Set<string>(saved.completedMissions);

const engine = new ChemistryEngine();
let scene3D: ThreeChemistryScene | null = null;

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
  const maxXp = MISSIONS.reduce((s, m) => s + m.rewardXp, 0) + KNOWN_REACTION_TOTAL * 20;
  const ranks = t().rankTitles;
  const idx = xp >= 1200 ? 3 : xp >= 600 ? 2 : xp >= 200 ? 1 : 0;
  return { level: idx + 1, label: ranks[idx], xp, maxXp };
}

function mountShell(): void {
  if (isLight) document.documentElement.classList.add('light');
  else document.documentElement.classList.remove('light');

  const root = document.getElementById('app')!;
  root.className = 'app-shell flex flex-col overflow-hidden lg:overflow-visible';
  root.innerHTML = buildAppShellHTML(APP_VERSION, APP_BUILD);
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
  setTimeout(() => scene3D?.resize(), 220);
}

function setTempDrawer(open: boolean): void {
  tempDrawerOpen = open;
  document.getElementById('tempDrawer')!.classList.toggle('hidden', !open);
  document.getElementById('btnTempToggle')!.classList.toggle('border-[var(--primary)]', open);
  setTimeout(() => scene3D?.resize(), 60);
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

function updateResetButtonLabel(): void {
  const btn = document.getElementById('btnResetProgress');
  if (!btn) return;
  const armed = Date.now() < resetArmedUntil;
  btn.textContent = armed ? t().resetConfirm : t().resetProgress;
  btn.classList.toggle('text-[var(--error)]', armed);
  btn.classList.toggle('font-bold', armed);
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
    const active = !!scene3D && scene3D.renderMode === m;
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
  updateResetButtonLabel();

  document.getElementById('inspTitle')!.textContent = tr.inspectorTitle;
  document.getElementById('lblInspMass')!.textContent = tr.molarMass;
  document.getElementById('lblInspAngle')!.textContent = tr.bondAngle;
  document.getElementById('lblInspLen')!.textContent = tr.bondLength;
  document.getElementById('lblInspPolar')!.textContent = tr.polarity;
  document.getElementById('lblInspVsepr')!.textContent = tr.vseprLabel;
  document.getElementById('lblInspCharges')!.textContent = tr.partialChargesLabel;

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
    btn.setAttribute('aria-label', `${el.en} (${el.symbol})`);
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

function executeComboTip(tip: ComboTip): void {
  if (tip.needAqueous && !engine.aqueous) engine.aqueous = true;
  if (tip.needCatalyst && !engine.catalyst) engine.catalyst = true;
  if (tip.minTemp && engine.temp < tip.minTemp) setTemperature(tip.minTemp);
  updateControlsUI();

  if (tip.addEl) {
    const qty = Math.max(1, tip.count ?? 1);
    for (let i = 0; i < qty; i++) {
      addElement(tip.addEl, i > 0, i < qty - 1);
    }
    if (tip.autoSpark) {
      setTimeout(() => triggerSpark(), 140);
    }
  } else if (tip.autoSpark) {
    triggerSpark();
  } else {
    runReactionEvaluation(false);
  }
}

function renderComboHints(): void {
  const box = document.getElementById('comboHintBox')!;
  const pills = document.getElementById('comboHintPills')!;
  const rawCounts = engine.getRawElementCounts();
  const rawKeys = Object.keys(rawCounts);

  let title = '';
  let tips: ComboTip[] | undefined;

  if (rawKeys.length === 1) {
    const el = rawKeys[0];
    tips = ELEMENT_COMBO_TIPS[el];
    if (tips && tips.length > 0) {
      title = lang === 'ko'
        ? `${ELEMENTS[el].ko}(${el})와 어울리는 ${t().comboHintPrefix}`
        : `${t().comboHintPrefix} with ${ELEMENTS[el].en} (${el})`;
    }
  } else if (rawKeys.length === 0 && engine.molecules.length > 0) {
    const molCounts = engine.getMoleculeFormulaCounts();
    for (const key of Object.keys(molCounts)) {
      const normalized = normalizeSubscripts(key);
      if (MOLECULE_CHAIN_TIPS[normalized]) {
        tips = MOLECULE_CHAIN_TIPS[normalized];
        title = `${t().chainHintPrefix}: ${key}`;
        break;
      }
    }
  }

  if (!tips || tips.length === 0) {
    box.classList.add('hidden');
    return;
  }

  document.getElementById('comboHintTitle')!.textContent = title;
  pills.innerHTML = '';

  for (const tip of tips) {
    const btn = document.createElement('button');
    btn.className = 'px-2.5 py-1 rounded-full bg-[var(--card)] border border-[var(--primary)]/40 hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] text-xs font-semibold transition-colors active:scale-95';
    btn.textContent = lang === 'ko' ? tip.labelKo : tip.labelEn;
    btn.addEventListener('click', () => executeComboTip(tip));
    pills.appendChild(btn);
  }
  box.classList.remove('hidden');
}

function launchPreset(p: (typeof PRESETS)[number], autoSpark = false): void {
  replayRunToken++;
  clearChamber();
  setTemperature(p.temp);
  engine.catalyst = p.catalyst;
  engine.aqueous = !!p.aqueous;
  if (p.indicator) {
    engine.indicator = p.indicator;
    (document.getElementById('selIndicator') as HTMLSelectElement).value = p.indicator;
  }
  updateControlsUI();

  // Batch add elements without intermediate reaction evaluation so stoichiometry completes cleanly
  p.items.forEach((sym, i) => {
    const isLast = i === p.items.length - 1;
    addElement(sym, i > 0, !isLast);
  });

  if (autoSpark && !activeReaction) {
    setTimeout(() => triggerSpark(), 160);
  } else if (!activeReaction) {
    showBanner(
      lang === 'ko' ? p.labelKo : p.labelEn,
      lang === 'ko' ? p.hintKo : p.hintEn,
      `⚡ ${t().sparkShort}`,
      triggerSpark
    );
  }
}

function runReplayStages(stages: ReplayStage[]): void {
  clearChamber();
  const token = ++replayRunToken;
  switchTab('mix');

  let delayMs = 0;
  stages.forEach((st) => {
    setTimeout(() => {
      if (token !== replayRunToken) return;
      if (st.temp !== undefined) setTemperature(st.temp);
      if (st.catalyst !== undefined) engine.catalyst = st.catalyst;
      if (st.aqueous !== undefined) engine.aqueous = st.aqueous;
      if (st.indicator !== undefined) {
        engine.indicator = st.indicator;
        (document.getElementById('selIndicator') as HTMLSelectElement).value = st.indicator;
      }
      updateControlsUI();

      if (st.items.length > 0) {
        st.items.forEach((sym, idx) => {
          addElement(sym, idx > 0, idx < st.items.length - 1);
        });
      } else {
        runReactionEvaluation(false);
      }

      if (st.spark) {
        setTimeout(() => {
          if (token !== replayRunToken) return;
          triggerSpark();
        }, 180);
      }
    }, delayMs);
    delayMs += st.spark ? 2350 : 1200;
  });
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

function addElement(symbol: string, silent = false, deferEval = false): void {
  const mol = engine.addElement(symbol);
  if (!mol) {
    showBanner(
      lang === 'ko' ? '반응실이 가득 찼어요' : 'Chamber Full',
      lang === 'ko' ? '🗑 비우기를 누르고 새 조합을 시작해 보세요!' : 'Tap 🗑 Clear to start a fresh combination!'
    );
    return;
  }
  if (!silent) soundFx.play('drop');
  scene3D?.spawnBurst(mol.x, mol.y, mol.z, 6, 'flame', ELEMENTS[symbol].color, '#ffffff', 0.45);
  scene3D?.syncMolecules();
  updateChamberUI();
  if (!deferEval) {
    runReactionEvaluation(false);
  }
}

function clearChamber(): void {
  replayRunToken++;
  engine.reset();
  activeReaction = null;
  selectedMolecule = null;
  document.getElementById('molInspector')!.classList.add('hidden');
  if (scene3D) {
    scene3D.selectedMolId = null;
    scene3D.syncMolecules();
  }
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

function renderStoichStrip(): void {
  const strip = document.getElementById('stoichStrip')!;
  const items = engine.getStoichiometrySummary(lang);
  if (items.length < 2) {
    strip.classList.add('hidden');
    strip.innerHTML = '';
    return;
  }

  const hasLimiting = items.some(it => it.isLimiting);
  const tr = t();
  strip.innerHTML = items.map(it => {
    const tag = !hasLimiting
      ? `<span class="text-[var(--success)]">${tr.stoichBalanced}</span>`
      : it.isLimiting
        ? `<span class="text-[var(--warning)] font-bold">${tr.limitingLabel}</span>`
        : `<span class="text-[var(--muted-foreground)]">${tr.excessLabel}</span>`;
    return `<span class="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--background)] inline-flex items-center gap-1"><strong>${it.symbol}</strong><span>${it.count}</span>·${tag}</span>`;
  }).join('');
  strip.classList.remove('hidden');
}

function updateChamberUI(): void {
  const chips = document.getElementById('chamberChips')!;
  document.getElementById('discoveryPill')!.textContent = `✨ ${t().discoveredCount} ${discovered.size}`;
  updateControlsUI();
  renderComboHints();
  renderStoichStrip();

  if (engine.molecules.length === 0) {
    chips.innerHTML = `<span class="text-[var(--muted-foreground)] whitespace-nowrap">${t().emptyChamber}</span>`;
    return;
  }

  const grouped = new Map<string, { count: number; rawEl: string | null; sample: MoleculeInstance }>();
  for (const m of engine.molecules) {
    const existing = grouped.get(m.formula);
    if (existing) {
      existing.count++;
      existing.sample = m;
    } else {
      grouped.set(m.formula, { count: 1, rawEl: m.isRawElement ? m.rawEl : null, sample: m });
    }
  }

  chips.innerHTML = '';
  for (const [formula, info] of grouped.entries()) {
    const seg = document.createElement('div');
    seg.className = 'shrink-0 inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--background)] text-xs font-mono overflow-hidden';

    const btnMinus = document.createElement('button');
    btnMinus.className = 'px-1.5 py-0.5 hover:bg-[var(--secondary)] text-[var(--muted-foreground)] hover:text-[var(--error)] font-bold leading-none';
    btnMinus.textContent = '−';
    btnMinus.setAttribute('aria-label', `Remove one ${formula}`);
    btnMinus.addEventListener('click', () => {
      engine.removeOneFormula(formula);
      scene3D?.syncMolecules();
      updateChamberUI();
      showPendingHintIfAny();
    });

    const btnLabel = document.createElement('button');
    btnLabel.className = 'px-1.5 py-0.5 hover:bg-[var(--secondary)] inline-flex items-center gap-1';
    btnLabel.innerHTML = `<span class="font-bold">${formula}</span><span class="text-[var(--muted-foreground)]">×${info.count}</span>`;
    btnLabel.setAttribute('aria-label', `Inspect ${formula}`);
    btnLabel.addEventListener('click', () => {
      if (scene3D) scene3D.selectedMolId = info.sample.id;
      renderMoleculeInspector(info.sample);
    });

    seg.appendChild(btnMinus);
    seg.appendChild(btnLabel);

    if (info.rawEl) {
      const btnPlus = document.createElement('button');
      btnPlus.className = 'px-1.5 py-0.5 hover:bg-[var(--secondary)] text-[var(--primary)] font-bold leading-none';
      btnPlus.textContent = '+';
      btnPlus.setAttribute('aria-label', `Add one ${info.rawEl}`);
      btnPlus.addEventListener('click', () => {
        addElement(info.rawEl!);
      });
      seg.appendChild(btnPlus);
    }

    chips.appendChild(seg);
  }
}

function handleReactionOutcome(outcome: ReactionOutcome): void {
  const { record, vfx } = outcome;
  activeReaction = record;
  engine.cascadeCooldownUntil = performance.now() + 1850;

  scene3D?.triggerReactionOutcomeVFX(outcome);
  scene3D?.syncMolecules();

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
  scene3D?.triggerSparkVisual();
  const reacted = runReactionEvaluation(true);
  if (reacted) {
    setTimeout(() => runReactionEvaluation(false), 1950);
  }
}

function renderMoleculeInspector(mol: MoleculeInstance): void {
  selectedMolecule = mol;
  renderMoleculeInspectorCard(mol, lang);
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
  const totalKnown = Math.max(KNOWN_REACTION_TOTAL, discovered.size);
  document.getElementById('rankLabel')!.textContent = `Lv.${rank.level} ${rank.label}`;
  document.getElementById('rankStats')!.textContent = `${t().tabQuests}: ${completedMissions.size}/${MISSIONS.length} · ${t().discoveredCount}: ${discovered.size}/${totalKnown}`;
  document.getElementById('rankXpBadge')!.textContent = `${rank.xp} XP`;
  (document.getElementById('rankProgBar') as HTMLElement).style.width = `${Math.min(100, Math.round((rank.xp / rank.maxXp) * 100))}%`;

  const mList = document.getElementById('missionList')!;
  mList.innerHTML = '';
  for (const m of MISSIONS) {
    const done = completedMissions.has(m.id);
    const setupRecipe = MISSION_SETUP_RECIPES[m.id];
    const card = document.createElement('div');
    card.className = `rounded-xl border p-2.5 text-xs space-y-1.5 ${done ? 'border-[var(--success)]/50 bg-[var(--background)]/70' : 'border-[var(--border)] bg-[var(--background)]'}`;
    card.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="font-semibold flex items-center gap-1.5">
          <span>${done ? '✅' : '🎯'}</span>
          <span>${lang === 'ko' ? m.titleKo : m.titleEn}</span>
        </div>
        <span class="shrink-0 font-mono text-[11px] ${done ? 'text-[var(--success)] font-bold' : 'text-[var(--muted-foreground)]'}">${done ? t().missionCompleted : `+${m.rewardXp} XP`}</span>
      </div>
      <p class="text-[var(--muted-foreground)] leading-relaxed">${lang === 'ko' ? m.descKo : m.descEn}</p>
      <div class="flex items-start justify-between gap-2">
        <details class="text-[11px] text-[var(--muted-foreground)] flex-1 min-w-0">
          <summary class="cursor-pointer font-semibold text-[var(--link)]">${t().missionHint}</summary>
          <p class="mt-1 pl-2 border-l-2 border-[var(--border)]">${lang === 'ko' ? m.hintKo : m.hintEn}</p>
        </details>
        ${setupRecipe ? `<button class="btn-quest-setup shrink-0 px-2.5 py-1 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] text-[11px] font-semibold transition-colors active:scale-95">${t().loadQuestSetup}</button>` : ''}
      </div>
    `;
    const setupBtn = card.querySelector<HTMLButtonElement>('.btn-quest-setup');
    if (setupBtn && setupRecipe) {
      setupBtn.addEventListener('click', () => {
        runReplayStages([setupRecipe]);
      });
    }
    mList.appendChild(card);
  }

  const lList = document.getElementById('logList')!;
  lList.innerHTML = '';
  if (discovered.size === 0) {
    lList.innerHTML = `<div class="text-xs text-[var(--muted-foreground)] py-4 text-center">${t().discoveryEmpty}</div>`;
    return;
  }
  for (const rx of Array.from(discovered.values()).reverse()) {
    const replayStages = getReplayRecipeForReaction(rx.id);
    const card = document.createElement('div');
    card.className = 'w-full rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)]/60 p-2.5 space-y-1.5 transition-colors';
    card.innerHTML = `
      <div class="flex items-center justify-between gap-2 cursor-pointer codex-open-story">
        <div class="min-w-0">
          <div class="text-xs font-semibold truncate">${lang === 'ko' ? rx.titleKo : rx.titleEn}</div>
          <div class="text-xs font-mono text-[var(--muted-foreground)] truncate">${rx.equation}</div>
        </div>
        <span class="text-[11px] font-mono text-[var(--muted-foreground)] shrink-0">${rx.enthalpy}</span>
      </div>
      ${replayStages ? `<div class="flex justify-end"><button class="btn-codex-replay px-2.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] text-[11px] font-semibold transition-colors active:scale-95">${t().replayIn3D}</button></div>` : ''}
    `;
    card.querySelector('.codex-open-story')?.addEventListener('click', () => {
      activeReaction = rx;
      renderStoryPanel(rx);
      switchTab('story');
    });
    const replayBtn = card.querySelector<HTMLButtonElement>('.btn-codex-replay');
    if (replayBtn && replayStages) {
      replayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        runReplayStages(replayStages);
      });
    }
    lList.appendChild(card);
  }
}

function setSimSpeed(spd: number): void {
  if (scene3D) scene3D.timeScale = spd;
  document.querySelectorAll<HTMLButtonElement>('.spd-btn').forEach(b => {
    const on = Number(b.dataset.speed) === spd;
    b.classList.toggle('bg-[var(--primary)]', on);
    b.classList.toggle('text-[var(--primary-foreground)]', on);
  });
}

function doSnapshot(): void {
  if (!scene3D) return;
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
      scene3D?.setRenderMode(btn.dataset.mode as RenderMode);
      applyLocalizedLabels();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.spd-btn').forEach(btn => {
    btn.addEventListener('click', () => setSimSpeed(Number(btn.dataset.speed)));
  });

  document.getElementById('btnSurprise')!.addEventListener('click', () => {
    let idx = Math.floor(Math.random() * PRESETS.length);
    if (idx === lastSurpriseIdx) idx = (idx + 1) % PRESETS.length;
    lastSurpriseIdx = idx;
    launchPreset(PRESETS[idx], true);
  });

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

  document.getElementById('btnSettings')!.addEventListener('click', () => setSettingsOpen(true));
  document.getElementById('btnCloseSettings')!.addEventListener('click', () => setSettingsOpen(false));
  document.getElementById('settingsModal')!.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) setSettingsOpen(false);
  });

  document.getElementById('btnAutoRotate')!.addEventListener('click', () => {
    if (scene3D) scene3D.setAutoRotate(!scene3D.autoRotate);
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
    scene3D?.setTheme(isLight);
    persist();
    applyLocalizedLabels();
  });
  document.getElementById('btnSnapshot')!.addEventListener('click', () => {
    setSettingsOpen(false);
    doSnapshot();
  });

  document.getElementById('btnToggleAllEl')!.addEventListener('click', () => {
    showAllElements = !showAllElements;
    document.getElementById('allElTools')!.classList.toggle('hidden', !showAllElements);
    applyLocalizedLabels();
  });

  document.getElementById('elSearch')!.addEventListener('input', (e) => {
    searchQuery = (e.target as HTMLInputElement).value;
    buildElementPalette();
  });

  document.getElementById('btnElectronFlow')!.addEventListener('click', () => {
    if (scene3D) scene3D.setElectronFlow(!scene3D.showElectronFlow);
    applyLocalizedLabels();
  });
  document.getElementById('btnReplayElectrons')!.addEventListener('click', () => {
    scene3D?.replayElectronAnimation();
    soundFx.play('crystal');
  });
  document.getElementById('btnResetCam')!.addEventListener('click', () => scene3D?.resetCamera());
  document.getElementById('btnMobileExpand')!.addEventListener('click', toggleMobileExpand3D);
  document.getElementById('btnCloseInsp')!.addEventListener('click', () => {
    selectedMolecule = null;
    if (scene3D) scene3D.selectedMolId = null;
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

  // Two-tap reset confirmation (3.5s window)
  document.getElementById('btnResetProgress')!.addEventListener('click', () => {
    const now = Date.now();
    if (now < resetArmedUntil) {
      resetArmedUntil = 0;
      if (resetTimer !== null) {
        window.clearTimeout(resetTimer);
        resetTimer = null;
      }
      discovered.clear();
      completedMissions.clear();
      clearSavedLabState();
      applyLocalizedLabels();
    } else {
      resetArmedUntil = now + 3500;
      updateResetButtonLabel();
      if (resetTimer !== null) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        resetArmedUntil = 0;
        resetTimer = null;
        updateResetButtonLabel();
      }, 3550);
    }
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

async function boot(): Promise<void> {
  mountShell();
  bindEvents();
  switchTab('mix');
  applyLocalizedLabels();

  // Welcoming live showcase: N2 + O2 waiting for a 1-tap ⚡ Spark!
  engine.addElement('N');
  engine.addElement('O');
  engine.addElement('O');
  updateChamberUI();
  showBanner(
    lang === 'ko' ? '⚡ 번개를 날려볼까요? (질소 + 산소)' : '⚡ Ready to Spark? (Nitrogen + Oxygen)',
    lang === 'ko'
      ? '공기 속 질소와 산소에 ⚡ 방전을 가해 2단계 연쇄 산화(NO → NO₂)를 일으켜 보세요!'
      : 'Hit ⚡ Spark to snap N≡N triple bonds and watch N₂ + O₂ cascade into NO₂!',
    `⚡ ${t().sparkShort}`,
    triggerSpark
  );

  // Dynamically load Three.js WebGL scene chunk for faster initial shell render
  const { ThreeChemistryScene } = await import('./engine/threeScene');
  scene3D = new ThreeChemistryScene(document.getElementById('canvasWrap')!, engine);
  scene3D.setTheme(isLight);
  scene3D.onSelectMolecule = (mol) => {
    if (mol) renderMoleculeInspector(mol);
    else document.getElementById('molInspector')!.classList.add('hidden');
  };
  scene3D.onPeriodicReactionCheck = () => {
    runReactionEvaluation(false);
  };
  scene3D.syncMolecules();
  applyLocalizedLabels();
}

void boot();
