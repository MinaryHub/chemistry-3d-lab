export interface ComboTip {
  addEl?: string;
  count?: number;
  needAqueous?: boolean;
  needCatalyst?: boolean;
  minTemp?: number;
  autoSpark?: boolean;
  labelKo: string;
  labelEn: string;
}

export const ELEMENT_COMBO_TIPS: Record<string, ComboTip[]> = {
  N: [
    { addEl: 'O', count: 2, autoSpark: true, labelKo: '+ 2 O₂ ⚡ (NO₂ 연쇄)', labelEn: '+ 2 O₂ ⚡ (NO₂ Chain)' },
    { addEl: 'H', count: 3, needCatalyst: true, minTemp: 450, labelKo: '+ 3 H₂ (암모니아)', labelEn: '+ 3 H₂ (NH₃)' }
  ],
  O: [
    { addEl: 'H', count: 2, autoSpark: true, labelKo: '+ 2 H₂ ⚡ (물 폭발)', labelEn: '+ 2 H₂ ⚡ (H₂O Boom)' },
    { addEl: 'N', count: 1, autoSpark: true, labelKo: '+ N₂ ⚡ (번개 NO)', labelEn: '+ N₂ ⚡ (Lightning NO)' },
    { addEl: 'Mg', count: 2, minTemp: 500, autoSpark: true, labelKo: '+ 2 Mg (백색 섬광)', labelEn: '+ 2 Mg (White Flash)' }
  ],
  H: [
    { addEl: 'O', count: 1, autoSpark: true, labelKo: '+ O₂ ⚡ (물 생성)', labelEn: '+ O₂ ⚡ (Water)' },
    { addEl: 'Cl', count: 1, autoSpark: true, labelKo: '+ Cl₂ ⚡ (염산 HCl)', labelEn: '+ Cl₂ ⚡ (HCl Acid)' },
    { addEl: 'F', count: 1, labelKo: '+ F₂ (즉각 폭발!)', labelEn: '+ F₂ (Instant Boom!)' }
  ],
  Na: [
    { addEl: 'Cl', count: 1, labelKo: '+ Cl₂ (소금 큐브)', labelEn: '+ Cl₂ (Salt Cube)' },
    { needAqueous: true, labelKo: '💧 수용액 (폭발!)', labelEn: '💧 Water (Explode!)' }
  ],
  Cl: [
    { addEl: 'Na', count: 2, labelKo: '+ 2 Na (소금 큐브)', labelEn: '+ 2 Na (Salt Cube)' },
    { addEl: 'K', count: 2, labelKo: '+ 2 K (보라 불꽃)', labelEn: '+ 2 K (Lilac Flame)' },
    { addEl: 'H', count: 1, autoSpark: true, labelKo: '+ H₂ ⚡ (염산)', labelEn: '+ H₂ ⚡ (HCl)' }
  ],
  C: [
    { addEl: 'O', count: 1, minTemp: 600, autoSpark: true, labelKo: '+ O₂ 🔥 (연소 CO₂)', labelEn: '+ O₂ 🔥 (Burn CO₂)' },
    { addEl: 'H', count: 2, needCatalyst: true, minTemp: 600, labelKo: '+ 2 H₂ (메탄 CH₄)', labelEn: '+ 2 H₂ (CH₄)' }
  ],
  S: [
    { addEl: 'O', count: 1, minTemp: 300, autoSpark: true, labelKo: '+ O₂ (파란 불꽃 SO₂)', labelEn: '+ O₂ (Blue Flame SO₂)' },
    { addEl: 'F', count: 3, labelKo: '+ 3 F₂ (정팔면체 SF₆)', labelEn: '+ 3 F₂ (Octahedral SF₆)' }
  ],
  Cu: [
    { addEl: 'O', count: 1, minTemp: 400, autoSpark: true, labelKo: '+ O₂ (청록 불꽃 CuO)', labelEn: '+ O₂ (Cyan Flame CuO)' },
    { addEl: 'Sn', count: 1, minTemp: 1200, labelKo: '+ Sn 🔥 (청동 합금)', labelEn: '+ Sn 🔥 (Bronze Alloy)' }
  ],
  Fe: [
    { addEl: 'O', count: 1, minTemp: 550, autoSpark: true, labelKo: '+ O₂ (철 스파크 FeO)', labelEn: '+ O₂ (Iron Sparks)' },
    { addEl: 'S', count: 1, minTemp: 450, autoSpark: true, labelKo: '+ S (황화철 FeS)', labelEn: '+ S (Iron Sulfide)' }
  ],
  Mg: [
    { addEl: 'O', count: 1, minTemp: 500, autoSpark: true, labelKo: '+ O₂ (눈부신 섬광)', labelEn: '+ O₂ (White Flare)' }
  ],
  K: [
    { addEl: 'Cl', count: 1, labelKo: '+ Cl₂ (보라 결정)', labelEn: '+ Cl₂ (Lilac Crystal)' },
    { needAqueous: true, labelKo: '💧 수용액 (보라 폭발!)', labelEn: '💧 Water (Lilac Boom!)' }
  ],
  Pb: [
    { addEl: 'I', count: 1, needAqueous: true, labelKo: '+ I₂ + 💧 (황금비!)', labelEn: '+ I₂ + 💧 (Golden Rain!)' }
  ],
  I: [
    { addEl: 'Pb', count: 1, needAqueous: true, labelKo: '+ Pb + 💧 (황금비!)', labelEn: '+ Pb + 💧 (Golden Rain!)' }
  ],
  Xe: [
    { addEl: 'F', count: 2, minTemp: 450, labelKo: '+ 2 F₂ 🔥 (XeF₄)', labelEn: '+ 2 F₂ 🔥 (XeF₄)' }
  ],
  Cs: [
    { needAqueous: true, labelKo: '💧 수용액 (초강력 폭발!)', labelEn: '💧 Water (Detonate!)' }
  ],
  F: [
    { addEl: 'S', count: 1, labelKo: '+ S (SF₂→SF₄→SF₆)', labelEn: '+ S (SF₂→SF₄→SF₆)' },
    { addEl: 'Xe', count: 1, minTemp: 450, labelKo: '+ Xe 🔥 (XeF₂/XeF₄)', labelEn: '+ Xe 🔥 (XeF₂/XeF₄)' }
  ]
};

export const MOLECULE_CHAIN_TIPS: Record<string, ComboTip[]> = {
  HCl: [
    { addEl: 'Na', count: 2, needAqueous: true, labelKo: '+ 2 Na + 💧 (중화 NaCl)', labelEn: '+ 2 Na + 💧 (Neutralize)' },
    { addEl: 'K', count: 2, needAqueous: true, labelKo: '+ 2 K + 💧 (중화 KCl)', labelEn: '+ 2 K + 💧 (Neutralize)' },
    { addEl: 'Zn', count: 1, needAqueous: true, labelKo: '+ Zn + 💧 (수소 기포)', labelEn: '+ Zn + 💧 (H₂ Bubbles)' },
    { addEl: 'Mg', count: 1, needAqueous: true, labelKo: '+ Mg + 💧 (격렬 기포)', labelEn: '+ Mg + 💧 (Rapid H₂)' }
  ],
  NaOH: [
    { addEl: 'H', count: 1, needAqueous: true, labelKo: '+ H₂ (HCl과 중화 준비)', labelEn: '+ H₂ (Prep Acid)' }
  ],
  KOH: [
    { addEl: 'H', count: 1, needAqueous: true, labelKo: '+ H₂ (HCl과 중화 준비)', labelEn: '+ H₂ (Prep Acid)' }
  ],
  CH4: [
    { addEl: 'O', count: 2, minTemp: 600, autoSpark: true, labelKo: '+ 2 O₂ ⚡ (완전 연소)', labelEn: '+ 2 O₂ ⚡ (Combustion)' }
  ],
  NO: [
    { addEl: 'O', count: 1, labelKo: '+ O₂ (적갈색 NO₂)', labelEn: '+ O₂ (Brown NO₂)' }
  ],
  SO2: [
    { addEl: 'O', count: 1, needCatalyst: true, minTemp: 450, labelKo: '+ O₂ ⚗ (SO₃ 합성)', labelEn: '+ O₂ ⚗ (Make SO₃)' }
  ],
  CO: [
    { addEl: 'O', count: 1, minTemp: 450, autoSpark: true, labelKo: '+ O₂ ⚡ (CO₂ 산화)', labelEn: '+ O₂ ⚡ (Oxidize CO₂)' }
  ],
  CO2: [
    { needAqueous: true, labelKo: '💧 수용액 (탄산 H₂CO₃)', labelEn: '💧 Water (Carbonic Acid)' }
  ],
  CaO: [
    { needAqueous: true, labelKo: '💧 수용액 (소석회 Ca(OH)₂)', labelEn: '💧 Water (Slaked Lime)' }
  ],
  CuCl2: [
    { addEl: 'Fe', count: 1, needAqueous: true, labelKo: '+ Fe + 💧 (구리 석출)', labelEn: '+ Fe + 💧 (Copper Plate)' }
  ],
  SF2: [
    { addEl: 'F', count: 1, labelKo: '+ F₂ (SF₄ 시소형)', labelEn: '+ F₂ (SF₄ Seesaw)' }
  ],
  SF4: [
    { addEl: 'F', count: 1, labelKo: '+ F₂ (SF₆ 정팔면체)', labelEn: '+ F₂ (SF₆ Octahedral)' }
  ],
  XeF2: [
    { addEl: 'F', count: 1, minTemp: 450, labelKo: '+ F₂ 🔥 (XeF₄ 정사각형)', labelEn: '+ F₂ 🔥 (XeF₄ Square)' }
  ],
  H2O: [
    { addEl: 'Na', count: 2, labelKo: '+ 2 Na (수소 폭발)', labelEn: '+ 2 Na (H₂ Boom)' }
  ]
};
