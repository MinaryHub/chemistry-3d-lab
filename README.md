# 3D 원소 조합 화학 반응실 (Chemistry 3D Lab)

화학 원소 기호들을 자유롭게 조합하고 온도, 고압·촉매, 전기 방전(점화) 조건을 조절해 실제 화학 반응과 3D 분자 구조·결정 격자를 생생하게 관찰할 수 있는 멀티플랫폼 3D 화학 반응 시뮬레이터입니다.

## 다운로드 (Releases)

[GitHub Releases](https://github.com/knoxxr/chemistry-3d-lab/releases) 페이지에서 OS별 빌드 파일을 바로 다운로드할 수 있습니다 (인터넷 없이 100% 오프라인 실행 지원):

- **Windows (x64)**: `Chemistry-3D-Lab-v1.0.0-Windows-x64.exe` (무설치 포터블 실행 파일)
- **Linux (x64)**: `Chemistry-3D-Lab-v1.0.0-Linux-x64.AppImage` (`chmod +x` 후 실행)
- **macOS (Apple Silicon / Intel)**: `Chemistry-3D-Lab-v1.0.0-macOS-arm64.dmg` / `x64.dmg`
- **Android**: `Chemistry-3D-Lab-v1.0.0-Android.apk`

## 주요 기능

- **20종 핵심 원소 팔레트**: 수소(`H`), 헬륨(`He`), 리튬(`Li`), 탄소(`C`), 질소(`N`), 산소(`O`), 플루오린(`F`), 네온(`Ne`), 나트륨(`Na`), 마그네슘(`Mg`), 알루미늄(`Al`), 규소(`Si`), 인(`P`), 황(`S`), 염소(`Cl`), 칼륨(`K`), 칼슘(`Ca`), 철(`Fe`), 구리(`Cu`), 은(`Ag`)
- **30여 가지 실제 화학 반응 및 연쇄 반응**:
  - **질소 + 산소 (`N₂ + O₂ → 2NO → 2NO₂`)**: 상온 공존 → 고온/전기 방전 플라즈마 산화 → 여분 산소와의 적갈색 이산화질소 2차 산화
  - **수소 + 산소 (`2H₂ + O₂ → 2H₂O`)** 및 알칼리 금속과의 2차 수화 폭발 (`2Na + 2H₂O → 2NaOH + H₂↑`)
  - **나트륨 + 염소 (`2Na + Cl₂ → 2NaCl`)**: 황색 불꽃과 함께 3D 정육면체 이온 결정 격자 조립
  - **불꽃 반응 및 특수 구조**: 마그네슘 백색 섬광(`MgO`), 구리 청록 불꽃(`CuO`/`CuCl₂`), 황 푸른 불꽃(`SO₂`), 철 스파크(`Fe₂O₃`), 정팔면체 `SF₆`, 하버-보슈 암모니아(`NH₃`), 네온 방전 발광(`Ne`), 고온 금속 합금 등
- **실시간 3D 렌더링 & 인터랙션**:
  - 드래그 360° 회전, 스크롤 확대/축소, 자동 회전
  - **공-막대(Ball & Stick)** / **공간 채움(Space-Filling)** / **전자 궤도(Valence Orbitals)** 보기 전환
  - 다크 / 라이트 테마 전환 및 Web Audio API 합성 효과음

## 직접 빌드하기

```bash
npm install
npm start            # 데스크톱 개발 실행
npm run build:win    # Windows (.exe)
npm run build:linux  # Linux (.AppImage)
npm run build:mac    # macOS (.dmg)
```
