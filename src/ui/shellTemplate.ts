export function buildAppShellHTML(appVersion: string, appBuild: number): string {
  return `
    <!-- Clean, Minimal Header -->
    <header class="safe-top shrink-0 border-b border-[var(--border)] bg-[var(--card)] px-2.5 sm:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-2">
      <div class="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <div class="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center font-bold text-[11px] sm:text-xs shrink-0 shadow-sm">3D</div>
        <div class="min-w-0">
          <div class="flex items-center gap-1 sm:gap-1.5 min-w-0">
            <h1 id="hdrTitle" class="text-[13px] sm:text-base font-bold tracking-tight truncate"></h1>
            <span class="px-1.5 py-0.5 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] border border-[var(--primary)]/30 text-[10px] sm:text-[11px] font-mono font-semibold shrink-0">v${appVersion}</span>
          </div>
          <p id="hdrSub" class="text-xs text-[var(--muted-foreground)] hidden sm:block truncate"></p>
        </div>
      </div>

      <div class="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <button id="btnChallenge" aria-label="Challenge Mode" class="h-7 sm:h-auto px-2 sm:px-3 sm:py-1.5 rounded-full bg-amber-500/15 text-amber-400 hover:bg-amber-500 hover:text-slate-950 border border-amber-400/40 text-xs font-bold transition-colors flex items-center justify-center gap-1 active:scale-95">
          <span>🎮</span>
          <span id="lblChallenge" class="hidden sm:inline"></span>
        </button>
        <button id="btnSurprise" aria-label="Random Experiment" class="h-7 sm:h-auto px-2 sm:px-3 sm:py-1.5 rounded-full bg-[var(--secondary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] border border-[var(--border)] text-xs font-semibold transition-colors flex items-center justify-center gap-1 active:scale-95">
          <span>🎲</span>
          <span id="lblSurprise" class="hidden sm:inline"></span>
        </button>
        <button id="btnLang" aria-label="Switch Language" class="h-7 sm:h-auto px-2 sm:px-2.5 sm:py-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-[11px] sm:text-xs font-mono font-semibold flex items-center justify-center active:scale-95">한글</button>
        <button id="btnSettings" aria-label="Lab Settings" class="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs sm:text-sm flex items-center justify-center active:scale-95">⚙</button>
      </div>
    </header>

    <!-- Main Split Workspace -->
    <main class="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-0 lg:gap-3 p-0 lg:p-3 max-w-[1600px] w-full mx-auto overflow-hidden lg:overflow-visible">

      <!-- Left/Top Hero: 3D Reaction Chamber -->
      <section id="chamberSection" class="shrink-0 h-[46dvh] transition-[height] duration-200 lg:h-auto lg:col-span-7 xl:col-span-8 flex flex-col bg-[var(--card)] border-b lg:border border-[var(--border)] lg:rounded-2xl overflow-hidden lg:min-h-[650px]">

        <!-- Composition Chips & Live Stoichiometry Strip -->
        <div class="px-3 py-1.5 border-b border-[var(--border)] flex flex-col gap-1 text-xs shrink-0 min-h-[36px]">
          <div class="flex items-center justify-between gap-2">
            <div id="chamberChips" class="flex items-center gap-1.5 flex-nowrap lg:flex-wrap overflow-x-auto no-scrollbar min-w-0"></div>
            <div class="flex items-center gap-1.5 shrink-0">
              <span id="comboPill" class="hidden px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-[11px] font-mono font-extrabold text-amber-400 animate-pop"></span>
              <span id="discoveryPill" class="px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[11px] font-mono font-semibold text-[var(--primary)]"></span>
            </div>
          </div>
          <div id="stoichStrip" class="hidden flex items-center gap-1.5 flex-wrap text-[10px] font-mono"></div>
        </div>

        <!-- Active Challenge Target HUD Bar (Shown only during Puzzle / Daily / 60s Rush) -->
        <div id="challengeHud" class="hidden px-2.5 sm:px-3.5 py-2 border-b border-amber-400/40 bg-amber-500/10 text-xs shrink-0 animate-pop">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2 min-w-0">
              <span id="chalModeBadge" class="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-mono text-[10px] font-extrabold shrink-0"></span>
              <span class="font-mono font-extrabold text-sm sm:text-base text-amber-400 truncate" id="chalTargetFormula"></span>
              <span id="chalStatPill" class="px-2 py-0.5 rounded-full border border-[var(--border)] bg-[var(--card)] font-mono text-[11px] font-semibold shrink-0"></span>
            </div>
            <div class="flex items-center gap-1 shrink-0">
              <button id="btnChalHint" class="px-2 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--secondary)] text-[11px] font-semibold active:scale-95"></button>
              <button id="btnChalSkip" class="hidden px-2 py-1 rounded-full border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--secondary)] text-[11px] font-semibold active:scale-95"></button>
              <button id="btnChalExit" class="px-2 py-1 rounded-full border border-[var(--error)]/40 bg-[var(--error)]/10 text-[var(--error)] hover:bg-[var(--error)] hover:text-white text-[11px] font-semibold active:scale-95">✕</button>
            </div>
          </div>
          <div id="chalClueText" class="text-[11px] text-[var(--foreground)]/90 mt-1 leading-snug"></div>
        </div>

        <!-- Three.js WebGL 3D Stage -->
        <div id="canvasWrap" class="relative flex-1 min-h-[150px] lg:min-h-[480px] overflow-hidden studio-backdrop">
          <!-- Minimal Top-Left Status Pills -->
          <div class="pointer-events-none absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex flex-wrap items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs z-10 max-w-[54%] sm:max-w-[65%]">
            <div id="tempBadge" class="px-2.5 py-0.5 sm:py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-mono font-medium"></div>
            <div id="phBadge" class="hidden px-2.5 py-0.5 sm:py-1 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur font-mono font-semibold flex items-center gap-1.5">
              <span id="phDot" class="w-2.5 h-2.5 rounded-full"></span>
              <span id="phText">pH 7.0</span>
            </div>
          </div>

          <!-- Floating +XP / Combo / Level-Up Callout Layer -->
          <div id="xpFloatLayer" class="pointer-events-none absolute top-11 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5"></div>

          <!-- Minimal Top-Right Camera & Electron Arc Controls -->
          <div class="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 flex items-center gap-1 z-10">
            <button id="btnElectronFlow" aria-label="Toggle Electron Arcs" class="h-8 px-2.5 rounded-full border border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)] backdrop-blur text-[11px] font-semibold flex items-center gap-1 hover:opacity-90 active:scale-95 transition-colors">
              <span>⚛</span>
              <span id="lblElectronFlow" class="hidden sm:inline"></span>
            </button>
            <button id="btnReplayElectrons" aria-label="Replay Electron Transfer" class="w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs flex items-center justify-center hover:bg-[var(--secondary)] active:scale-95">✦</button>
            <button id="btnResetCam" aria-label="Reset Camera" title="Reset Camera" class="w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs flex items-center justify-center hover:bg-[var(--secondary)] active:scale-95">↺</button>
            <button id="btnMobileExpand" aria-label="Expand 3D View" title="Expand 3D" class="lg:hidden w-8 h-8 rounded-full border border-[var(--border)] bg-[var(--card)]/90 backdrop-blur text-xs flex items-center justify-center active:scale-95">⤢</button>
          </div>

          <!-- 3D Molecule Click Inspector -->
          <div id="molInspector" class="hidden absolute inset-x-2.5 bottom-2.5 sm:inset-auto sm:top-14 sm:right-3 sm:w-64 rounded-xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur p-3 shadow-lg text-xs z-30 animate-pop space-y-2">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-baseline gap-2 sm:block">
                <div id="inspTitle" class="hidden sm:block text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider"></div>
                <div id="inspFormula" class="text-base font-bold font-mono"></div>
                <div id="inspName" class="text-xs text-[var(--muted-foreground)] truncate"></div>
              </div>
              <button id="btnCloseInsp" aria-label="Close Inspector" class="w-6 h-6 rounded-full hover:bg-[var(--secondary)] text-[var(--muted-foreground)] flex items-center justify-center shrink-0">✕</button>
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
            <div id="inspVseprRow" class="hidden flex items-center justify-between gap-2 pt-1 border-t border-[var(--border)] text-[11px]">
              <span id="lblInspVsepr" class="text-[var(--muted-foreground)]"></span>
              <span id="inspVsepr" class="font-mono font-bold text-[var(--primary)]"></span>
            </div>
            <div id="inspChargesRow" class="hidden flex flex-col gap-1 pt-1 border-t border-[var(--border)]">
              <span id="lblInspCharges" class="text-[10px] text-[var(--muted-foreground)]"></span>
              <div id="inspCharges" class="flex flex-wrap gap-1"></div>
            </div>
          </div>

          <!-- Compact Dismissible Discovery / Victory Toast -->
          <div id="chamberBanner" class="hidden absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-auto sm:max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur px-3.5 py-2.5 shadow-lg z-20 animate-pop">
            <div class="flex items-center justify-between gap-2.5">
              <div class="min-w-0 flex-1">
                <div id="bannerTitle" class="text-xs font-bold truncate"></div>
                <div id="bannerDesc" class="text-[11px] sm:text-xs text-[var(--muted-foreground)] mt-0.5 line-clamp-2 leading-snug"></div>
              </div>
              <button id="bannerAction" class="hidden shrink-0 px-3 py-1.5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold active:scale-95"></button>
              <button id="btnCloseBanner" aria-label="Close Notification" class="shrink-0 w-6 h-6 rounded-full text-[var(--muted-foreground)] hover:bg-[var(--secondary)] flex items-center justify-center text-xs">✕</button>
            </div>
          </div>

          <!-- Subtle Version Watermark -->
          <div class="pointer-events-none absolute bottom-1.5 right-2.5 text-[10px] font-mono text-[var(--muted-foreground)] opacity-60 z-10">
            v${appVersion}
          </div>
        </div>

        <!-- Simple Unified 4-Button Lab Action Bar -->
        <div class="border-t border-[var(--border)] bg-[var(--card)] px-2 sm:px-4 py-2 sm:py-2.5 shrink-0 space-y-2">
          <div class="flex items-center gap-1 sm:gap-2">
            <button id="btnTempToggle" aria-label="Temperature Controls" class="px-2 sm:px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-[11px] sm:text-xs font-mono font-semibold shrink-0 active:scale-95 transition-colors">🔥 25°C</button>
            <button id="btnAqueous" aria-label="Toggle Aqueous Mode" class="px-2 sm:px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-[11px] sm:text-xs font-medium shrink-0 active:scale-95 transition-colors"></button>
            <button id="btnCatalyst" aria-label="Toggle Catalyst" class="px-2 sm:px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-[11px] sm:text-xs font-medium shrink-0 active:scale-95 transition-colors"></button>
            <button id="btnSpark" aria-label="Spark and Ignite" class="flex-1 min-w-0 py-2 px-2 sm:px-3 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] text-xs sm:text-sm font-bold flex items-center justify-center gap-1 sm:gap-1.5 shadow-sm hover:opacity-95 active:scale-95 transition-all">
              <span>⚡</span>
              <span id="lblSpark"></span>
            </button>
            <button id="btnClear" aria-label="Clear Chamber" title="Clear" class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-xs text-[var(--error)] flex items-center justify-center shrink-0 active:scale-95">🗑</button>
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
            <input id="tempSlider" aria-label="Temperature Slider" type="range" min="25" max="2500" step="25" value="25" class="w-full h-2 rounded-lg cursor-pointer" />
            <div id="indicatorRow" class="hidden pt-1 flex items-center justify-between gap-2 text-xs border-t border-[var(--border)]">
              <label id="lblIndicator" for="selIndicator" class="text-[var(--muted-foreground)] font-medium"></label>
              <select id="selIndicator" aria-label="pH Indicator" class="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs text-[var(--foreground)]">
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

        <!-- TAB 1: MIX -->
        <div id="tab-mix" class="tab-panel flex-1 overflow-y-auto thin-scroll p-3 space-y-3">
          <!-- Compact 3-Button Challenge Arcade Strip -->
          <div id="arcadeStrip" class="grid grid-cols-3 gap-1.5 text-[10.5px] sm:text-[11px] font-semibold">
            <button id="btnQuickPuzzles" class="py-1.5 px-1.5 sm:px-2 rounded-xl border border-amber-400/35 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 flex items-center justify-center gap-1 truncate active:scale-95">
              <span>🎯</span>
              <span id="lblQuickPuzzles" class="truncate"></span>
            </button>
            <button id="btnQuickRush" class="py-1.5 px-1.5 sm:px-2 rounded-xl border border-purple-400/35 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 flex items-center justify-center gap-1 truncate active:scale-95">
              <span>⏱</span>
              <span id="lblQuickRush" class="truncate"></span>
            </button>
            <button id="btnQuickDaily" class="py-1.5 px-1.5 sm:px-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 flex items-center justify-center gap-1 truncate active:scale-95">
              <span>📅</span>
              <span id="lblQuickDaily" class="truncate"></span>
            </button>
          </div>

          <div id="activeChallengeNote" class="hidden rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-300 leading-snug"></div>

          <div id="comboHintBox" class="hidden rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/10 px-3 py-2 text-xs space-y-1.5 animate-pop">
            <div class="flex items-center gap-1.5 font-semibold text-[var(--primary)]">
              <span>💡</span>
              <span id="comboHintTitle"></span>
            </div>
            <div id="comboHintPills" class="flex flex-wrap gap-1.5"></div>
          </div>

          <div id="presetsBlock" class="space-y-1.5">
            <h2 id="lblPresetsTitle" class="text-xs font-semibold text-[var(--muted-foreground)]"></h2>
            <div id="presetList" class="flex flex-nowrap lg:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pb-0.5"></div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <h2 id="lblElementsTitle" class="text-xs font-semibold text-[var(--muted-foreground)]"></h2>
              <button id="btnToggleAllEl" class="px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--secondary)] text-[11px] font-semibold text-[var(--primary)] active:scale-95"></button>
            </div>

            <div id="allElTools" class="hidden space-y-1.5 animate-pop">
              <input id="elSearch" type="search" aria-label="Search elements" class="w-full px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:border-[var(--primary)]" />
              <div id="catFilterBar" class="flex gap-1 overflow-x-auto no-scrollbar pb-0.5"></div>
            </div>

            <div id="elementGrid" class="grid grid-cols-4 gap-2"></div>
          </div>

          <div id="elementInfoCard" class="hidden rounded-xl border border-[var(--border)] bg-[var(--background)] p-2.5 text-xs space-y-1 animate-pop">
            <div class="flex items-center justify-between gap-2">
              <span id="elInfoTitle" class="font-bold"></span>
              <span id="elInfoMeta" class="font-mono text-[11px] text-[var(--muted-foreground)]"></span>
            </div>
            <p id="elInfoDesc" class="text-[var(--muted-foreground)] leading-relaxed"></p>
          </div>
        </div>

        <!-- TAB 2: STORY -->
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
                  <div class="flex items-center gap-1.5">
                    <span id="rxRarityBadge" class="px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold"></span>
                    <span id="rxCategory" class="text-[11px] font-medium text-[var(--muted-foreground)]"></span>
                  </div>
                  <h2 id="rxTitle" class="text-sm sm:text-base font-bold mt-1"></h2>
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

        <!-- TAB 3: QUESTS, ACHIEVEMENTS & RARITY CODEX -->
        <div id="tab-quests" class="tab-panel hidden flex-1 overflow-y-auto thin-scroll p-3 space-y-4">
          <div class="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3.5 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div>
                <div id="rankLabel" class="text-sm font-bold"></div>
                <div id="rankStats" class="text-[11px] text-[var(--muted-foreground)] font-mono mt-0.5"></div>
              </div>
              <span id="rankXpBadge" class="px-2.5 py-1 rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-mono text-xs font-bold shrink-0"></span>
            </div>
            <div class="w-full h-2 rounded-full bg-[var(--secondary)] overflow-hidden">
              <div id="rankProgBar" class="h-full bg-[var(--success)] transition-all duration-300" style="width:0%"></div>
            </div>
            <div id="gameStatsRow" class="grid grid-cols-4 gap-1.5 pt-1 text-[10px] font-mono text-center"></div>
          </div>

          <!-- 12 Achievement Badges -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <h3 id="lblBadgesTitle" class="text-xs font-bold text-[var(--muted-foreground)]"></h3>
              <span id="badgeCountPill" class="text-[11px] font-mono text-[var(--primary)] font-semibold"></span>
            </div>
            <div id="badgeGrid" class="grid grid-cols-3 sm:grid-cols-4 gap-1.5"></div>
          </div>

          <!-- 12 Guided Quests -->
          <div class="space-y-2 pt-2 border-t border-[var(--border)]">
            <h3 id="lblQuestsTitle" class="text-xs font-bold text-[var(--muted-foreground)]"></h3>
            <div id="missionList" class="space-y-2"></div>
          </div>

          <!-- Rarity Codex with ??? Mystery Silhouettes -->
          <div class="space-y-2 pt-2 border-t border-[var(--border)]">
            <div class="flex items-center justify-between">
              <h3 id="lblCodexTitle" class="text-xs font-bold text-[var(--muted-foreground)]"></h3>
              <button id="btnResetProgress" class="text-[11px] text-[var(--muted-foreground)] hover:text-[var(--error)] underline"></button>
            </div>
            <div id="codexFilterBar" class="flex gap-1 overflow-x-auto no-scrollbar pb-0.5"></div>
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

    <!-- Challenge Arcade Modal (Daily 2x XP, 60s Time-Attack Rush, 15 Synthesis Puzzles) -->
    <div id="challengeModal" role="dialog" aria-modal="true" aria-labelledby="lblArcadeTitle" class="hidden fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="w-full sm:max-w-lg max-h-[86dvh] bg-[var(--card)] border-t sm:border border-[var(--border)] rounded-t-2xl sm:rounded-2xl flex flex-col animate-sheet shadow-2xl overflow-hidden">
        <div class="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between shrink-0">
          <div class="flex items-center gap-2">
            <span>🎮</span>
            <h2 id="lblArcadeTitle" class="text-sm font-bold"></h2>
          </div>
          <button id="btnCloseChallengeModal" aria-label="Close Challenge Arcade" class="px-3 py-1 rounded-full bg-[var(--secondary)] text-xs font-semibold"></button>
        </div>

        <div class="flex-1 overflow-y-auto thin-scroll p-4 pb-6 safe-bottom space-y-3.5 text-xs">
          <!-- Daily & 60s Rush Hero Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div class="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3 flex flex-col justify-between gap-2">
              <div>
                <div class="flex items-center justify-between gap-1">
                  <span id="lblDailyTitle" class="font-bold text-emerald-400"></span>
                  <span id="dailyStreakBadge" class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300"></span>
                </div>
                <div id="dailyTargetPreview" class="font-mono font-bold text-sm mt-1"></div>
                <div id="dailyCluePreview" class="text-[11px] text-[var(--muted-foreground)] mt-0.5 line-clamp-2"></div>
              </div>
              <button id="btnStartDaily" class="w-full py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold hover:opacity-95 active:scale-95"></button>
            </div>

            <div class="rounded-xl border border-purple-400/40 bg-purple-500/10 p-3 flex flex-col justify-between gap-2">
              <div>
                <div class="flex items-center justify-between gap-1">
                  <span id="lblRushTitle" class="font-bold text-purple-400"></span>
                  <span id="rushBestBadge" class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300"></span>
                </div>
                <p id="lblRushDesc" class="text-[11px] text-[var(--muted-foreground)] mt-1 leading-snug"></p>
              </div>
              <button id="btnStartRush" class="w-full py-1.5 rounded-lg bg-purple-500 text-white font-bold hover:opacity-95 active:scale-95"></button>
            </div>
          </div>

          <!-- 15 Synthesis Puzzles -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <h3 id="lblPuzzleSection" class="font-bold text-[var(--muted-foreground)]"></h3>
              <span id="puzzleTotalStars" class="font-mono font-bold text-amber-400"></span>
            </div>
            <div id="puzzleList" class="space-y-1.5"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Clean Settings & 3D View Drawer Modal -->
    <div id="settingsModal" role="dialog" aria-modal="true" aria-labelledby="lblSettingsTitle" class="hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div class="w-full sm:max-w-md bg-[var(--card)] border-t sm:border border-[var(--border)] rounded-t-2xl sm:rounded-2xl p-4 pb-6 safe-bottom space-y-4 animate-sheet shadow-2xl">
        <div class="flex items-center justify-between">
          <h2 id="lblSettingsTitle" class="text-sm font-bold"></h2>
          <button id="btnCloseSettings" aria-label="Close Settings" class="px-3 py-1 rounded-full bg-[var(--secondary)] text-xs font-semibold"></button>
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
            <button data-speed="0" aria-label="Pause simulation" class="spd-btn py-2 rounded-xl border border-[var(--border)]">⏸</button>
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
            <div class="text-sm font-bold text-[var(--primary)]">v${appVersion}</div>
            <div class="text-[11px] text-[var(--muted-foreground)]">Build ${appBuild}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}
