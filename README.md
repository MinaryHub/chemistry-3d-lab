# 3D 원소 조합 화학 반응실 v2.1 (Chemistry 3D Lab)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMinaryHub%2Fchemistry-3d-lab)

![Chemistry 3D Lab Feature Graphic](./screenshots/feature-graphic-1024x500.png)

WebGL(Three.js) PBR 3D 렌더링 엔진 기반으로 **36종의 화학 원소**를 자유롭게 조합하고, 온도·고압·촉매·전기 방전·수용액(pH/지시약) 조건을 조절해 **실제 화학 반응과 3D 분자 구조·결정 격자**를 관찰할 수 있는 상용 수준의 멀티플랫폼 화학 시뮬레이터입니다.

## 스크린샷 (Screenshots)

| 번개 산화 (N₂+O₂) | 3D 소금 결정 (NaCl) | 수용액 pH · 황금비 앙금 | 에너지 다이어그램 | 교과 미션 & 도감 |
| :---: | :---: | :---: | :---: | :---: |
| ![Lightning](./screenshots/01-mobile-lightning-reaction.png) | ![Salt Crystal](./screenshots/02-mobile-salt-crystal.png) | ![Aqueous pH](./screenshots/03-mobile-aqueous-ph.png) | ![Energy Diagram](./screenshots/04-mobile-energy-analysis.png) | ![Missions](./screenshots/05-mobile-missions.png) |

## 다운로드 (GitHub Releases)

[Releases](https://github.com/MinaryHub/chemistry-3d-lab/releases) 페이지에서 100% 오프라인 실행 가능한 OS별 설치/실행 파일을 다운로드할 수 있습니다.

- **Windows**: `portable.exe` (무설치) / `nsis.exe` (설치 마법사)
- **Linux**: `.AppImage` / `.deb` (Ubuntu/Debian)
- **macOS**: `arm64.dmg` (Apple Silicon) / `x64.dmg` (Intel)
- **Android**: `.apk` (직접 설치) / `.aab` (Google Play 스토어 번들)

## v2.0 핵심 기능

1. **Three.js WebGL PBR 3D 스튜디오**
   - 물리 기반 금속/비금속 셰이딩, 실시간 그림자, 3D 볼류메트릭 불꽃·스파크·기포·앙금·번개 방전
   - **4가지 표현 모드**: 공-막대(Ball & Stick) / 공간채움(Space-Fill) / 전자궤도(Orbitals) / **정전기 전하분포(ESP)**
   - **3D 분자 클릭 인스펙터**: 3D 분자를 클릭해 분자량(`g/mol`), 결합각(`°`), 결합 길이(`pm`), 극성 여부 즉시 측정
   - **시간 배속 제어 (`⏸ / 0.25x 슬로모션 / 1x / 2x`)** & **고해상도 PNG 스냅샷 캡처**
2. **수용액 pH · 산-염기 중화 · 앙금 침전 실험실**
   - `수용액(H₂O)` 모드에서 투명 유리 비커와 실시간 **pH(0~14)** 계측
   - **BTB / 페놀프탈레인** 지시약에 따른 용액 색상 변화
   - 산-염기 중화(`HCl + NaOH → NaCl + H₂O`), 황금비 앙금(`PbI₂↓`), 염화은(`AgCl↓`), 알칼리 금속 폭발(`Cs/K/Na/Li + H₂O`)
3. **실시간 에너지 다이어그램 & 화학 양론**
   - 활성화 에너지($E_a$)와 반응 엔탈피($\Delta H$) 반응 경로 그래프(촉매 ON 시 장벽 하강 비교)
   - 투입 원소 개수 및 한계 반응물(Limiting Reactant) 표시
4. **교육용 미션 12종 · 영구 저장 도감 · 다국어**
   - Lv.1~3 단계별 교과 미션, XP 진행도, 힌트 시스템, `localStorage` 영구 저장
   - **한국어 / English** 즉시 전환 및 Android 햅틱 진동 피드백(`@capacitor/haptics`)

## 개발 · 테스트 · 빌드

```bash
npm install
npm run typecheck    # TypeScript 정적 검사
npm test             # Vitest 화학 엔진 단위 테스트
npm run dev          # Vite 개발 서버
npm run build:web    # 오프라인 웹 번들 (www/)
npm start            # Electron 데스크톱 실행
```

### 상용 코드 서명 Secrets (선택)
- Windows: `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`
- macOS: `MAC_CSC_LINK`, `MAC_CSC_KEY_PASSWORD`
- Android: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`
