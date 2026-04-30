# Prompt Strategy for AI Icon Generation

> 구현 코드: [`src/ui.tsx`](../src/ui.tsx)
> 디자인 규칙: [`docs/ICON_DESIGN_GUIDE.md`](ICON_DESIGN_GUIDE.md) (Figma 원본 ver3 미러 — canonical source)
> 이 문서는 **플러그인의 프롬프트 운용 전략**을 다룹니다. 디자인 자체의 규칙(팔레트·stroke·페어 일관성)은 ICON_DESIGN_GUIDE를 우선 참고하세요.

---

## 1. 워크플로우

```
[1] 사용자 입력
    keyword (필수) + customPrompt (선택)
    ※ Provider/API Key는 local-config.ts에 사전 설정, UI 미노출
    ※ Category는 현재 UI에서 제거됨
       ↓
[2] "2D 생성하기" 버튼 클릭
    → 4장 병렬 생성 (Promise.all, 4× API call)
    각 변형마다 다른 "variation hint" 적용
       ↓
[3] 2x2 그리드 표시 → 사용자가 1장 클릭
       ↓
[4] 4장 grid 사라지고, 선택한 2D 단독 표시 + 2.5D 변환 (1× API call)
    선택된 2D SVG를 프롬프트에 포함시켜 컨텍스트로 전달
    "회전이 아니라 두께 추가" 원칙 강제
       ↓
[5] 결과: 2.5D 1장만 단독 뷰로 표시
    임포트/다운로드 가능, "다른 후보로 변경"으로 grid 재표시 가능
```

**총 API 호출 수: 5회/세션** (변형 4 + 변환 1).

---

## 2. 프롬프트 템플릿

### 2.1 2D 변형 생성 (PROMPT_2D)

[`src/ui.tsx`](../src/ui.tsx)의 `PROMPT_2D` 상수. 4장 모두 같은 base + 다른 `{VARIATION_HINT}`로 다양성 확보.

```text
A minimal 2D flat icon of {OBJECT}, strict front view, no perspective, no depth, no rotation.
Style variation hint: {VARIATION_HINT}.
Black outlines (#000000) with uniform 3px stroke weight on ALL shapes and detail lines.
Solid color fills only — no gradients, no realistic shadows, no textures, no glow.
Color palette strictly limited to:
  mint primary #28D7D2 (main fill, ~65% area),
  #C3F4F2 (lightest highlight), #A9EFED (light), #7EE7E4 (medium),
  #1C9793 (dark mint shadow), white #FFFFFF, black #000000.
Color ratio approximately 65% primary mint / 25% secondary / 10% accent.
All corners and edges softly rounded — no sharp 90° corners.
Simple, clean, minimal, modern, friendly aesthetic.
Centered composition on white background, square 1:1 aspect ratio.
Return ONLY raw SVG markup with no markdown fences and no commentary.
```

#### {OBJECT} 치환 규칙

현재 구현에서는 keyword만 그대로 `{OBJECT}`에 들어간다 (예: `secure cloud lock`).

> 이전 구현은 카테고리 드롭다운으로 `<keyword> (category: <category>)` 형태도 지원했으나, UI 단순화 과정에서 제거됨. 카테고리 컨텍스트가 필요하면 사용자가 keyword 자체에 포함하거나 Custom prompt로 입력. 카테고리 분류 자체는 ICON_DESIGN_GUIDE §11 참고.

#### {VARIATION_HINT} 4종 (다양성 전략)

[`src/ui.tsx`](../src/ui.tsx)의 `VARIATION_HINTS` 배열:

| # | Hint |
|---|---|
| 1 | `classic balanced composition, frontal symmetry` |
| 2 | `alternative interpretation with a different detail emphasis or accent placement` |
| 3 | `simplified compact silhouette with fewer elements` |
| 4 | `expressive composition with more accent details and visual rhythm` |

> 같은 base prompt에 4종 hint + temperature 0.5를 결합해 명확히 구분되는 4장의 변형을 생성한다. 각 hint는 *디자인 규칙은 유지하되* 형태/디테일/리듬에 차이를 주도록 설계됨.

#### Custom Prompt Override

UI에서 Custom prompt 입력란을 채우면, 4장 모두에 **동일한 사용자 프롬프트**가 사용된다 (variation hint와 base prompt는 무시). 이 경우 4장의 차이는 모델의 비결정성(temperature 0.5)에서만 발생.

---

### 2.2 2.5D 변환 (PROMPT_2_5D_FROM_2D)

[`src/ui.tsx`](../src/ui.tsx)의 `PROMPT_2_5D_FROM_2D` 상수. 사용자가 선택한 2D SVG가 그대로 컨텍스트로 들어간다.

```text
Below is a 2D flat SVG icon. Convert it to a 2.5D version following these rules.

CRITICAL: Keep the front face IDENTICAL to the 2D version — same silhouette,
same proportions, same internal details. Do NOT rotate the front face.
The 2.5D version is the same icon with thin depth added behind it,
NOT a rotated 3D model.

Add only:
- Top face (visible at 5–10° tilt): solid #C3F4F2 (lightest mint), very thin slice
- Right side face (visible at 5–10° tilt): solid #1C9793 (dark mint), very thin slice
- Bottom shadow: solid #000000, only at the very bottom edge

Maintain:
- Black outlines (#000000) with uniform 3px stroke on ALL shapes and detail lines
- Solid color fills only — no gradients, shadows, textures, or glows
- Same Mint palette: #28D7D2, #C3F4F2, #A9EFED, #7EE7E4, #1C9793, plus white/black
- All corners softly rounded
- Centered, white background, square 1:1

Depth thickness 8–12% of overall icon size — slim, not chunky.

Original 2D SVG:
{SVG_2D}

Return ONLY the 2.5D SVG markup with no markdown fences and no commentary.
```

이 프롬프트는 ICON_DESIGN_GUIDE §4.1 "회전이 아니라 두께 추가" 원칙을 강제한다. 단, 모델이 지시를 무시하고 회전된 결과를 반환하는 경우가 가끔 있어, UI에서 "다른 후보로 변경" / 다시 같은 후보 선택으로 재시도 가능.

---

## 3. Provider Configs

현재 구현은 **Google AI Studio (`gemini-2.5-flash`)로 고정**되어 있다. 다른 provider 코드 경로(ChatGPT/Midjourney)는 UI 단순화를 위해 제거됨. 다시 multi-provider로 돌리려면 git history(`522dbfb` 커밋)에서 복원 가능.

| 항목 | 값 |
|---|---|
| Provider | Google AI Studio (locked) |
| Model | `gemini-2.5-flash` |
| Temperature | 0.5 |
| Endpoint | `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=...` |
| API Key 위치 | [`src/local-config.ts`](../src/local-config.ts) (gitignored, 로컬 전용) |

### API Key 관리

- **저장 위치:** `src/local-config.ts`의 `DEFAULT_API_KEY` 상수
- **gitignored:** `.gitignore`에 `/src/local-config.ts` 등재 — public GitHub에 절대 노출되지 않음
- **템플릿:** [`src/local-config.example.ts`](../src/local-config.example.ts) (committed) — 클론 후 복사해서 채워야 함
- **첫 빌드 전 필수:** `cp src/local-config.example.ts src/local-config.ts` 후 키 입력

### Temperature 선택 근거

- **0.2** (이전 값): 결정론적이라 4장이 거의 동일하게 나옴 → 다양성 부족
- **0.5** (현재): 디자인 규칙(팔레트·stroke·라운딩)은 유지하면서 형태에 변화 발생 → 적정
- **0.7+**: 다양성은 좋으나 팔레트 위반·외곽선 누락 등 규칙 이탈 빈도 증가 → 비추천

### Model 선택 근거

- `gemini-2.5-flash`: 2025-09에 1.5-flash deprecated 후 채택. 무료 티어 풍부, SVG 출력 안정적, `temperature` 파라미터 지원

---

## 4. SVG 추출 (extractSvg)

[`src/ui.tsx`](../src/ui.tsx)의 `extractSvg(raw: string): string`.

```typescript
function extractSvg(raw: string): string {
  const fenced = raw.match(/```(?:svg)?\s*([\s\S]*?)```/i)
  const body = fenced?.[1] ?? raw
  const svgMatch = body.match(/<svg[\s\S]*<\/svg>/i)
  return svgMatch?.[0]?.trim() ?? ''
}
```

처리 순서:
1. 마크다운 코드 fence(```svg ... ```)가 있으면 내용만 추출.
2. `<svg>...</svg>` 블록 매칭.
3. 잘라내고 trim.
4. 매칭 실패 시 빈 문자열 반환.

**프롬프트에 "Return ONLY raw SVG"라고 명시했음에도** 모델이 fence를 붙여 반환하는 경우가 있어 양쪽 모두 대응.

---

## 5. 실패 모드 / 복구

| 증상 | 원인 | 복구 |
|---|---|---|
| `Gemini API error: 404` | 사용 모델 deprecated | `gemini-2.5-flash` 등 현재 활성 모델로 교체 |
| `OpenAI API error: 401` | API key 무효 / 만료 | 키 재발급 후 재입력 |
| `OpenAI API error: 429` | Rate limit | 잠시 후 재시도, 또는 결제 한도 확인 |
| 4장 모두 실패 | 인증/네트워크 공통 문제 | 첫 에러 메시지를 status에 표시. 재시도 |
| 1~3장만 실패 | 모델이 SVG가 아닌 텍스트 반환 | 자동 필터됨, 성공한 변형만 그리드에 표시 |
| 2.5D 변환 실패 | 모델이 SVG 미반환 / 잘못된 형식 | "다른 후보로 변경" 또는 같은 후보 다시 클릭 |
| 2.5D가 회전된 결과 | 모델이 "no rotation" 지시 무시 | 같은 후보 다시 변환 시도 (비결정성으로 다른 결과 가능) |
| 팔레트 외 컬러 사용 | 모델 한계 | 재생성. 빈도 높으면 temperature 낮추거나 프롬프트 강화 |

---

## 6. 향후 개선

- [ ] 변형별 개별 재생성 (특정 1장만 다시 뽑기, 나머지 3장은 유지)
- [ ] 2.5D 결과 후처리 검증 (정면 회전 여부 자동 감지)
- [ ] 프롬프트 버전 태깅 — 변경 시 effect 측정
- [ ] Few-shot prompting — `docs/reference/`의 17개 SVG 샘플을 예시로 포함
- [ ] 백엔드 프록시 도입 후 더 큰 모델(예: `gpt-5`, `gemini-2.5-pro`) 옵션 추가
