# Icon Design Guide

> **Source:** [Figma — For Work 02_Icon_AX과제 / Weekly Meeting](https://www.figma.com/design/LCdMM1QXyeN8s7ORwwExMg/-For-Work--02_Icon_AX%EA%B3%BC%EC%A0%9C?node-id=477-13)
> **사용 대상:** Gemini, ChatGPT 등 이미지 생성 AI + 후가공 디자이너
> **목적:** 검정 외곽선(3px)이 적용된 미니멀 아이콘을 일관된 스타일로 받아오기 위한 가이드
> **결과물:** 같은 오브젝트에 대한 **2D 평면 + 2.5D 입체 한 쌍 (Pair)**
> **최종 업데이트:** 2026-04-30 (§12 추가: Figma `Ref. (2)` 페이지 `node 625:1045` 25개 2.5D 아이콘 기반 Style Reference Lock)

---

## 0. 디자인 철학 (Design Philosophy)

전체 아이콘 제작은 다음 3단계 로드맵을 따른다.

### Step 1. 평면 아이콘 제작 — 기본 형태 및 컬러 정의

**형태 및 라운딩**
- 모든 선이 만나는 뾰족한 모서리나 90도로 각진 부분은 부드럽게 라운딩 처리
- 면(Fill) 중심의 미니멀한 스타일

**컬러 시스템**
- Mint, Gray, Basic 3종으로 구성 (헥사코드는 §2 참고)
- Primary는 범용성과 브랜드 아이덴티티를 위해 **민트**를 주력으로 사용
- 각 컬러는 3단계 명도로 구성 (Light / Medium / Dark)

**명암 규칙**
- 단색(Solid) 처리 원칙
- **65 : 25 : 10 비율**의 3단계 명암 적용
- 그라데이션은 원칙적으로 사용하지 않음 (특수 상황에서만 제한적 허용)

### Step 2. 디테일업 작업 — 2.5D 입체화 및 스타일링

**시점 및 입체감**
- 사실적인 3D가 아닌, 평면과 입체의 중간인 **'반입체(Semi-3D)' 스타일** 지향
- ⚠️ **2.5D는 2D를 회전시킨 것이 아니라, 2D 정면 형태를 유지한 채로 두께만 뒤로 추가**한 것 (§4 참고)

**스트로크 설정**
- Black (#000000), 520×520px 대지 기준 **3px 균일 두께**

**측면 Depth 및 엣지 표현**
- 입체 두께(Depth)는 약 65px (전체 대비 8~12%)
- White Edge: 볼록·둥근 하이라이트 / Black Edge: 오목·둥근 그림자
- 블랙 영역은 어두운 그림자로 간주, 주로 **하단**에 배치

### Step 3. 최종 결과물 요구 사양

- 모든 아이콘은 **Vector** 데이터로 제작 — 확대/축소 자유
- **Figma 호환** — 직접 임포트 가능
- 레이어는 **Stroke / Fill / Depth가 명확히 분리** — 컬러·두께 후가공 용이

---

## 1. 공통 사양 (Common Specifications)

| 항목 | 값 |
|------|------|
| 캔버스 크기 | 정사각형 비율 (1:1), 고해상도 (1024×1024 이상 권장) |
| 배경 | 순수 흰색 (#FFFFFF) 또는 투명 |
| **외곽선 (Stroke)** | **✅ 검정(#000000), 3px 균일 두께 — 모든 면과 디테일에 일괄 적용** |
| 그림자/그라데이션 | **❌ 없음** — 단색(Solid Color)만 사용 |
| 텍스처/노이즈 | **❌ 없음** — 깨끗한 벡터 느낌의 평면 컬러 |
| 스타일 무드 | 미니멀, 단정, 친근, 모던 |

### 1.1 Stroke 규칙 (중요)

- **모든 외곽선과 내부 디테일 라인은 검정(#000000) 3px 균일 두께**로 처리
- 메인 실루엣, 면 구분선, 내부 디테일 등 두께를 차별화하지 않고 **단일 두께 통일**
- 선이 겹치거나 두꺼워 보이는 부분 없이 깨끗하게 그린다
- 모든 선의 끝부분은 둥글게(round cap) 마감

---

## 2. 컬러 팔레트 (Color Palette)

다음 컬러만 사용한다. 다른 컬러는 도입하지 않는다.

### 🌿 Mint (Primary — 메인 컬러)

| 단계 | HEX | 용도 |
|------|------|------|
| Mint Lightest | `#C3F4F2` | 가장 밝은 면 / 빛 받는 영역 |
| Mint Light | `#A9EFED` | 보조 밝은 면 |
| Mint Medium | `#7EE7E4` | 중간 톤 / 보조 면 |
| **Mint Primary** ⭐ | `#28D7D2` | **메인 면 (가장 많이 사용)** |
| Mint Dark | `#1C9793` | 그림자 / 깊이 표현 |

### ⚫ Basic (Mono)

| 컬러 | HEX | 용도 |
|------|------|------|
| White | `#FFFFFF` | 하이라이트 / 배경 |
| Black | `#000000` | 그림자 / 진한 영역 (제한적 사용) |

> ⚠️ 위 팔레트 외 컬러(빨강, 노랑, 보라 등)는 **절대 사용하지 않는다.**

### 명암 비율 (Color Ratio)

전체 면적 기준 **65 : 25 : 10** 비율로 명도를 분배한다:
- **65%** — Mint Primary (`#28D7D2`) 메인 면
- **25%** — 보조 면 (Mint Light/Lightest 또는 Mint Dark)
- **10%** — 강조 / 포인트 (가장 어두운 영역 또는 가장 밝은 영역)

---

## 3. 형태 규칙 (Shape Rules)

- 모든 모서리와 꼭짓점은 **부드럽게 라운딩** 처리. 90도 각진 모서리, 뾰족한 끝부분 금지
- 형태는 **단순화/미니멀**하게 표현. 불필요한 디테일·장식·패턴 없음
- 면(Fill) 중심 구성 — 선이나 윤곽으로 형태를 만들지 않는다
- 형태의 본질만 남기고 부수적인 요소는 생략 (예: 노트북 → 디스플레이 + 베이스만, 키보드 키 하나하나는 X)

---

## 4. 2D ↔ 2.5D 페어 일관성 원칙 (가장 중요)

같은 오브젝트의 2D 버전과 2.5D 버전은 **반드시 동일한 형태**여야 한다. 두 버전이 서로 다른 디자인의 아이콘처럼 보이면 안 된다.

### 4.1 핵심 원칙: "회전이 아니라 두께 추가"

> **2.5D는 2D를 회전시킨 것이 아니다.**
> **2D 형태를 그대로 유지한 채로 두께(Depth)만 뒤로 밀려난 것이다.**

```
[잘못된 접근 ❌]                [올바른 접근 ✅]
2D 노트북                       2D 노트북
  ↓ (회전, 시점 변경)            ↓ (정면 유지, 두께만 추가)
완전히 다른 각도의               같은 정면 + 측면 두께만
3D 노트북 모델링                 살짝 보이는 형태
```

### 4.2 페어 생성 체크 항목

2D와 2.5D 두 이미지를 비교했을 때 다음이 모두 일치해야 한다:

- [ ] **실루엣** — 정면에서 본 외곽선 모양이 동일
- [ ] **비율** — 가로/세로 비율, 각 부분의 상대적 크기가 동일
- [ ] **디테일 위치** — 화면 안의 요소, 버튼, 점 등의 위치가 동일
- [ ] **컬러 분포** — 메인 면 컬러, 강조 영역의 컬러가 동일
- [ ] **시점 기준** — 2D는 정면, 2.5D도 **거의 정면(아주 살짝 회전)**

### 4.3 2.5D 각도 제한

- **각도는 매우 절제**한다. 정면에서 살짝 틀어진 정도
- 일반적인 사실적 아이소메트릭(30°)이나 게임 스타일은 너무 과함
- **권장: 정면 기준 5~10° 정도** — 측면이 살짝만 노출
- 2D 실루엣이 거의 그대로 보이면서, 우측면과 윗면(또는 하단면) 끝자락만 살짝 보이는 정도

### 4.4 변환 워크플로우 (이미지 AI 핵심 메시지)

> "Take the 2D flat icon and **add slight thickness/depth behind it without rotating the front face**.
> The front silhouette must remain identical to the 2D version.
> Only the side/top edges should peek out slightly to show the depth."

---

## 5. 2D 평면 아이콘 가이드

### 5.1 시점

- **정면 뷰 (Front View)** — 정확히 정면에서 바라본 평면 형태
- 원근감, 입체감, 그림자 없음
- 깊이(Depth) 표현 없음

### 5.2 구성

- 단색 면들이 평면적으로 조합된 일러스트
- 컬러 단계로 면을 구분 (예: 메인 면 Mint Primary, 강조 영역 Mint Lightest)
- **모든 면 경계와 디테일에 검정 3px 외곽선 포함**
- 단순한 그래픽 심볼 또는 픽토그램 느낌

### 5.3 프롬프트 예시 (English)

```
A minimal 2D flat icon of [OBJECT], strict front view, no perspective, no depth, no rotation.
Black outlines (#000000) with uniform 3px stroke weight on ALL shapes and detail lines.
Solid color fills only — no gradients, no realistic shadows, no textures, no glow.
Color palette strictly limited to:
  mint primary #28D7D2 (main fill, ~65% area),
  #C3F4F2 (lightest highlight), #A9EFED (light), #7EE7E4 (medium),
  #1C9793 (dark mint shadow), white #FFFFFF, black #000000.
All corners and edges softly rounded — no sharp 90° corners.
Simple, clean, minimal, modern, friendly aesthetic.
Centered composition on white background, square 1:1 aspect ratio, high resolution.
```

---

## 6. 2.5D 입체 아이콘 가이드

### 6.1 시점

- **거의 정면 + 매우 약한 입체 표현** — 정면 시점을 유지하면서 측면/윗면이 살짝만 보이는 정도
- **권장 각도: 정면 기준 5~10°만 회전** (사실적 isometric 30°는 과함)
- 사실적인 3D 렌더링이 아닌, **반입체(Semi-3D)** 스타일 지향
- ⚠️ **2D 버전과 정면 실루엣이 동일해야 함** — 회전이 아닌 두께 추가의 개념
- 우측면 + 윗면 또는 우측면 + 하단면이 살짝 보이는 각도

### 6.2 면 구성 (Faces)

| 면 | 컬러 | 역할 |
|-----|---------|------|
| **정면 (Front)** | Mint Primary `#28D7D2` | 메인 면, 가장 넓게 차지 (2D 실루엣과 동일) |
| **윗면 (Top)** | Mint Lightest `#C3F4F2` | 빛 받는 면 (하이라이트), 얇게 보임 |
| **우측면 (Right Side)** | Mint Dark `#1C9793` | 깊이감을 주는 측면, 얇게 보임 |
| **하단 그림자** | Black `#000000` 또는 Mint Dark | 바닥에 떨어지는 그림자 |

각 면 사이의 경계와 외곽선은 모두 **검정 3px 균일 두께**로 처리.

### 6.3 입체 두께 (Depth)

- 깊이는 **얇게** 표현 — 두꺼운 직육면체보다 살짝 떠 있는 듯한 얇은 입체감
- 전체 형태 대비 약 **8~12% 정도의 두께**
- 너무 두꺼우면 사실적 3D처럼 느껴지므로 절제
- 정면을 가리지 않을 만큼 측면이 살짝 노출되는 정도

### 6.4 White Edge / Black Edge

- **White Edge** — 빛 받는 모서리에 살짝 둥근 흰색 하이라이트
- **Black Edge** — 그림자가 지는 모서리에 살짝 둥근 어두움
- **선(Stroke)이 아니라 면(Fill)으로** 구분 (외곽 stroke는 별도로 검정 3px)

### 6.5 블랙 영역의 위치

- 어두운 면(Black 또는 Mint Dark)은 **주로 하단**에 배치하여 그림자처럼 작동
- 위쪽이나 정면 중앙에 검은색을 크게 배치하지 않음

### 6.6 프롬프트 예시 (English)

```
A minimal 2.5D icon of [OBJECT] — almost front view with very slight depth added behind.
This is NOT a rotated 3D model. Keep the front face exactly as it would appear in 2D flat view.
Only add a thin slice of depth peeking out on the right side and top edges (or bottom).
Rotation is minimal — about 5 to 10 degrees from straight-on, NOT a full isometric 30° angle.

Black outlines (#000000) with uniform 3px stroke weight on ALL shapes and detail lines.
Solid color fills only — no gradients, no realistic shadows, no textures, no glow, no 3D rendering.

Face colors:
- Front face: mint primary #28D7D2 (main, ~65% area, identical silhouette to the 2D version)
- Top face (light): #C3F4F2 (lightest, very thin slice)
- Right side face (depth): #1C9793 (dark mint, very thin slice)
- Bottom shadow: black #000000 or #1C9793 (placed only at the bottom)
- Accent details: #A9EFED, #7EE7E4, white #FFFFFF

Color ratio approximately 65% primary mint / 25% secondary / 10% accent.
The depth should feel like the icon is slightly raised off the surface — slim, not chunky.
All corners and edges softly rounded.
Centered composition on white background, square 1:1 aspect ratio, high resolution.
```

---

## 7. 페어 동시 생성 프롬프트 (2D + 2.5D 한 번에)

같은 오브젝트의 2D와 2.5D를 **한 번의 요청**으로 받으면 일관성이 가장 잘 보장된다.

### 7.1 권장 — 1번 프롬프트로 2장 받기

```
Generate two icon images side by side for the same object: [OBJECT].

CRITICAL: Both icons must have IDENTICAL front-view silhouette, proportions,
internal details, and color distribution. The 2.5D version is NOT a rotated 3D model —
it is the same 2D icon with thin depth added behind it.

Image 1 (2D flat version):
- Strict front view, no perspective, no depth.
- Black outlines (#000000), uniform 3px stroke on all lines.
- Solid color fills, no gradients, no shadows.

Image 2 (2.5D version):
- Same front-view silhouette as Image 1 — do not rotate the front face.
- Add only 5–10° of perceived depth, with thin top edge and right side edge peeking out.
- Same outlines (black 3px), same fills.
- Top face: #C3F4F2 (lightest). Right side: #1C9793 (dark mint). Bottom shadow: #000000.

Shared color palette (both images):
mint primary #28D7D2 (main, ~65%), #C3F4F2 (lightest), #A9EFED (light), #7EE7E4 (medium),
#1C9793 (dark mint), white #FFFFFF, black #000000.

Style: minimal, clean, modern, friendly. All corners softly rounded.
Both images on white backgrounds, square 1:1 each, high resolution.
```

### 7.2 분리 생성 시 주의사항

2장을 따로 요청해야 한다면:

1. **2D 먼저 생성** → 만족스러운 결과 확보
2. **2.5D 요청 시 2D 이미지를 첨부**하고 다음과 같이 지시:

   > "Take this exact 2D icon and add slight depth behind it — about 5–10° of perceived rotation, with thin top edge and right side edge visible. Do NOT change the front face silhouette, proportions, or internal details. The 2.5D version must look like the same icon with depth added, not a different drawing."

---

## 8. 절대 피해야 할 요소 (Things to Avoid)

| ❌ 금지 항목 | 이유 |
|------------|------|
| Stroke 두께 불균일 | 모든 선은 검정 3px 단일 두께로 통일 |
| 그라데이션 (Gradient) | 단색 처리 원칙 |
| 드롭 섀도우 / 블러 / 글로우 | 깨끗한 면 구성 유지 |
| 텍스처 / 노이즈 / 패턴 | 평면 단색 유지 |
| 사실적 3D 렌더링 | 반입체 스타일 지향 |
| **2.5D에서 정면을 회전시킴** | **2.5D는 정면 유지 + 두께만 추가** |
| **사실적 isometric 30° 각도** | **정면 기준 5~10°만 회전** |
| **2D와 2.5D가 다른 형태** | **반드시 동일한 실루엣/비율/디테일** |
| 팔레트 외 컬러 사용 | Mint 팔레트 일관성 유지 |
| 90도 각진 모서리 | 모든 모서리 라운딩 |
| 복잡한 디테일 / 장식 | 미니멀 원칙 |
| 텍스트 / 글자 / 숫자 | 픽토그램 형태로만 표현 |
| 사람 얼굴 / 사실적 묘사 | 심볼화된 형태로만 |

---

## 9. 체크리스트 (생성된 이미지 검수)

받은 이미지가 다음을 모두 충족하는지 확인:

### 공통

- [ ] 검정(#000000) 외곽선이 **모든 라인에 균일한 3px 두께**로 적용됨
- [ ] Mint 팔레트(`#28D7D2`, `#C3F4F2`, `#A9EFED`, `#7EE7E4`, `#1C9793`)만 사용
- [ ] 그라데이션 없음, 모두 단색
- [ ] 배경 흰색 또는 투명
- [ ] 모든 모서리 라운딩 처리
- [ ] 형태가 미니멀하고 단순
- [ ] 사실적 3D 렌더링이 아님
- [ ] 팔레트 외 컬러 없음
- [ ] 텍스트/숫자 없음

### 2D ↔ 2.5D 페어 검수 (가장 중요)

- [ ] 2D와 2.5D의 **정면 실루엣이 동일**
- [ ] 두 버전의 **비율과 크기 분포가 동일**
- [ ] 두 버전의 **내부 디테일 위치가 동일**
- [ ] 두 버전이 **같은 컬러 분포**를 가짐
- [ ] 2.5D가 2D를 회전한 것이 아니라 **두께만 추가된 형태**임이 명확

### 2.5D 전용

- [ ] 회전 각도가 정면에서 5~10° 정도로 **절제됨** (사실적 isometric 아님)
- [ ] 면 구분이 명확 (정면 / 윗면 / 우측면 / 하단 그림자)
- [ ] Depth가 얇게 표현됨 (전체 대비 8~12%)
- [ ] 검은색이 하단에만 배치됨

---

## 10. 후가공 단계 안내

받은 이미지는 다음 단계로 후가공된다:

1. Figma로 가져와 **벡터화** (Trace 또는 수작업 변환)
2. **레이어 분리** — Fill / Stroke / Depth 별 분리하여 컬러·두께 후가공 용이하게
3. **Stroke 정리** — 이미지에 이미 포함된 3px 외곽선을 벡터 stroke로 변환, 중첩 제거
4. **디테일 보정** — White Edge / Black Edge 등 미세 디테일 추가, 컬러 미세 조정

> 따라서 이미지 AI는 위 후가공이 잘 적용될 수 있도록, **균일한 3px 검정 외곽선**, **깨끗하고 명확한 면 구분**, **단순한 형태**, **2D ↔ 2.5D 페어 일관성**을 우선시해야 한다.

---

## 11. 아이콘 카테고리 분류 (Taxonomy)

Figma 원본의 Step 02에서 정의된 **15개 카테고리**. 신규 아이콘 제작 시 카테고리에 맞춰 분류하고, 각 카테고리 내에서 일관된 톤을 유지한다.

| 카테고리 | 영문 | 예시 / 설명 |
|---------|------|----|
| 도구 | `tool` | 망치, 펜, 가위 등 작업 도구 |
| 파일 | `file` | 문서, 폴더 |
| 장식 | `deco` | 별, 스파클, 하트 등 장식 요소 |
| 프로그램 | `Program` | 앱·프로그램 심볼 |
| 디바이스 | `device` | 노트북, 폰, 태블릿 |
| 프로모션 | `Promotion` | 쿠폰, 배지, 할인, 선물 |
| 라이프스타일 | `lifestyle` | 일상·생활 관련 |
| 교육 | `education` | 책, 모자, 학습 도구 |
| 시간 | `time` | 시계, 캘린더 |
| 시스템 | `system` | 설정, 톱니바퀴, 시스템 동작 |
| 커뮤니케이션 | `communication` | 메시지, 전화, 메일 |
| 도형 | `shape` | 기본 도형, 형태 (가장 큰 카테고리) |
| 그래프 | `graph` | 차트, 통계 |
| 알림 | `notice` | 알림, 경고, 정보 |
| 목표 | `goal` | 타겟, 깃발, 목표점 |

각 카테고리는 Figma 원본에서 **신규제작 / 2D / 2.5D** 3가지 포맷 컬럼으로 관리되고 있다.

---

## 12. 레퍼런스 스타일 매칭 (Style Reference Lock)

> **Reference set:** [Figma node `625:1045` — `ㄴ Ref. (2)` 페이지](https://www.figma.com/design/LCdMM1QXyeN8s7ORwwExMg/-For-Work--02_Icon_AX%EA%B3%BC%EC%A0%9C?node-id=625-1045) — 25개 2.5D 아이콘 (lifestyle / education / communication 카테고리)
> 본 섹션은 레퍼런스 세트와 시각적으로 일치하는 결과를 얻기 위해 §0~§11의 일반 규칙 위에 **추가로 강제되는 사항**들을 정리한다.

### 12.1 "Floating Slab" 형태감 (가장 중요)

레퍼런스의 모든 아이콘은 **얇은 슬랩(slab)이 약간 떠 있는 듯한** 시각적 인상을 공유한다. 다음 3요소의 조합으로 만들어진다:

1. **얇은 정면 슬랩** — 두께(Depth)는 8~12%, 두꺼운 박스가 되지 않도록 절제
2. **상단 highlight strip** — 정면 윗쪽 가장자리에 매우 얇은 (icon 높이의 5~8%) 가장 밝은 mint(`#C3F4F2`) **띠**
3. **하단 floating shadow** — 정면 아래에 **분리된 검정 띠**가 그라운드 그림자처럼 작동

> 이 3요소가 모두 있어야 "floating slab" 효과 완성. 하나라도 빠지면 평면처럼 보이거나 무거워 보임.

### 12.2 면 면적·두께 비율 (Face Proportion)

레퍼런스 1장 기준 면적/두께 비율:

| 면 | 권장 비율 |
|---|---|
| **정면 (Front)** | 보이는 면적의 ~75% |
| **우측면 (Right depth)** | 매우 얇음 — 아이콘 폭의 **5~8%** |
| **윗면 (Top highlight)** | 매우 얇음 — 아이콘 높이의 **5~8%** |
| **하단 floating shadow** | 분리된 띠, 아이콘 높이의 **6~10%** |

⚠️ 우측면/윗면이 **8%를 넘으면 isometric 박스**처럼 느껴져 "회전이 아닌 두께 추가" 원칙(§4.1)을 위반한다.

### 12.3 단일 광원·단일 깊이 방향 (Set-wide Lock)

레퍼런스 세트 전체가 **단일 광원·단일 깊이 방향**을 공유한다:

- **광원 (Light Source):** 좌상단 / Upper-left
- **깊이 노출:** 우측면 + 하단으로만
- **윗면 highlight:** 정면의 **위쪽 가장자리에 가로 띠** (전체 윗면이 아닌 strip 형태)
- **하단 floating shadow:** 약간 우측으로 오프셋된 띠

> 한 세트의 아이콘들은 반드시 같은 광원/깊이 방향을 공유해야 한다. 일부만 좌측 그림자, 일부만 우측 그림자라면 세트 일관성이 깨진다.

### 12.4 내부 디테일 처리 (Inner Detail)

내부 디테일(카메라 렌즈, 지갑 단추, 호박 눈, 책 표지, 별 모양 등)은 다음 규칙으로 처리:

- **단색 면(Solid Fill)으로만 구성** — 정면 면 위에 단색 도형으로 배치
- **컬러 선택:** Mint Dark(`#1C9793`) 또는 White(`#FFFFFF`)로 대비 — 다른 mint 단계는 디테일에 잘 안 어울림
- **갯수 제한:** 한 아이콘 당 핵심 디테일 **1~3개**. 4개 이상이면 미니멀 원칙 위반
- **둥근 형태:** 디테일도 부드러운 라운딩 적용

⚠️ **내부 디테일에 별도의 검정 stroke를 두르지 않는다.** 외곽선은 main silhouette + 면 경계에만 적용. (단, 디테일이 **면 경계 역할도 겸하는 경우**(예: 카메라 렌즈 큰 원)는 stroke 허용)

### 12.5 Canvas 패딩과 Safe Area

아이콘은 캔버스를 가득 채우지 않는다:

- **권장 사용 영역:** 캔버스의 **70~80%**
- **여백 (Padding):** 각 변에서 10~15%
- **하단 floating shadow까지 포함**해서 위 영역 안에 들어와야 함
- 정사각형(1:1) 캔버스에서 시각적 중심이 **살짝 위로** 가도록 (하단 그림자 공간 확보)

### 12.6 무드 정의: "Friendly Chubby Pictogram"

단순 "minimal"이라는 표현으로는 다른 결과가 나올 수 있어 더 구체적으로 정의한다:

- **친근하고 살짝 통통한(slightly chubby)** 비례 — 가늘고 날카로운 라인 아이콘 ❌
- 사물의 본질은 유지하되 **약간 양식화** (예: 연필이 실제보다 짧고 굵음, 헤드폰 컵이 실제보다 큼)
- 둥글둥글하지만 **귀엽거나 만화적(cute / cartoony)으로 가지 않음** — 디자인 시스템용 픽토그램 톤 유지
- 권장 키워드: `friendly, soft, slightly stylized, professional pictogram`
- 비추천 키워드: `thin, sharp, minimalist line, kawaii, cute mascot, illustration`

### 12.7 권장 프롬프트 추가 문구 (English)

[`src/ui.tsx`](../src/ui.tsx)의 `PROMPT_2D` / `PROMPT_2_5D_FROM_2D`에 다음을 추가하면 레퍼런스 매칭률이 올라간다:

```text
Style anchor — match this reference aesthetic exactly:
- Floating slab feel: thin front face + thin top highlight strip + a SEPARATE bottom shadow strip (creates floating illusion)
- Slim depth: right side face and top highlight strip both only 5-8% of icon dimensions — never thick boxes
- Single light source from upper-left; depth visible only on right and bottom
- Inner details (buttons, lenses, faces, etc.) are solid-fill shapes in #1C9793 or #FFFFFF — NO additional black strokes around them
- Icon fills 70-80% of canvas with padding around edges; reserve bottom space for the floating shadow
- Friendly, slightly chubby pictogram proportions — not thin/sharp, not kawaii/cartoonish, professional design-system tone
```

### 12.8 검수 체크리스트 (Reference-Locked)

기존 §9 체크리스트에 더해 다음을 모두 충족해야 레퍼런스 세트와 어우러진다:

- [ ] **Floating shadow** — 정면 아래 분리된 검정 띠가 보이는가?
- [ ] **Top highlight strip** — 정면 위쪽 가장자리에 얇은 lightest mint 띠가 있는가? (전체 윗면이 아니라 strip 형태)
- [ ] **Depth direction** — 우측 + 하단 (좌측이나 상단이 아님)?
- [ ] **Single light source** — 모든 면 음영이 좌상단 광원과 일치하는가?
- [ ] **Inner detail no extra stroke** — 내부 디테일에 별도 검정 외곽선이 없는가?
- [ ] **Canvas padding** — 캔버스의 70~80%만 사용, 가장자리 여백이 있는가?
- [ ] **Slab not box** — 입체가 얇은 슬랩 느낌인가? (두꺼운 박스면 NG)
- [ ] **Friendly chubby** — 비례가 친근하고 약간 통통한가? (가늘거나 만화적이면 NG)
- [ ] **Inner detail count ≤3** — 한 아이콘 당 핵심 디테일이 3개 이하인가?

---

## 13. 참고 자료

- **Figma 원본:** [For Work 02_Icon_AX과제 / Weekly Meeting 페이지](https://www.figma.com/design/LCdMM1QXyeN8s7ORwwExMg/-For-Work--02_Icon_AX%EA%B3%BC%EC%A0%9C?node-id=477-13) — 디자인 룰 ver3 (§0~§11 출처)
- **Figma 레퍼런스 세트 (스타일 락):** [`Ref. (2)` 페이지 — 25 icons](https://www.figma.com/design/LCdMM1QXyeN8s7ORwwExMg/-For-Work--02_Icon_AX%EA%B3%BC%EC%A0%9C?node-id=625-1045) — §12 출처
- **참조 SVG 샘플:** `docs/reference/` (17종)
- **AI 프롬프트 전략:** `docs/PROMPT_STRATEGY.md`
- **프로젝트 요구사항:** `docs/REQUIREMENTS.md`

> 이 문서는 Figma 원본의 변경 사항을 반영해 갱신한다. 최신 디자인 가이드는 **항상 Figma 원본을 우선시**하며, 본 문서는 코드/AI 프롬프트와의 동기화를 위한 미러본이다.
