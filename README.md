# Duotone Figma Plugin Boilerplate

듀오톤 사내 표준 피그마 플러그인 보일러플레이트입니다.  
새 플러그인을 시작할 때 이 저장소를 복사해 사용하세요.

260426 한대진 ver 1.0

---

## 기술 스택

| 항목 | 선택 | 이유 |
|---|---|---|
| 빌드 도구 | `@create-figma-plugin/build` (esbuild 기반) | 공식 커뮤니티 표준, 번들 최적화 |
| 언어 | TypeScript | 타입 안전성, Figma API 자동완성 |
| UI 프레임워크 | Preact + `@create-figma-plugin/ui` | Figma 네이티브 UI 컴포넌트 제공 |
| 린터 | ESLint + TypeScript ESLint | 코드 품질 |
| 포매터 | Prettier | 코드 스타일 일관성 |

---

## 새 플러그인 시작하기

### 1. 저장소 복제

```bash
1. npx degit handj-dt/duotone-figma-plugin-boilerplate 프로젝트명
--> 뒤쪽 프로젝트명은 실제 사용될 폴더 이름을 넣습니다.

2. cd 프로젝트명
--> 해당 프로젝트 폴더로 이동합니다.

3. npm install
--> 관련 패키지를 자동 설치 합니다. 

```

### 2. 필수 수정 항목 (체크리스트)

- [ ] `package.json` → `name`: 플러그인 저장소 이름으로 변경  
      예) `"duotone-figma-plugin-my-feature"`
- [ ] `package.json` → `figma-plugin.id`: Figma 개발자 설정에서 발급한 ID로 교체  
      → Figma 데스크탑 앱 ▸ 플러그인 탭 ▸ 개발 중 ▸ `+` 버튼 ▸ 새 ID 발급
- [ ] `package.json` → `figma-plugin.name`: 사용자에게 보이는 플러그인 이름으로 변경
- [ ] `src/main.ts` → `showUI` 의 `title` / `width` / `height` 수정
- [ ] `src/main.ts` → `handleRun()` 에 플러그인 핵심 로직 구현
- [ ] `src/ui.tsx` → 플러그인 UI 구성

---

## 프로젝트 구조

```
src/
├── main.ts      # 메인 스레드: Figma API 접근 전담 (DOM 없음)
├── ui.tsx       # UI 스레드: 사용자 인터페이스 (Preact)
└── global.d.ts  # @figma/plugin-typings 타입 참조
```

### 두 스레드의 역할 분리

| | 메인 스레드 (`main.ts`) | UI 스레드 (`ui.tsx`) |
|---|---|---|
| 접근 가능 | `figma.*` API | DOM, 브라우저 API |
| 접근 불가 | DOM, fetch | `figma.*` API |
| 역할 | 노드 읽기/쓰기, 폰트 로딩 | 입력 받기, 결과 표시 |

### 스레드 간 통신 패턴

```
UI 스레드                          메인 스레드
─────────                          ──────────
emit('RUN')              ────────▶ on('RUN', handler)
                                    ↓ Figma API 처리
setResult(count)  ◀──────────────  figma.ui.postMessage(...)
```

`@create-figma-plugin/utilities`의 `emit` / `on` 을 사용합니다.  
메인 → UI 방향은 `figma.ui.postMessage()` + UI에서 `on()`으로 수신합니다.

---

## 개발 가이드

### 환경 요구사항

- [Node.js](https://nodejs.org) v22+
- [Figma 데스크탑 앱](https://figma.com/downloads/)

### 개발 스크립트

```bash
npm run build    # 타입 체크 + 프로덕션 번들 빌드
npm run watch    # 파일 변경 감지 → 자동 재빌드 (개발 시 사용)
npm run lint     # ESLint 검사
npm run format   # Prettier 자동 포맷
```

### 로컬 설치 및 테스트

1. `npm run build` 실행 → `build/` 와 `manifest.json` 생성
2. Figma 데스크탑 앱에서 피그마 문서 열기
3. Quick Actions (`Cmd/Ctrl + /`) → `Import plugin from manifest…` 검색 후 실행
4. 생성된 `manifest.json` 파일 선택

### 디버깅

`console.log()` 로 값을 출력한 뒤, Figma Quick Actions에서 `Show/Hide Console` 을 실행하면 개발자 콘솔을 열 수 있습니다.

> **주의**: 메인 스레드(`main.ts`)와 UI 스레드(`ui.tsx`)의 콘솔은 별개입니다.

---

## 코딩 컨벤션

- 이벤트 이름은 `SCREAMING_SNAKE_CASE` 사용 (예: `'RUN'`, `'APPLY_CHANGE'`)
- 메인 스레드에서 UI로 데이터를 보낼 때는 항상 `type` 필드를 포함한 객체 사용
- `async` 핸들러에서 폰트 접근 시 반드시 `figma.loadFontAsync()` 선행 호출

---

## 참고 자료

- [Create Figma Plugin 문서](https://yuanqing.github.io/create-figma-plugin/)
- [Figma Plugin API 문서](https://figma.com/plugin-docs/)
- [figma/plugin-samples](https://github.com/figma/plugin-samples#readme)

---

## AI Vector Icon 기능 반영

### 초기 설정 (Initial Setup)

1. 저장소 클론 / 다운로드
2. **API Key 설정**: [`src/local-config.example.ts`](src/local-config.example.ts)를 `src/local-config.ts`로 복사한 뒤, `DEFAULT_API_KEY`에 본인의 Google AI Studio 키를 넣음
   ```bash
   cp src/local-config.example.ts src/local-config.ts
   # 그 후 src/local-config.ts 열어 키 입력
   ```
   > Google AI Studio 키 발급: https://aistudio.google.com/apikey
   > `src/local-config.ts`는 `.gitignore`에 등재되어 있어 GitHub에 절대 올라가지 않음.
3. `npm install` → `npm run build`
4. Figma 데스크탑 앱 → Cmd+/ → "Import plugin from manifest..." → `manifest.json` 선택

### 사용자 흐름

```
키워드 입력 → "2D 생성하기" 클릭 → 4장 후보 병렬 생성 → 1장 선택 → grid 사라짐 + 2.5D 자동 변환 → 2.5D 단독 뷰 → 임포트/다운로드
```

세션당 API 호출 5회 (4× 2D 변형 + 1× 2.5D 변환).

### 주요 기능

- **Provider/Key 사전 설정** — Google AI Studio (`gemini-2.5-flash`) 고정, API Key는 gitignored 로컬 파일에서 로드. UI에 입력 필드 없음 — 플러그인 켜자마자 사용 가능.
- **4장 2D 변형 병렬 생성** — 키워드 1개 입력으로 4종 variation hint 적용된 다른 스타일의 후보 동시 생성
- **선택형 2.5D 변환** — 마음에 드는 2D 1장 클릭 시, 그 SVG를 컨텍스트로 전달해 자동 2.5D 변환 ("회전이 아니라 두께 추가" 원칙 강제)
- **2.5D 단독 뷰** — 선택 후 4장 grid가 사라지고 2.5D 1장만 표시 (집중도 높임)
- **Mint 팔레트 + 3px 외곽선 자동 강제** — Figma 디자인 가이드(ver3) 규칙이 모든 프롬프트에 baked-in
- **재시도 흐름** — "다시 생성하기" / "다른 후보로 변경" / "처음부터" 3단계 컨트롤
- Figma 캔버스 직접 임포트 + SVG 파일 다운로드

### 상세 문서

`docs/` 폴더 참조:

- `docs/REQUIREMENTS.md` — 기능 요구사항 및 구현 현황
- `docs/PROMPT_STRATEGY.md` — 4장 변형 생성 + 2.5D 변환 프롬프트 전략, provider config, 실패 모드
- `docs/ICON_DESIGN_GUIDE.md` — 아이콘 디자인 가이드 (Figma ver3 미러: Mint 팔레트, 3px stroke, 2D/2.5D 페어, 15개 카테고리, Style Reference Lock)
- `docs/reference/` — 참조용 SVG 샘플 17종
