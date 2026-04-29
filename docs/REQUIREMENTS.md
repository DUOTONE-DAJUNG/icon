# AI Vector Icon Figma Plugin Requirements

## Goal
- Build a Figma plugin that creates vector icons using external AI APIs.
- Keep workflow simple: keyword input -> auto prompt -> generate -> preview -> import/export.

## Confirmed Requirements
1. Figma plugin implementation.
2. External AI-based vector icon generation.
3. Provider options: Gemini, Google AI Studio, Midjourney, ChatGPT through API.
4. Output should be usable as vector data:
   - downloadable SVG file, or
   - directly imported into Figma canvas.
5. Convert simple keyword input into an enhanced prompt automatically.
6. Show preview in plugin UI before import.
7. Maintain this requirement prompt as a separate, updateable markdown document.

## Current Implementation Status
- [x] Plugin scaffold ready (`create-figma-plugin` boilerplate).
- [x] Keyword-based auto prompt generation.
- [x] Provider selector (ChatGPT/Gemini/Google AI Studio/Midjourney).
- [x] API key input and external API request flow.
- [x] SVG parsing from model response.
- [x] In-UI SVG preview.
- [x] Direct Figma import (`figma.createNodeFromSvg`).
- [x] SVG download from plugin UI.
- [x] This living requirement document.

## Important Validation Notes
- ChatGPT, Gemini, and Google AI Studio-backed Gemini keys can return SVG text directly via prompt engineering.
- Midjourney is image-focused and does not provide an official direct SVG text API.
  - Practical approach: use a custom endpoint/proxy that converts service output to SVG-compatible text or pipeline output.
- For production quality, adding a backend proxy is strongly recommended:
  - API key security
  - provider normalization
  - response schema validation
  - request logging and retry handling

## Next Updates To Track
- [ ] Add backend proxy service.
- [ ] Add SVG sanitizer/validator for safety.
- [ ] Add icon variant generation (filled/outlined/duotone).
- [ ] Add usage metering and error analytics.
