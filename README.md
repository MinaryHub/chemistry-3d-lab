# Chemistry 3D Reaction Lab v2.5 (3D 원소 조합 화학 반응실 & 챌린지 아케이드)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMinaryHub%2Fchemistry-3d-lab)

![Chemistry 3D Lab Feature Graphic](./screenshots/feature-graphic-1024x500.png)

WebGL(Three.js) PBR 3D 렌더링 엔진 기반의 웹 전용 인터랙티브 화학 샌드박스 & 퍼즐 게임입니다. **36종의 화학 원소**를 자유롭게 실험하거나, **목표 분자 합성 퍼즐(★3 수율 평가) · 60초 타임어택 러시 · 오늘의 화학 퍼즐(2× XP)**에 도전해 **75+ 실제 화학 반응 도감과 업적 배지**를 완성해 보세요! (기본 언어: English / 원클릭 `한글 ↔ EN` 전환)

## 스크린샷 (Screenshots)

| 번개 산화 (N₂+O₂) | 3D 소금 결정 (NaCl) | 수용액 pH · 황금비 앙금 | 에너지 다이어그램 | 아케이드 · 업적 · 희귀도 도감 |
| :---: | :---: | :---: | :---: | :---: |
| ![Lightning](./screenshots/01-mobile-lightning-reaction.png) | ![Salt Crystal](./screenshots/02-mobile-salt-crystal.png) | ![Aqueous pH](./screenshots/03-mobile-aqueous-ph.png) | ![Energy Diagram](./screenshots/04-mobile-energy-analysis.png) | ![Missions](./screenshots/05-mobile-missions.png) |

## 핵심 기능

1. **🎮 화학 챌린지 아케이드 & 타격감 연출 (v2.5 신규)**
   - **목표 분자 합성 퍼즐 15종 (초급/중급/마스터)**: 프리셋 없이 VSEPR·화학 단서만으로 목표 분자를 합성하고, 남는 원자 없는 화학양론 정확도에 따라 **`★★★ Perfect Yield`** 획득
   - **⏱ 60초 타임어택 합성 러시 & 📅 오늘의 퍼즐(2× XP)**: 연속 합성 성공 시 추가 시간 보너스·최고 점수 갱신 및 일일 연속 스트릭 기록
   - **🔥 연쇄 반응 콤보 & 플로팅 `+XP` 연출**: 다단계 연쇄 산화/합성 성공 시 피치가 상승하는 콤보 사운드, 레벨업 팡파르, 3D 뷰포트 플로팅 XP 팝업
   - **💎 반응 희귀도(`Common`~`Legendary`) & `🔒 ???` 실루엣 도감 + 12종 업적 배지 + 8단계 화학자 랭크**
2. **심플 & 흥미 중심 자유 실험(Sandbox) UX**
   - **자유 실험 36원소 무제한 개방 + 원클릭 `🎲 Surprise Me`**: 제약 없는 자유 실험과 규칙 기반 챌린지 모드를 언제든 즉시 전환
   - **세그먼트 칩(`[− | ×N | +]`) & 실시간 한계 반응물 표시줄**: 분자별 개별 증감·검사 및 화학양론 균형/한계·과잉 상태 즉시 확인
   - **실시간 스마트 조합 힌트**: 원소 및 생성 분자 기반 연쇄 반응 추천 칩을 1-탭으로 실행
3. **Three.js WebGL PBR 3D 스튜디오**
   - 물리 기반 금속/비금속 셰이딩, 3D 불꽃·스파크·기포·앙금·번개 방전 효과(파티클/충격파 풀링 & `prefers-reduced-motion` 지원)
   - **3D 결합 전자 원호 & 활성화 복합체 충돌 연출**: $\sigma$(8자)·$\pi$(이중 아치)·이온(단방향 베지어 전이)·금속 자유전자 바다·VSEPR 비공유 전자쌍(`H₂O`, `NH₃`, `SF₄`, `XeF₄`, `XeF₂` 등) + 반응물 수렴·생성물 전개 애니메이션
   - **4가지 표현 모드**: 공-막대(Ball & Stick) / 공간채움(Space-Fill) / 전자궤도(Orbitals) / 정전기 전하분포(ESP)
   - **확장된 3D 분자 클릭 인스펙터**: 분자량(`g/mol`), 결합각(`°`), 결합 길이(`pm`), 극성 여부, **VSEPR 기호(`AXₙEₘ`)** 및 **부분 전하($\delta^+/\delta^-$)** 배지
4. **수용액 pH · 산-염기 중화 · 앙금 침전 & 에너지 다이어그램**
   - 투명 유리 비커, 실시간 **pH(0~14)**, **BTB / 페놀프탈레인** 지시약 색상 변화, 활성화 에너지($E_a$)·엔탈피($\Delta H$) 비교 그래프
   - Lv.1~3 가이드 퀘스트(**`🧪 Load Setup`**) 및 발견 도감(**`▶ 3D Replay`**), `localStorage` 자동 저장, 원클릭 `한글 / EN` 전환

## 개발 · 테스트 · 배포

```bash
npm install
npm run dev          # Vite 개발 서버
npm run typecheck    # TypeScript 정적 검사
npm test             # Vitest 화학 엔진 단위 테스트
npm run build        # 프로덕션 웹 번들 생성 (dist/)
npm run preview      # 프로덕션 빌드 로컬 미리보기
```
