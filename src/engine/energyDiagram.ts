import { Lang, ReactionRecord } from '../types/chemistry';

/**
 * Renders a crisp, responsive SVG Reaction Coordinate Energy Diagram showing
 * Reactants -> Activation Energy barrier (uncatalyzed dashed vs catalyzed solid) -> Products (ΔH).
 */
export function renderEnergyDiagramSVG(
  rx: ReactionRecord,
  catalystActive: boolean,
  lang: Lang
): string {
  const w = 320;
  const h = 132;
  const isExo = rx.exo;
  const reactY = isExo ? 62 : 94;
  const prodY = isExo ? 102 : 58;
  const peakUncatY = 18;
  const peakCatY = Math.min(reactY - 12, Math.max(30, Math.round(reactY - (reactY - peakUncatY) * (rx.catalyzedEa / Math.max(1, rx.activationEa)))));

  const activePeakY = catalystActive && rx.catalyzedEa < rx.activationEa ? peakCatY : peakUncatY;
  const activeEa = catalystActive && rx.catalyzedEa < rx.activationEa ? rx.catalyzedEa : rx.activationEa;

  const uncatalyzedPath = `M 24 ${reactY} L 74 ${reactY} C 110 ${reactY}, 126 ${peakUncatY}, 160 ${peakUncatY} C 194 ${peakUncatY}, 212 ${prodY}, 248 ${prodY} L 296 ${prodY}`;
  const activePath = `M 24 ${reactY} L 74 ${reactY} C 110 ${reactY}, 126 ${activePeakY}, 160 ${activePeakY} C 194 ${activePeakY}, 212 ${prodY}, 248 ${prodY} L 296 ${prodY}`;

  const lblReact = lang === 'ko' ? '반응물' : 'Reactants';
  const lblProd = lang === 'ko' ? '생성물' : 'Products';
  const lblCat = lang === 'ko' ? '촉매 경로' : 'Catalyzed';
  const accentStroke = isExo ? 'var(--warning)' : 'var(--link)';

  return `
    <svg viewBox="0 0 ${w} ${h}" class="w-full h-auto block" role="img" aria-label="Reaction energy diagram">
      <!-- Axes -->
      <line x1="18" y1="10" x2="18" y2="${h - 14}" stroke="var(--border)" stroke-width="1.2" />
      <line x1="18" y1="${h - 14}" x2="${w - 10}" y2="${h - 14}" stroke="var(--border)" stroke-width="1.2" />

      <!-- Reactant baseline reference -->
      <line x1="74" y1="${reactY}" x2="270" y2="${reactY}" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3" />

      <!-- Uncatalyzed dashed comparison when catalyst lowers barrier -->
      ${catalystActive && rx.catalyzedEa < rx.activationEa ? `
        <path d="${uncatalyzedPath}" fill="none" stroke="var(--muted-foreground)" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="4 3" />
      ` : ''}

      <!-- Active Reaction Pathway Curve -->
      <path d="${activePath}" fill="none" stroke="${accentStroke}" stroke-width="2.6" stroke-linecap="round" />

      <!-- Activation Energy Arrow (Ea) -->
      <line x1="160" y1="${reactY}" x2="160" y2="${activePeakY + 3}" stroke="var(--primary)" stroke-width="1.5" stroke-dasharray="2 2" />
      <circle cx="160" cy="${activePeakY}" r="3.5" fill="var(--primary)" />
      <text x="167" y="${Math.max(15, activePeakY + 4)}" fill="var(--primary)" font-size="11" font-family="ui-monospace, monospace" font-weight="600">
        Eₐ ${activeEa} kJ${catalystActive && rx.catalyzedEa < rx.activationEa ? ` (${lblCat})` : ''}
      </text>

      <!-- Enthalpy Arrow (ΔH) -->
      <line x1="256" y1="${reactY}" x2="256" y2="${prodY}" stroke="${accentStroke}" stroke-width="1.8" />
      <circle cx="256" cy="${prodY}" r="3" fill="${accentStroke}" />
      <text x="262" y="${Math.round((reactY + prodY) / 2) + 4}" fill="${accentStroke}" font-size="10.5" font-family="ui-monospace, monospace" font-weight="600">
        ΔH
      </text>

      <!-- Labels -->
      <text x="48" y="${reactY - 6}" text-anchor="middle" fill="var(--muted-foreground)" font-size="10.5">${lblReact}</text>
      <text x="272" y="${prodY - 6}" text-anchor="middle" fill="var(--muted-foreground)" font-size="10.5">${lblProd}</text>
      <text x="${w / 2}" y="${h - 2}" text-anchor="middle" fill="var(--muted-foreground)" font-size="10">${lang === 'ko' ? '반응 진행 경로 →' : 'Reaction Coordinate →'}</text>
    </svg>
  `;
}
