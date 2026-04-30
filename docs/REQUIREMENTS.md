# AI Vector Icon Figma Plugin Requirements

## Goal

- Build a Figma plugin that creates Duotone-style (Mint palette + 3px stroke) vector icons using external AI APIs.
- **Workflow:** keyword → 4× 2D 변형 후보 (parallel) → 사용자가 1장 선택 → 그 2D를 컨텍스트로 2.5D 변환 (sequential) → 임포트/다운로드.
- 디자인 규칙은 항상 [`docs/ICON_DESIGN_GUIDE.md`](ICON_DESIGN_GUIDE.md)(Figma 원본 미러)를 따른다.

## Confirmed Requirements

1. Figma 플러그인 형태로 동작.
2. 외부 AI API 기반 벡터 아이콘 생성.
3. **Provider는 Google AI Studio (`gemini-2.5-flash`)로 고정**, API Key는 로컬 파일([`src/local-config.ts`](../src/local-config.ts), gitignored)에 저장 — public GitHub에 노출되지 않음.
4. 결과물은 벡터 데이터로 사용 가능해야 함:
   - SVG 파일 다운로드, 또는
   - Figma 캔버스 직접 임포트.
5. 키워드 1개 입력으로 **4장의 다양한 2D 변형**을 자동 생성.
6. 사용자가 선택한 2D를 기반으로 **2.5D 변환** (정면 유지 + 두께 추가 원칙).
7. UI는 단순화: Provider/API Key/Category 입력 모두 숨김, **keyword + Custom prompt만 노출**.
8. 사용자가 4장 중 1장 선택 시 **grid 사라지고 2.5D 단독 뷰**로 전환 (4장 후보는 "다른 후보로 변경"으로 다시 표시 가능).
9. 본 요구사항 문서는 살아있는(updateable) 마크다운으로 유지.

## Current Implementation Status

- [x] Plugin scaffold (`@create-figma-plugin` 보일러플레이트 기반).
- [x] **Provider 고정**: Google AI Studio (`gemini-2.5-flash`) — UI에서 선택 불가.
- [x] **API Key 분리**: [`src/local-config.ts`](../src/local-config.ts) (gitignored)에서 로드, public 리포에 노출 안 됨.
- [x] **UI 단순화**: Provider/API Key/Category/Endpoint 입력란 모두 제거. keyword + Custom prompt만 노출.
- [x] **4장 2D 병렬 생성** — `Promise.all` + 4종 variation hint로 다양성 확보.
- [x] **2x2 그리드 선택 UI** — 클릭 시 자동 2.5D 변환 트리거.
- [x] **선택 후 grid 숨김** — 4장 후보가 사라지고 변환 중에는 선택한 2D만 표시.
- [x] **2.5D 단독 뷰** — 변환 완료 시 2.5D 1장만 미리보기, import/download.
- [x] **2.5D 순차 변환** — 선택된 2D SVG를 프롬프트 컨텍스트로 전달, "회전이 아니라 두께 추가" 원칙 강제.
- [x] SVG 응답 파싱 (markdown fence 제거 + `<svg>` 추출).
- [x] Figma 캔버스 직접 임포트 (`figma.createNodeFromSvg`).
- [x] SVG 파일 다운로드 (`icon-{keyword}-2.5d.svg`).
- [x] Mint 팔레트 + 3px 외곽선 디자인 시스템 자동 적용.
- [x] Custom prompt 오버라이드 (선택적, 4장 모두에 동일 적용).
- [x] 재시도 흐름 — "다시 생성하기" / "다른 후보로 변경" / "처음부터".
- [x] 버튼 라벨 정리: "2D 생성하기" (이전: "2D 후보 4장 생성").
- [x] 본 요구사항 문서.

## Cost / Performance

- **세션당 API 호출 수:** 약 5회 (4× 2D 변형 + 1× 2.5D 변환)
- **2D 변형 4장은 병렬** → 1장 생성과 거의 동일한 wall-clock 시간
- **2.5D 변환은 순차** → 사용자가 1장을 선택한 후에만 호출

## Important Validation Notes

- ChatGPT / Gemini / Google AI Studio 키 모두 SVG 텍스트를 직접 반환 가능 (프롬프트 엔지니어링 기반).
- Midjourney는 공식 SVG 텍스트 API가 없어 커스텀 엔드포인트/프록시 경유가 필요.
- 프로덕션 품질을 위해 백엔드 프록시 도입을 강하게 권장:
  - API key 보안
  - provider normalization
  - 응답 스키마 검증
  - 요청 로깅 / 재시도 처리

## Next Updates To Track

- [ ] 백엔드 프록시 서비스 추가.
- [ ] SVG 새니타이저/검증기 추가 (스크립트·외부 참조 차단).
- [ ] 변형별 개별 재생성 (특정 1장만 다시 뽑기).
- [ ] 2.5D 결과가 "회전된" 경우 자동 감지 및 재시도 루프.
- [ ] 사용량 미터링 / 에러 분석.
- [ ] 생성 결과 로컬 캐시 (재사용).
