export type Lang = 'ko' | 'en';

export type ElementCategory =
  | 'nonmetal'
  | 'noble'
  | 'alkali'
  | 'alkaline'
  | 'transition'
  | 'metal'
  | 'metalloid'
  | 'halogen';

export type RenderMode = 'ballstick' | 'spacefill' | 'orbital' | 'esp';

export type IndicatorType = 'none' | 'btb' | 'phenolphthalein';

export interface ElementDef {
  symbol: string;
  num: number;
  period: number;
  group: number;
  ko: string;
  en: string;
  mass: number;
  eneg: number | null; // Pauling electronegativity
  r: number; // 3D visual radius (world units, ~0.4-0.95)
  color: string;
  metalness: number;
  roughness: number;
  cat: ElementCategory;
  val: number;
  config: string;
  stateKo: string;
  stateEn: string;
  diatomic: boolean;
  descKo: string;
  descEn: string;
}

export interface AtomLocal {
  el: string;
  lx: number;
  ly: number;
  lz: number;
  charge: string;
  partialCharge?: number; // -1..+1 for ESP view
}

export interface BondLocal {
  a: number;
  b: number;
  order: 1 | 2 | 3;
  style: 'covalent' | 'ionic' | 'metallic';
  lengthPm?: number; // Bond length in picometers for inspector
}

export interface MoleculeSpec {
  formula: string;
  baseFormula?: string;
  nameKo: string;
  nameEn?: string;
  isRawElement?: boolean;
  rawEl?: string;
  isCrystal?: boolean;
  isPrecipitate?: boolean;
  precipitateColor?: string;
  crystalPairs?: number;
  crystalCat?: string;
  crystalAn?: string;
  bondAngleDeg?: number;
  bondLengthPm?: number;
  polar?: boolean;
  pHContribution?: number; // negative = acidic, positive = basic
  atoms: AtomLocal[];
  bonds: BondLocal[];
}

export interface MoleculeInstance {
  id: number;
  formula: string;
  baseFormula: string;
  nameKo: string;
  nameEn: string;
  isRawElement: boolean;
  rawEl: string | null;
  isCrystal: boolean;
  isPrecipitate: boolean;
  precipitateColor?: string;
  crystalPairs: number;
  crystalCat: string | null;
  crystalAn: string | null;
  bondAngleDeg?: number;
  bondLengthPm?: number;
  polar?: boolean;
  pHContribution: number;
  atoms: AtomLocal[];
  bonds: BondLocal[];
  mass: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  wx: number;
  wy: number;
  wz: number;
  scale: number;
  glow: number;
  glowColor: string;
  transitionTimer: number; // >0 while emerging from activated transition state
}

export interface ReactionVFX {
  type: 'explosion' | 'flame' | 'lightning' | 'sparkler' | 'smoke' | 'gas' | 'crystal' | 'precipitate' | 'bubbles' | 'neon';
  color1: string;
  color2: string;
  flashColor: string;
  intensity: number;
  shake: number;
  transferElectron?: boolean;
}

export interface ReactionResultBuild {
  products: MoleculeSpec[];
  used: Record<string, number>;
  overrideId?: string;
  overrideTitleKo?: string;
  overrideTitleEn?: string;
  overrideEquation?: string;
  overrideEnthalpy?: string;
  overrideEnthalpyNum?: number;
  overrideExo?: boolean;
  overrideGeometryKo?: string;
  overrideGeometryEn?: string;
  overrideExplainKo?: string;
  overrideExplainEn?: string;
}

export interface ReactionDef {
  id: string;
  priority: number;
  domain: 'gas' | 'metal' | 'aqueous' | 'organic' | 'halogen' | 'special';
  titleKo: string;
  titleEn: string;
  categoryKo: string;
  categoryEn: string;
  equation: string;
  elements?: string[];
  requiresMolecules?: Record<string, number>;
  consumeMolecules?: Record<string, number>;
  minConsumeMolecules?: Record<string, number>;
  requiresAqueous?: boolean;
  dynamicMatch?: (counts: Record<string, number>) => string | null;
  minTemp: number;
  activationEa: number; // kJ/mol activation energy for energy diagram
  catalyzedEa?: number; // kJ/mol when catalyst ON
  enthalpyNum: number; // numeric ΔH in kJ/mol
  enthalpy: string;
  exo: boolean;
  needsSpark: boolean;
  needsCatalyst: boolean;
  bondTypeKo: string;
  bondTypeEn: string;
  geometryKo: string;
  geometryEn: string;
  vfx: ReactionVFX;
  explainKo: string;
  explainEn: string;
  realWorldKo: string;
  realWorldEn: string;
  nextStepKo?: string;
  nextStepEn?: string;
  buildProducts?: (counts: Record<string, number>) => ReactionResultBuild | null;
  buildMoleculeProducts?: (count: number) => MoleculeSpec[];
  buildDynamic?: (matched: string, counts: Record<string, number>) => ReactionResultBuild | null;
}

export interface ReactionRecord {
  id: string;
  titleKo: string;
  titleEn: string;
  categoryKo: string;
  categoryEn: string;
  equation: string;
  enthalpy: string;
  enthalpyNum: number;
  activationEa: number;
  catalyzedEa: number;
  exo: boolean;
  bondTypeKo: string;
  bondTypeEn: string;
  geometryKo: string;
  geometryEn: string;
  explainKo: string;
  explainEn: string;
  realWorldKo: string;
  realWorldEn: string;
  nextStepKo?: string;
  nextStepEn?: string;
  discoveredAt?: number;
}

export interface MissionDef {
  id: string;
  level: 1 | 2 | 3;
  titleKo: string;
  titleEn: string;
  descKo: string;
  descEn: string;
  hintKo: string;
  hintEn: string;
  targetReactionIds?: string[];
  checkCustom?: (ctx: { discoveredIds: Set<string>; pH: number; aqueous: boolean; molecules: MoleculeInstance[] }) => boolean;
  rewardXp: number;
}
