# Chemistry 3D Reaction Lab v2.4 (3D 원소 조합 화학 반응실)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMinaryHub%2Fchemistry-3d-lab)

![Chemistry 3D Lab Feature Graphic](./screenshots/feature-graphic-1024x500.png)

WebGL(Three.js) PBR 3D 렌더링 엔진 기반의 웹 전용 화학 시뮬레이터입니다. **36종의 화학 원소**를 조합하고 온도·수용액(pH/지시약)·촉매·전기 스파크 조건을 조절해 **75+ 실제 화학 반응과 3D 분자 구조·결정 격자**를 브라우저(데스크톱 & 모바일)에서 바로 체험할 수 있습니다. (기본 언어: English / 원클릭 `한글 ↔ EN` 전환)

## 스크린샷 (Screenshots)

| 번개 산화 (N₂+O₂) | 3D 소금 결정 (NaCl) | 수용액 pH · 황금비 앙금 | 에너지 다이어그램 | 교과 미션 & 도감 |
| :---: | :---: | :---: | :---: | :---: |
| ![Lightning](./screenshots/01-mobile-lightning-reaction.png) | ![Salt Crystal](./screenshots/02-mobile-salt-crystal.png) | ![Aqueous pH](./screenshots/03-mobile-aqueous-ph.png) | ![Energy Diagram](./screenshots/04-mobile-energy-analysis.png) | ![Missions](./screenshots/05-mobile-missions.png) |

## 핵심 기능

1. **심플 & 흥미 중심 인터랙티브 UX (v2.4)**
   - **원클릭 `🎲 Surprise Me`**: 랜덤 대표 반응을 즉시 시연해 첫 화면부터 바로 실험 체험
   - **세그먼트 칩(`[− | ×N | +]`) & 실시간 한계 반응물 표시줄**: 분자별 개별 증감·검사 및 화학양론 균형/한계·과잉 상태 즉시 확인
   - **실시간 스마트 조합 힌트**: 원소 및 생성 분자 기반 연쇄 반응 추천 칩을 1-탭으로 실행
   - **단계적 원소 선택**: 핵심 12종 스타터 원소 우선 노출 + 필요 시 전체 36종 원소 확장/검색
   - **직관적 3탭 구성**: `🧪 Mix` · `💡 Story` · `🏆 Quests`(화학자 랭크·XP·도감·2단계 안전 초기화)
2. **Three.js WebGL PBR 3D 스튜디오**
   - 물리 기반 금속/비금속 셰이딩, 3D 불꽃·스파크·기포·앙금·번개 방전 효과(파티클/충격파 풀링 & `prefers-reduced-motion` 지원)
   - **3D 결합 전자 원호 & 활성화 복합체 충돌 연출**: $\sigma$(8자)·$\pi$(이중 아치)·이온(단방향 베지어 전이)·금속 자유전자 바다·VSEPR 비공유 전자쌍(`H₂O`, `NH₃`, `SF₄`, `XeF₄`, `XeF₂` 등) + 반응물 수렴·생성물 전개 애니메이션
   - **4가지 표현 모드**: 공-막대(Ball & Stick) / 공간채움(Space-Fill) / 전자궤도(Orbitals) / 정전기 전하분포(ESP)
   - **확장된 3D 분자 클릭 인스펙터**: 분자량(`g/mol`), 결합각(`°`), 결합 길이(`pm`), 극성 여부, **VSEPR 기호(`AXₙEₘ`)** 및 **부분 전하($\delta^+/\delta^-$)** 배지
   - **시간 배속 (`⏸ / 0.25x / 1x / 2x`)** & **PNG 스냅샷 캡처**
3. **수용액 pH · 산-염기 중화 · 앙금 침전 & 에너지 다이어그램**
   - 투명 유리 비커, 실시간 **pH(0~14)**, **BTB / 페놀프탈레인** 지시약 색상 변화
   - 활성화 에너지($E_a$) 및 반응 엔탈피($\Delta H$) 반응 경로 그래프(촉매 장벽 하강 비교)
4. **교육용 퀘스트 12종 · 3D 재현 도감 · English / 한국어**
   - Lv.1~3 단계별 퀘스트(**`🧪 Load Setup`** 원클릭 세팅) 및 발견 도감(**`▶ 3D Replay`** 다단계 반응 재현)
   - `localStorage` 자동 저장, English 기본 + 헤더 원클릭 `한글 / EN` 전환 (`?lang=ko` / `?lang=en` 지원)

## 개발 · 테스트 · 배포

```bash
npm install
npm run dev          # Vite 개발 서버
npm run typecheck    # TypeScript 정적 검사
npm test             # Vitest 화학 엔진 단위 테스트
npm run build        # 프로덕션 웹 번들 생성 (dist/)
npm run preview      # 프로덕션 빌드 로컬 미리보기
```
