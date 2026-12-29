import './styles.css';
import {
  getDailyPuzzle,
  getTodayDateKey,
  PuzzleEvalContext,
  RUSH_TARGETS,
  RushTarget,
  SYNTHESIS_PUZZLES,
  SynthesisPuzzle
} from './data/challenges';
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
import {
  ACHIEVEMENTS,
  buildCodexCatalog,
  computeComboBonusXp,
  computeRankInfo,
  getReactionRarity,
  RARITY_META,
  scorePuzzleAttempt
} from './engine/gameSystem';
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
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.5.0';
const APP_BUILD = typeof __APP_BUILD__ !== 'undefined' ? __APP_BUILD__ : 20500;

const STARTER_ELEMENTS = ['H', 'C', 'N', 'O', 'F', 'Na', 'Mg', 'S', 'Cl', 'K', 'Fe', 'Cu'];
const COMBO_WINDOW_MS = 14000;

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
let codexFilter: 'all' | 'unlocked' | 'locked' | 'rare' = 'all';
let searchQuery = '';
let selectedMolecule: MoleculeInstance | null = null;
let activeReaction: ReactionRecord | null = null;
let currentInfoEl: ElementDef | null = null;
let mobileExpanded3D = false;
let tempDrawerOpen = false;
let settingsOpen = false;
let challengeModalOpen = false;
let lastSurpriseIdx = -1;
let resetArmedUntil = 0;
let resetTimer: number | null = null;
let replayRunToken = 0;

// Gamification & Progression State
const discovered = new Map<string, ReactionRecord>(saved.discovered.map(r => [r.id, r]));
const completedMissions = new Set<string>(saved.completedMissions);
const unlockedBadges = new Set<string>(saved.unlockedBadges);
let puzzleStars: Record<string, number> = { ...saved.puzzleStars };
let bonusXp = saved.bonusXp;
let bestRushScore = saved.bestRushScore;
let dailyCompletedDate = saved.dailyCompletedDate;
let dailyStreak = saved.dailyStreak;
let maxCombo = saved.maxCombo;
let experiencedAcid = saved.experiencedAcid;
let experiencedBase = saved.experiencedBase;
let hasCubicCrystal = saved.hasCubicCrystal;

// Live Combo State
let comboCount = 0;
let lastReactionAt = 0;
let comboDecayTimer: number | null = null;

// Active Challenge Mode State
type ChallengeMode = 'sandbox' | 'puzzle' | 'daily' | 'rush';
let challengeMode: ChallengeMode = 'sandbox';
let activePuzzle: SynthesisPuzzle | null = null;
let activeRushTarget: RushTarget | null = null;
let challengeDrops = 0;
let challengeHintUsed = false;
let challengeSolvedLock = false;
let rushTimeLeft = 60;
let rushScore = 0;
let rushClears = 0;
let rushDeck: RushTarget[] = [];
let rushTimerId: number | null = null;

const engine = new ChemistryEngine();
let scene3D: ThreeChemistryScene | null = null;

function persist(): void {
  saveLabState({
    discovered: Array.from(discovered.values()),
    completedMissions: Array.from(completedMissions),
    lang,
    isLight,
    soundEnabled: soundFx.enabled,
    bonusXp,
    unlockedBadges: Array.from(unlockedBadges),
    puzzleStars,
    bestRushScore,
    dailyCompletedDate,
    dailyStreak,
    maxCombo,
    experiencedAcid,
    experiencedBase,
    hasCubicCrystal
  });
}

function t() {
  return UI_TEXT[lang];
}

function computeTotalXp(): number {
  let rxXp = 0;
  for (const id of discovered.keys()) {
    rxXp += RARITY_META[getReactionRarity(id)].xp;
  }
  const missionXp = MISSIONS.filter(m => completedMissions.has(m.id)).reduce((s, m) => s + m.rewardXp, 0);
  const badgeXp = ACHIEVEMENTS.filter(a => unlockedBadges.has(a.id)).reduce((s, a) => s + a.xpReward, 0);
  return rxXp + missionXp + badgeXp + bonusXp;
}

function getTotalPuzzleStars(): number {
  return Object.values(puzzleStars).reduce((a, b) => a + b, 0);
}

function spawnFloatingCallout(text: string, colorClass = 'border-sky-400/50 bg-slate-900/90 text-sky-300'): void {
  const layer = document.getElementById('xpFloatLayer');
  if (!layer) return;
  const pill = document.createElement('div');
  pill.className = `animate-float-xp px-3 py-1 rounded-full border backdrop-blur text-xs font-mono font-extrabold shadow-lg whitespace-nowrap ${colorClass}`;
  pill.textContent = text;
  layer.appendChild(pill);
  window.setTimeout(() => {
    pill.remove();
  }, 1600);
}

function evaluateAndUnlockAchievements(): string[] {
  const newlyUnlocked: string[] = [];
  const discoveredIds = new Set(discovered.keys());
  const ctx = {
    discoveredIds,
    maxCombo,
    puzzleStars,
    bestRushScore,
    dailyStreak,
    hasCubicCrystal,
    experiencedAcid,
    experiencedBase,
    hasChainReaction: false
  };
  for (const ach of ACHIEVEMENTS) {
    if (unlockedBadges.has(ach.id)) continue;
    if (ach.check(ctx)) {
      unlockedBadges.add(ach.id);
      const title = lang === 'ko' ? ach.titleKo : ach.titleEn;
      newlyUnlocked.push(`${ach.icon} ${title}`);
      spawnFloatingCallout(
        `🏅 ${t().badgeUnlockedPrefix} ${title} (+${ach.xpReward} XP)`,
        'border-amber-400/60 bg-amber-950/90 text-amber-300'
      );
    }
  }
  return newlyUnlocked;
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

function setChallengeModalOpen(open: boolean): void {
  challengeModalOpen = open;
  if (open) renderChallengeModal();
  document.getElementById('challengeModal')!.classList.toggle('hidden', !open);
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

// ---- Challenge Mode Controllers ----

function stopRushTimer(): void {
  if (rushTimerId !== null) {
    window.clearInterval(rushTimerId);
    rushTimerId = null;
  }
}

function ensureAllElementsVisibleForChallenge(): void {
  if (!showAllElements) {
    showAllElements = true;
    document.getElementById('allElTools')!.classList.remove('hidden');
  }
}

function resetChamberForChallengeStage(): void {
  engine.reset();
  engine.aqueous = false;
  engine.catalyst = false;
  setTemperature(25);
  activeReaction = null;
  selectedMolecule = null;
  document.getElementById('molInspector')!.classList.add('hidden');
  if (scene3D) {
    scene3D.selectedMolId = null;
    scene3D.syncMolecules();
  }
  hideBanner();
}

function startPuzzleChallenge(puzzle: SynthesisPuzzle, isDaily = false): void {
  stopRushTimer();
  setChallengeModalOpen(false);
  challengeMode = isDaily ? 'daily' : 'puzzle';
  activePuzzle = puzzle;
  activeRushTarget = null;
  challengeDrops = 0;
  challengeHintUsed = false;
  challengeSolvedLock = false;
  ensureAllElementsVisibleForChallenge();
  resetChamberForChallengeStage();
  switchTab('mix');
  applyLocalizedLabels();
  setTimeout(() => scene3D?.resize(), 60);
}

function pickNextRushTarget(): RushTarget {
  if (rushDeck.length === 0) {
    rushDeck = [...RUSH_TARGETS].sort(() => Math.random() - 0.5);
  }
  return rushDeck.pop()!;
}

function finishRushChallenge(): void {
  stopRushTimer();
  const prevRank = computeRankInfo(computeTotalXp(), lang).level;
  const finalScore = rushScore;
  const isNewBest = finalScore > bestRushScore;
  if (isNewBest) bestRushScore = finalScore;
  const earnedXp = Math.max(25, Math.round(finalScore * 0.35));
  bonusXp += earnedXp;
  evaluateAndUnlockAchievements();
  const newRank = computeRankInfo(computeTotalXp(), lang);
  if (newRank.level > prevRank) {
    soundFx.play('levelup');
    spawnFloatingCallout(`🎉 ${t().levelUpPrefix} Lv.${newRank.level} ${newRank.label}`, 'border-emerald-400/70 bg-emerald-950/90 text-emerald-300');
  } else {
    soundFx.play('puzzleClear');
  }
  persist();

  challengeMode = 'sandbox';
  activeRushTarget = null;
  applyLocalizedLabels();

  const summary = lang === 'ko'
    ? `${rushClears}개 합성 성공 · 점수 ${finalScore}점${isNewBest ? ' (신기록!)' : ''} · +${earnedXp} XP`
    : `${rushClears} synthesized · Score ${finalScore}${isNewBest ? ' (NEW BEST!)' : ''} · +${earnedXp} XP`;
  showBanner(
    t().rushFinishTitle,
    summary,
    t().playAgainBtn,
    () => startRushChallenge()
  );
}

function startRushChallenge(): void {
  stopRushTimer();
  setChallengeModalOpen(false);
  challengeMode = 'rush';
  activePuzzle = null;
  rushScore = 0;
  rushClears = 0;
  rushTimeLeft = 60;
  rushDeck = [];
  challengeHintUsed = false;
  challengeSolvedLock = false;
  activeRushTarget = pickNextRushTarget();
  ensureAllElementsVisibleForChallenge();
  resetChamberForChallengeStage();
  switchTab('mix');
  applyLocalizedLabels();
  setTimeout(() => scene3D?.resize(), 60);

  rushTimerId = window.setInterval(() => {
    rushTimeLeft = Math.max(0, rushTimeLeft - 1);
    updateChallengeHudUI();
    if (rushTimeLeft <= 0) {
      finishRushChallenge();
    }
  }, 1000);
}

function exitChallengeMode(clearAfter = false): void {
  stopRushTimer();
  if (challengeMode === 'sandbox') return;
  challengeMode = 'sandbox';
  activePuzzle = null;
  activeRushTarget = null;
  challengeSolvedLock = false;
  if (clearAfter) clearChamber();
  applyLocalizedLabels();
  setTimeout(() => scene3D?.resize(), 60);
}

function updateChallengeHudUI(): void {
  const hud = document.getElementById('challengeHud')!;
  const presetsBlock = document.getElementById('presetsBlock')!;
  const note = document.getElementById('activeChallengeNote')!;
  const tr = t();

  if (challengeMode === 'sandbox') {
    hud.classList.add('hidden');
    presetsBlock.classList.remove('hidden');
    note.classList.add('hidden');
    return;
  }

  hud.classList.remove('hidden');
  presetsBlock.classList.add('hidden');
  note.classList.remove('hidden');
  note.textContent = tr.challengeActiveNote;

  const badgeEl = document.getElementById('chalModeBadge')!;
  const formulaEl = document.getElementById('chalTargetFormula')!;
  const statEl = document.getElementById('chalStatPill')!;
  const clueEl = document.getElementById('chalClueText')!;
  const hintBtn = document.getElementById('btnChalHint')!;
  const skipBtn = document.getElementById('btnChalSkip')!;
  const exitBtn = document.getElementById('btnChalExit')!;
  exitBtn.title = tr.exitChallenge;

  if (challengeMode === 'rush' && activeRushTarget) {
    badgeEl.textContent = `⏱ ${rushTimeLeft}s`;
    badgeEl.className = `px-2 py-0.5 rounded-full font-mono text-[11px] font-extrabold shrink-0 ${
      rushTimeLeft <= 10 ? 'bg-red-500 text-white' : 'bg-purple-500 text-white'
    }`;
    formulaEl.textContent = `🎯 ${activeRushTarget.targetFormula}`;
    statEl.textContent = `${rushScore} pts`;
    const baseClue = lang === 'ko' ? activeRushTarget.clueKo : activeRushTarget.clueEn;
    const spHint = lang === 'ko' ? activeRushTarget.hintKo : activeRushTarget.hintEn;
    clueEl.textContent = challengeHintUsed ? `${baseClue} · 💡 [${spHint}]` : baseClue;
    hintBtn.textContent = '💡';
    hintBtn.classList.toggle('opacity-50', challengeHintUsed);
    skipBtn.textContent = tr.skipRushBtn;
    skipBtn.classList.remove('hidden');
  } else if (activePuzzle) {
    const idx = SYNTHESIS_PUZZLES.findIndex(p => p.id === activePuzzle!.id) + 1;
    badgeEl.textContent = challengeMode === 'daily'
      ? `📅 ${tr.dailyShort}`
      : `🎯 #${idx}/${SYNTHESIS_PUZZLES.length}`;
    badgeEl.className = challengeMode === 'daily'
      ? 'px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-mono text-[10px] font-extrabold shrink-0'
      : 'px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-mono text-[10px] font-extrabold shrink-0';
    formulaEl.textContent = activePuzzle.targetFormula;
    statEl.textContent = `${tr.dropsLabel} ${challengeDrops}/${activePuzzle.parDrops} ${tr.parLabel}`;
    const baseClue = lang === 'ko' ? activePuzzle.clueKo : activePuzzle.clueEn;
    const spHint = lang === 'ko' ? activePuzzle.spoilerHintKo : activePuzzle.spoilerHintEn;
    clueEl.textContent = challengeHintUsed ? `${baseClue} · 💡 ${spHint}` : baseClue;
    hintBtn.textContent = tr.hintPenaltyBtn;
    hintBtn.classList.toggle('opacity-50', challengeHintUsed);
    skipBtn.classList.add('hidden');
  }
}

function checkChallengeCompletion(lastReactionId: string): boolean {
  if (challengeMode === 'sandbox' || challengeSolvedLock) return false;

  const evalCtx: PuzzleEvalContext = {
    lastReactionId,
    molecules: engine.molecules,
    aqueous: engine.aqueous,
    temp: engine.temp,
    catalyst: engine.catalyst,
    pH: engine.computePH()
  };

  if (challengeMode === 'rush' && activeRushTarget) {
    if (!activeRushTarget.isSolved(evalCtx)) return false;
    challengeSolvedLock = true;
    const pts = challengeHintUsed ? Math.round(activeRushTarget.points * 0.7) : activeRushTarget.points;
    rushScore += pts;
    rushClears++;
    rushTimeLeft = Math.min(99, rushTimeLeft + activeRushTarget.bonusSec);
    soundFx.play('puzzleClear');
    spawnFloatingCallout(
      `✓ ${activeRushTarget.targetFormula} +${pts} pts (+${activeRushTarget.bonusSec}s!)`,
      'border-purple-400/70 bg-purple-950/90 text-purple-200'
    );
    updateChallengeHudUI();

    window.setTimeout(() => {
      if (challengeMode !== 'rush') return;
      challengeHintUsed = false;
      challengeSolvedLock = false;
      activeRushTarget = pickNextRushTarget();
      resetChamberForChallengeStage();
      updateChamberUI();
      updateChallengeHudUI();
    }, 680);
    return true;
  }

  if ((challengeMode === 'puzzle' || challengeMode === 'daily') && activePuzzle) {
    if (!activePuzzle.isSolved(evalCtx)) return false;
    challengeSolvedLock = true;

    const allowedRaw = new Set(activePuzzle.allowedRawByproducts ?? []);
    const unreactedRawCount = engine.molecules.filter(
      m => m.isRawElement && (!m.rawEl || !allowedRaw.has(m.rawEl))
    ).length;

    const prevTotalXp = computeTotalXp();
    const prevRank = computeRankInfo(prevTotalXp, lang).level;

    const { stars, xpReward } = scorePuzzleAttempt({
      drops: challengeDrops,
      parDrops: activePuzzle.parDrops,
      unreactedRawCount,
      hintUsed: challengeHintUsed
    });

    const prevStars = puzzleStars[activePuzzle.id] ?? 0;
    if (stars > prevStars) {
      puzzleStars[activePuzzle.id] = stars;
    }

    let awardedXp = xpReward;
    if (challengeMode === 'daily') {
      const today = getTodayDateKey();
      if (dailyCompletedDate !== today) {
        const yesterday = getTodayDateKey(new Date(Date.now() - 86400000));
        dailyStreak = dailyCompletedDate === yesterday ? dailyStreak + 1 : 1;
        dailyCompletedDate = today;
        awardedXp = xpReward * 2;
      } else {
        awardedXp = Math.round(xpReward * 0.5);
      }
    } else if (prevStars >= stars) {
      // Replay diminishing return so XP can still grow modestly without infinite farming
      awardedXp = Math.round(xpReward * 0.3);
    }

    bonusXp += awardedXp;
    evaluateAndUnlockAchievements();

    const newRank = computeRankInfo(computeTotalXp(), lang);
    if (newRank.level > prevRank) {
      soundFx.play('levelup');
      spawnFloatingCallout(
        `🎉 ${t().levelUpPrefix} Lv.${newRank.level} ${newRank.label}`,
        'border-emerald-400/70 bg-emerald-950/90 text-emerald-300'
      );
    } else {
      soundFx.play('puzzleClear');
    }

    const yieldTitle = stars === 3 ? t().perfectYield : stars === 2 ? t().cleanYield : t().basicYield;
    spawnFloatingCallout(
      `${yieldTitle} +${awardedXp} XP`,
      stars === 3
        ? 'border-amber-400/75 bg-amber-950/95 text-amber-300'
        : 'border-sky-400/60 bg-slate-900/95 text-sky-300'
    );

    persist();
    renderQuestsAndCodex();
    updateArcadeStripLabels();

    const curIdx = SYNTHESIS_PUZZLES.findIndex(p => p.id === activePuzzle!.id);
    const nextPz = SYNTHESIS_PUZZLES[(curIdx + 1) % SYNTHESIS_PUZZLES.length];
    const starIcons = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const desc = lang === 'ko'
      ? `${activePuzzle.targetFormula} 완성 (${starIcons}) · 투입 ${challengeDrops}회 · +${awardedXp} XP`
      : `${activePuzzle.targetFormula} Synthesized (${starIcons}) · ${challengeDrops} drops · +${awardedXp} XP`;

    showBanner(
      `🏆 ${yieldTitle}`,
      desc,
      t().nextPuzzleBtn,
      () => startPuzzleChallenge(nextPz, false)
    );
    return true;
  }

  return false;
}

function renderChallengeModal(): void {
  const tr = t();
  document.getElementById('lblArcadeTitle')!.textContent = tr.arcadeTitle;
  document.getElementById('btnCloseChallengeModal')!.textContent = tr.close;

  // Daily Card
  const today = getTodayDateKey();
  const dailyPz = getDailyPuzzle(today);
  const dailyDone = dailyCompletedDate === today;
  document.getElementById('lblDailyTitle')!.textContent = tr.dailyTitle;
  document.getElementById('dailyStreakBadge')!.textContent = `🔥 ${dailyStreak}d`;
  document.getElementById('dailyTargetPreview')!.textContent = `🎯 ${dailyPz.targetFormula} — ${lang === 'ko' ? dailyPz.titleKo : dailyPz.titleEn}`;
  document.getElementById('dailyCluePreview')!.textContent = lang === 'ko' ? dailyPz.clueKo : dailyPz.clueEn;
  const btnDaily = document.getElementById('btnStartDaily')!;
  btnDaily.textContent = dailyDone ? `✓ ${tr.dailyCleared}` : tr.playDaily;
  btnDaily.onclick = () => startPuzzleChallenge(dailyPz, true);

  // 60s Rush Card
  document.getElementById('lblRushTitle')!.textContent = tr.rushTitle;
  document.getElementById('rushBestBadge')!.textContent = `${tr.bestScore}: ${bestRushScore}`;
  document.getElementById('lblRushDesc')!.textContent = tr.rushDesc;
  document.getElementById('btnStartRush')!.textContent = tr.playRush;
  document.getElementById('btnStartRush')!.onclick = () => startRushChallenge();

  // Synthesis Puzzles List
  document.getElementById('lblPuzzleSection')!.textContent = tr.puzzleSectionTitle;
  const maxStars = SYNTHESIS_PUZZLES.length * 3;
  document.getElementById('puzzleTotalStars')!.textContent = `★ ${getTotalPuzzleStars()}/${maxStars}`;

  const list = document.getElementById('puzzleList')!;
  list.innerHTML = '';
  const diffMeta = {
    easy: { label: tr.diffEasy, cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
    pro: { label: tr.diffPro, cls: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
    master: { label: tr.diffMaster, cls: 'bg-purple-500/15 text-purple-400 border-purple-500/35' }
  };

  SYNTHESIS_PUZZLES.forEach((pz, idx) => {
    const earned = puzzleStars[pz.id] ?? 0;
    const starStr = '★'.repeat(earned) + '☆'.repeat(3 - earned);
    const dm = diffMeta[pz.difficulty];
    const row = document.createElement('div');
    row.className = 'rounded-xl border border-[var(--border)] bg-[var(--background)] p-2.5 flex items-center justify-between gap-2';
    row.innerHTML = `
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${dm.cls}">${dm.label}</span>
          <span class="font-mono font-extrabold text-amber-400">${pz.targetFormula}</span>
          <span class="font-semibold truncate">${idx + 1}. ${lang === 'ko' ? pz.titleKo : pz.titleEn}</span>
        </div>
        <p class="text-[11px] text-[var(--muted-foreground)] mt-0.5 line-clamp-1">${lang === 'ko' ? pz.clueKo : pz.clueEn}</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="font-mono text-xs ${earned === 3 ? 'text-amber-400' : earned > 0 ? 'text-sky-400' : 'text-[var(--muted-foreground)]'}">${starStr}</span>
        <button class="btn-solve-pz px-2.5 py-1 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[11px] font-bold hover:opacity-95 active:scale-95">${tr.solveBtn}</button>
      </div>
    `;
    row.querySelector<HTMLButtonElement>('.btn-solve-pz')!.addEventListener('click', () => {
      startPuzzleChallenge(pz, false);
    });
    list.appendChild(row);
  });
}

function updateArcadeStripLabels(): void {
  const tr = t();
  const stars = getTotalPuzzleStars();
  const maxStars = SYNTHESIS_PUZZLES.length * 3;
  document.getElementById('lblQuickPuzzles')!.textContent = stars > 0 ? `${tr.puzzlesShort} ★${stars}` : `${tr.puzzlesShort} (${SYNTHESIS_PUZZLES.length})`;
  void maxStars;
  document.getElementById('lblQuickRush')!.textContent = bestRushScore > 0 ? `${tr.rushShort} · ${bestRushScore}` : tr.rushShort;
  const dailyDone = dailyCompletedDate === getTodayDateKey();
  document.getElementById('lblQuickDaily')!.textContent = dailyDone ? `✓ ${tr.dailyShort}` : tr.dailyShort;
}

function applyLocalizedLabels(): void {
  const tr = t();
  document.documentElement.lang = lang;
  document.title = `${tr.appTitle} — v${APP_VERSION}`;
  document.getElementById('hdrTitle')!.textContent = tr.appTitle;
  document.getElementById('hdrSub')!.textContent = tr.appSubtitle;
  document.getElementById('lblChallenge')!.textContent = tr.challengeBtn;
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

  document.getElementById('lblBadgesTitle')!.textContent = tr.badgesSectionTitle;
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

  updateArcadeStripLabels();
  updateChallengeHudUI();
  updateControlsUI();
  buildCategoryFilters();
  buildPresets();
  buildElementPalette();
  renderStoryPanel(activeReaction);
  renderQuestsAndCodex();
  updateChamberUI();
  if (challengeModalOpen) renderChallengeModal();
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
  if (challengeMode !== 'sandbox') {
    box.classList.add('hidden');
    return;
  }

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
  if (challengeMode !== 'sandbox') exitChallengeMode(false);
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
  if (challengeMode !== 'sandbox') exitChallengeMode(false);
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
  if (challengeMode === 'puzzle' || challengeMode === 'daily') {
    challengeDrops++;
    updateChallengeHudUI();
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
  if (challengeMode === 'puzzle' || challengeMode === 'daily') {
    challengeDrops = 0;
    challengeSolvedLock = false;
    updateChallengeHudUI();
  }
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
    if (pH <= 5.2) experiencedAcid = true;
    if (pH >= 8.8) experiencedBase = true;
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

function updateComboPillUI(): void {
  const pill = document.getElementById('comboPill');
  if (!pill) return;
  if (comboCount >= 2 && Date.now() - lastReactionAt < COMBO_WINDOW_MS) {
    pill.textContent = `🔥 ${comboCount}×`;
    pill.classList.remove('hidden');
  } else {
    pill.classList.add('hidden');
  }
}

function updateChamberUI(): void {
  const chips = document.getElementById('chamberChips')!;
  const rank = computeRankInfo(computeTotalXp(), lang);
  document.getElementById('discoveryPill')!.textContent = `${rank.icon} Lv.${rank.level} · ✨ ${discovered.size}`;
  updateComboPillUI();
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
      if ((challengeMode === 'puzzle' || challengeMode === 'daily') && info.rawEl) {
        challengeDrops = Math.max(0, challengeDrops - 1);
        updateChallengeHudUI();
      }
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

  // Track cubic crystals & pH spectrum milestones
  if (engine.molecules.some(m => m.isCrystal && m.crystalPairs >= 4)) {
    hasCubicCrystal = true;
  }
  if (engine.aqueous) {
    const pH = engine.computePH();
    if (pH <= 5.2) experiencedAcid = true;
    if (pH >= 8.8) experiencedBase = true;
  }

  const prevRank = computeRankInfo(computeTotalXp(), lang).level;

  // Update Chain-Reaction & Discovery Combo
  const now = Date.now();
  if (now - lastReactionAt <= COMBO_WINDOW_MS) {
    comboCount = Math.min(5, comboCount + 1);
  } else {
    comboCount = 1;
  }
  lastReactionAt = now;
  if (comboCount > maxCombo) maxCombo = comboCount;
  if (comboDecayTimer !== null) window.clearTimeout(comboDecayTimer);
  comboDecayTimer = window.setTimeout(() => {
    comboCount = 0;
    updateComboPillUI();
  }, COMBO_WINDOW_MS + 100);

  const rarity = getReactionRarity(record.id);
  const rMeta = RARITY_META[rarity];
  const isNew = !discovered.has(record.id);
  if (isNew) {
    discovered.set(record.id, record);
    const rarityLabel = lang === 'ko' ? rMeta.labelKo : rMeta.labelEn;
    const floatCls = rarity === 'legendary'
      ? 'border-amber-400/80 bg-amber-950/95 text-amber-300'
      : rarity === 'epic'
        ? 'border-purple-400/75 bg-purple-950/95 text-purple-200'
        : rarity === 'rare'
          ? 'border-emerald-400/70 bg-emerald-950/95 text-emerald-300'
          : 'border-sky-400/50 bg-slate-900/90 text-sky-300';
    spawnFloatingCallout(`✨ +${rMeta.xp} XP · ${rarityLabel}!`, floatCls);
  }

  if (comboCount >= 2) {
    const cBonus = computeComboBonusXp(comboCount, isNew ? rMeta.xp : 20);
    bonusXp += cBonus;
    soundFx.playCombo(comboCount);
    spawnFloatingCallout(
      `🔥 ${comboCount}× ${t().comboSuffix} (+${cBonus} XP)`,
      'border-orange-400/75 bg-orange-950/95 text-orange-300'
    );
  }

  // Check 12 Guided Quests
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

  // Check 12 Achievement Badges
  evaluateAndUnlockAchievements();

  // Check Level Up
  const newRank = computeRankInfo(computeTotalXp(), lang);
  if (newRank.level > prevRank) {
    soundFx.play('levelup');
    scene3D?.spawnBurst(outcome.center.x, outcome.center.y + 1.0, outcome.center.z, 34, 'spark', '#facc15', '#38bdf8', 1.25);
    spawnFloatingCallout(
      `🎉 ${t().levelUpPrefix} Lv.${newRank.level} ${newRank.label}`,
      'border-emerald-400/80 bg-emerald-950/95 text-emerald-300'
    );
  }

  persist();
  renderStoryPanel(record);
  renderQuestsAndCodex();
  updateChamberUI();
  document.getElementById('tabBtnQuests')!.textContent = `🏆 ${t().tabQuests} (${completedMissions.size}/${MISSIONS.length})`;
  document.getElementById('mobTabQuests')!.textContent = `${t().tabQuests} (${completedMissions.size}/${MISSIONS.length})`;

  // Evaluate Active Challenge completion (if solved, challenge banner takes priority)
  const challengeHandled = checkChallengeCompletion(record.id);
  if (challengeHandled) return;

  const rarityTag = `[${lang === 'ko' ? rMeta.labelKo : rMeta.labelEn}] `;
  const bannerHead = newlyCompleted.length > 0
    ? `🏆 ${lang === 'ko' ? '미션 달성! ' : 'Quest Clear! '}${newlyCompleted[0]}`
    : `${isNew ? (lang === 'ko' ? '✨ 새 발견! ' : '✨ New! ') : ''}${rarityTag}${lang === 'ko' ? record.titleKo : record.titleEn}`;

  showBanner(
    bannerHead,
    `${record.equation} · ${record.exo ? t().exo : t().endo}`,
    t().whyBtn,
    () => switchTab('story')
  );
}

function showPendingHintIfAny(): void {
  if (challengeMode !== 'sandbox') return;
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

  const rMeta = RARITY_META[getReactionRarity(rx.id)];
  const rBadge = document.getElementById('rxRarityBadge')!;
  rBadge.textContent = lang === 'ko' ? rMeta.labelKo : rMeta.labelEn;
  rBadge.className = `px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold ${rMeta.badgeClass}`;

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
  const tr = t();
  const totalXp = computeTotalXp();
  const rank = computeRankInfo(totalXp, lang);
  const catalog = buildCodexCatalog(discovered);
  const totalKnown = Math.max(KNOWN_REACTION_TOTAL, catalog.length, discovered.size);

  document.getElementById('rankLabel')!.textContent = `${rank.icon} Lv.${rank.level} ${rank.label}`;
  document.getElementById('rankStats')!.textContent = `${tr.tabQuests}: ${completedMissions.size}/${MISSIONS.length} · ${tr.discoveredCount}: ${discovered.size}/${totalKnown}`;
  document.getElementById('rankXpBadge')!.textContent = `${rank.xp} / ${rank.nextLevelXp} XP`;
  (document.getElementById('rankProgBar') as HTMLElement).style.width = `${rank.progressPct}%`;

  const maxStars = SYNTHESIS_PUZZLES.length * 3;
  document.getElementById('gameStatsRow')!.innerHTML = `
    <div class="rounded-lg bg-[var(--card)] border border-[var(--border)] py-1 px-1.5">
      <div class="text-amber-400 font-bold">★ ${getTotalPuzzleStars()}/${maxStars}</div>
      <div class="text-[var(--muted-foreground)] truncate">${tr.puzzlesShort}</div>
    </div>
    <div class="rounded-lg bg-[var(--card)] border border-[var(--border)] py-1 px-1.5">
      <div class="text-purple-400 font-bold">⏱ ${bestRushScore}</div>
      <div class="text-[var(--muted-foreground)] truncate">${tr.rushShort}</div>
    </div>
    <div class="rounded-lg bg-[var(--card)] border border-[var(--border)] py-1 px-1.5">
      <div class="text-emerald-400 font-bold">📅 ${dailyStreak}d</div>
      <div class="text-[var(--muted-foreground)] truncate">${tr.dailyShort}</div>
    </div>
    <div class="rounded-lg bg-[var(--card)] border border-[var(--border)] py-1 px-1.5">
      <div class="text-orange-400 font-bold">🔥 ${maxCombo}×</div>
      <div class="text-[var(--muted-foreground)] truncate">Combo</div>
    </div>
  `;

  // 12 Achievement Badges Grid
  document.getElementById('badgeCountPill')!.textContent = `${unlockedBadges.size}/${ACHIEVEMENTS.length}`;
  const bGrid = document.getElementById('badgeGrid')!;
  bGrid.innerHTML = '';
  for (const ach of ACHIEVEMENTS) {
    const unlocked = unlockedBadges.has(ach.id);
    const title = lang === 'ko' ? ach.titleKo : ach.titleEn;
    const desc = lang === 'ko' ? ach.descKo : ach.descEn;
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.title = `${title} — ${desc}`;
    cell.className = `rounded-xl border p-2 text-center flex flex-col items-center justify-center gap-0.5 transition-all ${
      unlocked
        ? 'border-amber-400/50 bg-amber-500/10 text-[var(--foreground)] shadow-xs'
        : 'border-[var(--border)] bg-[var(--background)]/60 text-[var(--muted-foreground)] opacity-55 hover:opacity-85'
    }`;
    cell.innerHTML = `
      <span class="text-base leading-none">${unlocked ? ach.icon : '🔒'}</span>
      <span class="text-[10px] font-semibold leading-tight line-clamp-1 w-full">${title}</span>
    `;
    cell.addEventListener('click', () => {
      showBanner(
        `${unlocked ? ach.icon : '🔒'} ${title}`,
        `${desc} (${unlocked ? tr.missionCompleted : `+${ach.xpReward} XP`})`
      );
    });
    bGrid.appendChild(cell);
  }

  // 12 Guided Quests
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
        <span class="shrink-0 font-mono text-[11px] ${done ? 'text-[var(--success)] font-bold' : 'text-[var(--muted-foreground)]'}">${done ? tr.missionCompleted : `+${m.rewardXp} XP`}</span>
      </div>
      <p class="text-[var(--muted-foreground)] leading-relaxed">${lang === 'ko' ? m.descKo : m.descEn}</p>
      <div class="flex items-start justify-between gap-2">
        <details class="text-[11px] text-[var(--muted-foreground)] flex-1 min-w-0">
          <summary class="cursor-pointer font-semibold text-[var(--link)]">${tr.missionHint}</summary>
          <p class="mt-1 pl-2 border-l-2 border-[var(--border)]">${lang === 'ko' ? m.hintKo : m.hintEn}</p>
        </details>
        ${setupRecipe ? `<button class="btn-quest-setup shrink-0 px-2.5 py-1 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] text-[11px] font-semibold transition-colors active:scale-95">${tr.loadQuestSetup}</button>` : ''}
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

  // Codex Filter Bar
  const fBar = document.getElementById('codexFilterBar')!;
  fBar.innerHTML = '';
  const filters: { key: typeof codexFilter; label: string }[] = [
    { key: 'all', label: `${tr.codexFilterAll} (${catalog.length})` },
    { key: 'unlocked', label: `${tr.codexFilterUnlocked} (${discovered.size})` },
    { key: 'locked', label: `${tr.codexFilterLocked} (${catalog.filter(c => !c.unlocked).length})` },
    { key: 'rare', label: tr.codexFilterRare }
  ];
  for (const f of filters) {
    const btn = document.createElement('button');
    const active = codexFilter === f.key;
    btn.className = `shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
      active
        ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]'
        : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)]'
    }`;
    btn.textContent = f.label;
    btn.addEventListener('click', () => {
      codexFilter = f.key;
      renderQuestsAndCodex();
    });
    fBar.appendChild(btn);
  }

  // Rarity Codex List (Unlocked + ??? Mystery Silhouettes)
  const lList = document.getElementById('logList')!;
  lList.innerHTML = '';
  const filteredCatalog = catalog.filter(item => {
    if (codexFilter === 'unlocked') return item.unlocked;
    if (codexFilter === 'locked') return !item.unlocked;
    if (codexFilter === 'rare') return item.rarity === 'epic' || item.rarity === 'legendary';
    return true;
  });

  if (filteredCatalog.length === 0) {
    lList.innerHTML = `<div class="text-xs text-[var(--muted-foreground)] py-4 text-center">${tr.discoveryEmpty}</div>`;
    return;
  }

  for (const item of filteredCatalog) {
    const rMeta = RARITY_META[item.rarity];
    const rLabel = lang === 'ko' ? rMeta.labelKo : rMeta.labelEn;

    if (item.unlocked && item.record) {
      const rx = item.record;
      const replayStages = getReplayRecipeForReaction(rx.id);
      const card = document.createElement('div');
      card.className = `w-full rounded-xl border ${rMeta.cardBorderClass} bg-[var(--background)] hover:bg-[var(--secondary)]/60 p-2.5 space-y-1.5 transition-colors`;
      card.innerHTML = `
        <div class="flex items-start justify-between gap-2 cursor-pointer codex-open-story">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${rMeta.badgeClass}">${rLabel}</span>
              <span class="text-xs font-semibold truncate">${lang === 'ko' ? rx.titleKo : rx.titleEn}</span>
            </div>
            <div class="text-xs font-mono text-[var(--muted-foreground)] truncate mt-0.5">${rx.equation}</div>
          </div>
          <span class="text-[11px] font-mono text-[var(--muted-foreground)] shrink-0">${rx.enthalpy}</span>
        </div>
        ${replayStages ? `<div class="flex justify-end"><button class="btn-codex-replay px-2.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] text-[11px] font-semibold transition-colors active:scale-95">${tr.replayIn3D}</button></div>` : ''}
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
    } else {
      // Mystery ??? Silhouette Card
      const teaser = lang === 'ko' ? item.silhouetteHintKo : item.silhouetteHintEn;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'w-full text-left rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/50 hover:bg-[var(--secondary)]/40 p-2.5 space-y-1 transition-colors opacity-80 hover:opacity-100';
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${rMeta.badgeClass}">${rLabel}</span>
            <span class="text-xs font-mono font-bold text-[var(--muted-foreground)]">🔒 ??? · ${tr.mysteryTitle}</span>
          </div>
          <span class="text-[10px] font-mono text-[var(--primary)] shrink-0">+${rMeta.xp} XP</span>
        </div>
        <div class="text-[11px] text-[var(--muted-foreground)] truncate">${teaser}</div>
      `;
      card.addEventListener('click', () => {
        showBanner(`🔒 ${tr.mysteryTitle} (${rLabel})`, teaser);
        switchTab('mix');
      });
      lList.appendChild(card);
    }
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

  // Challenge Arcade Openers & Controls
  document.getElementById('btnChallenge')!.addEventListener('click', () => setChallengeModalOpen(true));
  document.getElementById('btnCloseChallengeModal')!.addEventListener('click', () => setChallengeModalOpen(false));
  document.getElementById('challengeModal')!.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) setChallengeModalOpen(false);
  });
  document.getElementById('btnQuickPuzzles')!.addEventListener('click', () => setChallengeModalOpen(true));
  document.getElementById('btnQuickRush')!.addEventListener('click', () => startRushChallenge());
  document.getElementById('btnQuickDaily')!.addEventListener('click', () => {
    startPuzzleChallenge(getDailyPuzzle(getTodayDateKey()), true);
  });

  document.getElementById('btnChalHint')!.addEventListener('click', () => {
    challengeHintUsed = true;
    updateChallengeHudUI();
  });
  document.getElementById('btnChalSkip')!.addEventListener('click', () => {
    if (challengeMode !== 'rush') return;
    rushTimeLeft = Math.max(1, rushTimeLeft - 5);
    challengeHintUsed = false;
    activeRushTarget = pickNextRushTarget();
    resetChamberForChallengeStage();
    updateChamberUI();
    updateChallengeHudUI();
  });
  document.getElementById('btnChalExit')!.addEventListener('click', () => exitChallengeMode(false));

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
    if (bannerVisible && challengeMode === 'sandbox') {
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
      unlockedBadges.clear();
      puzzleStars = {};
      bonusXp = 0;
      bestRushScore = 0;
      dailyCompletedDate = '';
      dailyStreak = 0;
      maxCombo = 1;
      comboCount = 0;
      experiencedAcid = false;
      experiencedBase = false;
      hasCubicCrystal = false;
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
    } else if (e.key === 'Escape') {
      if (settingsOpen) setSettingsOpen(false);
      if (challengeModalOpen) setChallengeModalOpen(false);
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
      ? '공기 속 질소와 산소에 ⚡ 방전을 가해 2단계 연쇄 산화(NO → NO₂)와 콤보 보너스를 체험하세요!'
      : 'Hit ⚡ Spark to snap N≡N triple bonds and trigger a 2× Chain Combo into NO₂!',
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
