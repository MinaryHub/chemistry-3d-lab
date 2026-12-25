import { UI_TEXT } from '../i18n/translations';
import { Lang, MoleculeInstance } from '../types/chemistry';

function normalizeSubscripts(s: string): string {
  return s.replace(/[₀-₉]/g, d => String(d.charCodeAt(0) - 0x2080));
}

const VSEPR_MAP: Record<string, string> = {
  H2O: 'AX₂E₂',
  H2S: 'AX₂E₂',
  SF2: 'AX₂E₂',
  NH3: 'AX₃E',
  SF4: 'AX₄E',
  SF6: 'AX₆',
  SO2: 'AX₂E',
  SO3: 'AX₃',
  NO2: 'AX₂·',
  CO2: 'AX₂',
  CH4: 'AX₄',
  C2H2: 'AX₂ (linear)',
  XeF2: 'AX₂E₃',
  XeF4: 'AX₄E₂',
  SiF4: 'AX₄',
  AlBr3: 'AX₃',
  AlF3: 'AX₃',
  AlCl3: 'AX₃',
  FeCl3: 'AX₃',
  FeF3: 'AX₃',
  BeF2: 'AX₂',
  BF3: 'AX₃'
};

export function inferVseprSymbol(mol: MoleculeInstance): string | null {
  if (mol.isCrystal || mol.isRawElement) return null;
  const key = normalizeSubscripts(mol.baseFormula);
  if (VSEPR_MAP[key]) return VSEPR_MAP[key];
  if (mol.atoms.length === 2) return 'AX';
  return null;
}

export function renderMoleculeInspectorCard(mol: MoleculeInstance, lang: Lang): void {
  const tr = UI_TEXT[lang];
  const box = document.getElementById('molInspector');
  if (!box) return;
  box.classList.remove('hidden');

  document.getElementById('inspFormula')!.textContent = mol.formula;
  document.getElementById('inspName')!.textContent = lang === 'ko' ? mol.nameKo : mol.nameEn;
  document.getElementById('inspMass')!.textContent = `${mol.mass.toFixed(1)} g/mol`;
  document.getElementById('inspAngle')!.textContent = mol.bondAngleDeg ? `${mol.bondAngleDeg}°` : '—';
  document.getElementById('inspLen')!.textContent = mol.bondLengthPm ? `${mol.bondLengthPm} pm` : '—';
  document.getElementById('inspPolar')!.textContent = mol.polar === undefined ? '—' : mol.polar ? tr.polarYes : tr.polarNo;

  const vseprEl = document.getElementById('inspVsepr');
  const vseprRow = document.getElementById('inspVseprRow');
  const vsepr = inferVseprSymbol(mol);
  if (vseprEl && vseprRow) {
    if (vsepr) {
      vseprEl.textContent = vsepr;
      vseprRow.classList.remove('hidden');
    } else {
      vseprEl.textContent = '—';
      vseprRow.classList.add('hidden');
    }
  }

  const chargesRow = document.getElementById('inspChargesRow');
  const chargesEl = document.getElementById('inspCharges');
  if (chargesRow && chargesEl) {
    const seen = new Set<string>();
    const badges: string[] = [];
    for (const a of mol.atoms) {
      const val = a.partialCharge ?? 0;
      let label = '';
      if (a.charge) {
        label = `${a.el}${a.charge}`;
      } else if (Math.abs(val) >= 0.05) {
        const sign = val > 0 ? '+' : '−';
        label = `${a.el}: δ${sign}${Math.abs(val).toFixed(2)}`;
      }
      if (!label || seen.has(label)) continue;
      seen.add(label);
      const cls = val < 0 || a.charge.includes('−')
        ? 'bg-red-500/15 text-red-400 border-red-500/30'
        : 'bg-sky-500/15 text-sky-400 border-sky-500/30';
      badges.push(`<span class="px-1.5 py-0.5 rounded border font-mono text-[10px] font-semibold ${cls}">${label}</span>`);
      if (badges.length >= 4) break;
    }
    if (badges.length > 0) {
      chargesEl.innerHTML = badges.join('');
      chargesRow.classList.remove('hidden');
    } else {
      chargesEl.innerHTML = '';
      chargesRow.classList.add('hidden');
    }
  }
}
