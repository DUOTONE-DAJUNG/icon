# Prompt Strategy for AI Icon Generation

## Base Prompt Template
Use this template when the user provides only keyword-level input.

```text
Create a clean, simple, scalable SVG icon.
Return only valid SVG markup with no markdown code fences and no explanations.
Keyword: {keyword}
Style: {style}
Main color palette: {color}
Viewbox: 0 0 {size} {size}
Use vector paths and keep details minimal for UI icon usage.
```

## Input Mapping
- `keyword`: user intent (e.g. "cloud lock").
- `style`: visual direction (e.g. "minimal line icon").
- `color`: primary color or palette token.
- `size`: SVG viewBox size.

## Provider Guidelines
- **ChatGPT/OpenAI**: good at structured text output, stable for SVG-only responses.
- **Gemini**: strong latency/cost ratio; works well with strict "SVG only" constraints.
- **Google AI Studio**: use the same Gemini generation flow with a Google AI Studio-issued API key.
- **Midjourney**: prefer via custom endpoint pipeline when vector output is required.

## Recommended Enhancements
- Add style presets:
  - `line`, `filled`, `duotone`, `rounded`, `sharp`
- Add quality constraints:
  - max path count
  - no raster images
  - no embedded scripts/styles
- Add fallback loop:
  - if invalid SVG returned, ask model to repair output automatically.

## Prompt Versioning
- Version each prompt strategy update (`v1`, `v2`, ...).
- Record changes and effect on output quality.
