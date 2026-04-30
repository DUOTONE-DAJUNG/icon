import { Button, Container, render, Text, VerticalSpace } from '@create-figma-plugin/ui'
import { emit, on } from '@create-figma-plugin/utilities'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { h } from 'preact'
import { useCallback, useEffect, useState } from 'preact/hooks'

type Provider = 'chatgpt' | 'gemini' | 'google-ai-studio' | 'midjourney'
type Phase = 'idle' | 'generating-variants' | 'selecting' | 'generating-2-5d' | 'done'
type Category =
  | ''
  | 'tool'
  | 'file'
  | 'deco'
  | 'Program'
  | 'device'
  | 'Promotion'
  | 'lifestyle'
  | 'education'
  | 'time'
  | 'system'
  | 'communication'
  | 'shape'
  | 'graph'
  | 'notice'
  | 'goal'

type OpenAiChatResponse = {
  choices?: Array<{ message?: { content?: string } }>
}

type GeminiResponse = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
}

const CATEGORIES: { value: Exclude<Category, ''>; label: string }[] = [
  { value: 'tool', label: '도구 (tool)' },
  { value: 'file', label: '파일 (file)' },
  { value: 'deco', label: '장식 (deco)' },
  { value: 'Program', label: '프로그램 (Program)' },
  { value: 'device', label: '디바이스 (device)' },
  { value: 'Promotion', label: '프로모션 (Promotion)' },
  { value: 'lifestyle', label: '라이프스타일 (lifestyle)' },
  { value: 'education', label: '교육 (education)' },
  { value: 'time', label: '시간 (time)' },
  { value: 'system', label: '시스템 (system)' },
  { value: 'communication', label: '커뮤니케이션 (communication)' },
  { value: 'shape', label: '도형 (shape)' },
  { value: 'graph', label: '그래프 (graph)' },
  { value: 'notice', label: '알림 (notice)' },
  { value: 'goal', label: '목표 (goal)' }
]

const VARIATION_HINTS = [
  'classic balanced composition, frontal symmetry',
  'alternative interpretation with a different detail emphasis or accent placement',
  'simplified compact silhouette with fewer elements',
  'expressive composition with more accent details and visual rhythm'
]

const PROMPT_2D = `A minimal 2D flat icon of {OBJECT}, strict front view, no perspective, no depth, no rotation.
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
Return ONLY raw SVG markup with no markdown fences and no commentary.`

const PROMPT_2_5D_FROM_2D = `Below is a 2D flat SVG icon. Convert it to a 2.5D version following these rules.

CRITICAL: Keep the front face IDENTICAL to the 2D version — same silhouette, same proportions, same internal details. Do NOT rotate the front face. The 2.5D version is the same icon with thin depth added behind it, NOT a rotated 3D model.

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

Return ONLY the 2.5D SVG markup with no markdown fences and no commentary.`

function build2DPrompt(keyword: string, category: Category, variationIndex: number): string {
  const object = category !== '' ? `${keyword} (category: ${category})` : keyword
  const hint = VARIATION_HINTS[variationIndex] ?? VARIATION_HINTS[0]
  return PROMPT_2D.replace('{OBJECT}', object).replace('{VARIATION_HINT}', hint)
}

function buildConversionPrompt(svg2D: string): string {
  return PROMPT_2_5D_FROM_2D.replace('{SVG_2D}', svg2D)
}

function extractSvg(raw: string): string {
  const fenced = raw.match(/```(?:svg)?\s*([\s\S]*?)```/i)
  const body = fenced?.[1] ?? raw
  const svgMatch = body.match(/<svg[\s\S]*<\/svg>/i)
  return svgMatch?.[0]?.trim() ?? ''
}

async function requestOpenAi(apiKey: string, prompt: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4.1-mini',
      temperature: 0.5,
      messages: [
        {
          role: 'system',
          content:
            'You are an SVG icon designer that strictly follows the Duotone Mint palette and 3px stroke design system. You return only raw SVG markup.'
        },
        { role: 'user', content: prompt }
      ]
    })
  })
  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`)
  }
  const data = (await response.json()) as OpenAiChatResponse
  return data.choices?.[0]?.message?.content ?? ''
}

async function requestGemini(apiKey: string, prompt: string): Promise<string> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.5 }
      })
    }
  )
  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`)
  }
  const data = (await response.json()) as GeminiResponse
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
}

async function requestMidjourney(
  apiKey: string,
  prompt: string,
  customEndpoint: string
): Promise<string> {
  if (customEndpoint.trim() === '') {
    throw new Error('Midjourney는 공식 SVG 텍스트 API가 없어 커스텀 엔드포인트가 필요합니다.')
  }
  const response = await fetch(customEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({ prompt, output: 'svg' })
  })
  if (!response.ok) {
    throw new Error(`Midjourney endpoint error: ${response.status}`)
  }
  const data = (await response.json()) as { svg?: string; result?: string }
  return data.svg ?? data.result ?? ''
}

async function generateWithProvider(
  provider: Provider,
  apiKey: string,
  prompt: string,
  customEndpoint: string
): Promise<string> {
  if (provider === 'chatgpt') {
    return requestOpenAi(apiKey, prompt)
  }
  if (provider === 'gemini' || provider === 'google-ai-studio') {
    return requestGemini(apiKey, prompt)
  }
  return requestMidjourney(apiKey, prompt, customEndpoint)
}

function Plugin() {
  const [provider, setProvider] = useState<Provider>('chatgpt')
  const [apiKey, setApiKey] = useState('')
  const [category, setCategory] = useState<Category>('')
  const [keyword, setKeyword] = useState('')
  const [customPrompt, setCustomPrompt] = useState('')
  const [customEndpoint, setCustomEndpoint] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [variants2D, setVariants2D] = useState<string[]>([])
  const [selectedIndex, setSelectedIndex] = useState<number>(-1)
  const [svg2_5D, setSvg2_5D] = useState<string>('')
  const [status, setStatus] = useState(
    '키워드를 입력하고 "2D 후보 4장 생성"을 누르세요. Mint 팔레트 + 3px 외곽선 규칙으로 생성됩니다.'
  )

  const loading = phase === 'generating-variants' || phase === 'generating-2-5d'

  useEffect(() => {
    on('IMPORT_RESULT', ({ message }: { message: string }) => setStatus(message))
    on('IMPORT_ERROR', ({ message }: { message: string }) => setStatus(`오류: ${message}`))
  }, [])

  const handleGenerateVariants = useCallback(async () => {
    if (keyword.trim() === '') {
      setStatus('키워드를 먼저 입력해주세요.')
      return
    }
    if (apiKey.trim() === '') {
      setStatus('API Key를 입력해주세요.')
      return
    }

    setPhase('generating-variants')
    setStatus('2D 후보 4장 생성 중... (병렬 호출, 잠시 기다려주세요)')
    setVariants2D([])
    setSvg2_5D('')
    setSelectedIndex(-1)

    try {
      const prompts = [0, 1, 2, 3].map((i) =>
        customPrompt.trim() !== '' ? customPrompt : build2DPrompt(keyword.trim(), category, i)
      )

      const responses = await Promise.all(
        prompts.map((p) =>
          generateWithProvider(provider, apiKey.trim(), p, customEndpoint).catch(
            (error: unknown) => {
              return error instanceof Error ? `__ERROR__:${error.message}` : '__ERROR__:unknown'
            }
          )
        )
      )

      const svgs = responses
        .map((r) => (r.startsWith('__ERROR__:') ? '' : extractSvg(r)))
        .filter((s) => s.startsWith('<svg'))

      if (svgs.length === 0) {
        const firstError = responses.find((r) => r.startsWith('__ERROR__:'))
        const errMsg = firstError !== undefined ? firstError.replace('__ERROR__:', '') : '알 수 없는 오류'
        throw new Error(`4장 모두 실패. 첫 오류: ${errMsg}`)
      }

      setVariants2D(svgs)
      setPhase('selecting')
      setStatus(
        `${svgs.length}장 후보 생성 완료. 마음에 드는 1장을 클릭하면 자동으로 2.5D로 변환됩니다.`
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : '생성 중 오류'
      setStatus(`오류: ${message}`)
      setPhase('idle')
    }
  }, [apiKey, category, customEndpoint, customPrompt, keyword, provider])

  const handleSelect = useCallback(
    async (index: number) => {
      if (variants2D[index] === undefined) {
        return
      }
      setSelectedIndex(index)
      setPhase('generating-2-5d')
      setStatus(`${index + 1}번 선택. 2.5D로 변환 중... (정면 유지 + 두께 추가)`)

      try {
        const svg2D = variants2D[index]
        const prompt = buildConversionPrompt(svg2D)
        const response = await generateWithProvider(
          provider,
          apiKey.trim(),
          prompt,
          customEndpoint
        )
        const svg = extractSvg(response)

        if (!svg.startsWith('<svg')) {
          throw new Error('2.5D 응답에서 유효한 SVG를 찾지 못했습니다.')
        }

        setSvg2_5D(svg)
        setPhase('done')
        setStatus('완료. 2D와 2.5D를 각각 임포트/다운로드 할 수 있습니다.')
      } catch (error) {
        const message = error instanceof Error ? error.message : '변환 중 오류'
        setStatus(`오류: ${message}. 다른 후보를 선택하거나 다시 시도하세요.`)
        setPhase('selecting')
      }
    },
    [apiKey, customEndpoint, provider, variants2D]
  )

  const handleReset = useCallback(() => {
    setPhase('idle')
    setVariants2D([])
    setSelectedIndex(-1)
    setSvg2_5D('')
    setStatus('키워드를 입력하고 "2D 후보 4장 생성"을 누르세요.')
  }, [])

  const handleBackToSelecting = useCallback(() => {
    setPhase('selecting')
    setSvg2_5D('')
    setSelectedIndex(-1)
    setStatus('다른 후보를 선택해주세요.')
  }, [])

  const handleImport = useCallback(
    (which: '2d' | '2.5d') => {
      const svg = which === '2d' ? variants2D[selectedIndex] : svg2_5D
      if (svg === undefined || svg === '') {
        setStatus('임포트할 SVG가 없습니다.')
        return
      }
      emit('IMPORT_SVG', { svg })
    },
    [variants2D, selectedIndex, svg2_5D]
  )

  const handleDownload = useCallback(
    (which: '2d' | '2.5d') => {
      const svg = which === '2d' ? variants2D[selectedIndex] : svg2_5D
      if (svg === undefined || svg === '') {
        setStatus('다운로드할 SVG가 없습니다.')
        return
      }
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `icon-${keyword || 'generated'}-${which}.svg`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    },
    [keyword, selectedIndex, svg2_5D, variants2D]
  )

  const handleClose = useCallback(() => emit('CLOSE'), [])

  const variantCardStyle = (selected: boolean): h.JSX.CSSProperties => ({
    border: selected ? '2px solid #18a0fb' : '1px solid #e0e0e0',
    borderRadius: 8,
    height: 110,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    padding: 8,
    cursor: phase === 'selecting' ? 'pointer' : 'default',
    opacity: phase === 'generating-2-5d' && selectedIndex !== -1 && selected === false ? 0.4 : 1
  })

  const previewBoxStyle: h.JSX.CSSProperties = {
    marginTop: 4,
    border: '1px solid #e0e0e0',
    borderRadius: 8,
    height: 140,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    padding: 8
  }

  const variantsGridStyle: h.JSX.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 8,
    marginTop: 4
  }

  const showForm = phase === 'idle' || phase === 'generating-variants'
  const showVariants =
    phase === 'selecting' || phase === 'generating-2-5d' || phase === 'done'

  return (
    <Container space="medium">
      <Text>icon_generator_test_01</Text>
      <VerticalSpace space="small" />
      <Text>Duotone Mint 팔레트 · 3px 외곽선 · 2D ↔ 2.5D 페어</Text>
      <VerticalSpace space="small" />

      {showForm ? (
        <div>
          <label>
            Provider
            <select
              value={provider}
              disabled={loading}
              onChange={(event: Event) => {
                const value = (event.target as HTMLSelectElement).value as Provider
                setProvider(value)
              }}
              style={{ marginTop: 4, width: '100%' }}
            >
              <option value="chatgpt">ChatGPT (OpenAI API)</option>
              <option value="gemini">Gemini API</option>
              <option value="google-ai-studio">Google AI Studio (Gemini API Key)</option>
              <option value="midjourney">Midjourney (Custom Endpoint)</option>
            </select>
          </label>
          <VerticalSpace space="small" />
          <label>
            API Key
            <input
              type="password"
              value={apiKey}
              disabled={loading}
              onInput={(event: Event) => setApiKey((event.target as HTMLInputElement).value)}
              placeholder="sk-..., AIza..., or token"
              style={{ marginTop: 4, width: '100%' }}
            />
          </label>
          {provider === 'midjourney' ? (
            <div>
              <VerticalSpace space="small" />
              <label>
                Midjourney custom endpoint
                <input
                  value={customEndpoint}
                  disabled={loading}
                  onInput={(event: Event) =>
                    setCustomEndpoint((event.target as HTMLInputElement).value)
                  }
                  placeholder="https://your-api.example.com/generate"
                  style={{ marginTop: 4, width: '100%' }}
                />
              </label>
            </div>
          ) : null}
          <VerticalSpace space="small" />
          <label>
            Category (optional)
            <select
              value={category}
              disabled={loading}
              onChange={(event: Event) => {
                const value = (event.target as HTMLSelectElement).value as Category
                setCategory(value)
              }}
              style={{ marginTop: 4, width: '100%' }}
            >
              <option value="">— 선택 안 함 —</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <VerticalSpace space="small" />
          <label>
            Keyword
            <input
              value={keyword}
              disabled={loading}
              onInput={(event: Event) => setKeyword((event.target as HTMLInputElement).value)}
              placeholder="예: secure cloud lock"
              style={{ marginTop: 4, width: '100%' }}
            />
          </label>
          <VerticalSpace space="small" />
          <label>
            Custom prompt (optional, 4장 모두에 동일하게 적용됨)
            <textarea
              value={customPrompt}
              disabled={loading}
              onInput={(event: Event) =>
                setCustomPrompt((event.target as HTMLTextAreaElement).value)
              }
              placeholder="비워두면 디자인 가이드 기반 자동 프롬프트(변형 힌트 4종)를 사용합니다."
              rows={3}
              style={{ marginTop: 4, width: '100%' }}
            />
          </label>
          <VerticalSpace space="small" />
          <Button fullWidth disabled={loading} onClick={handleGenerateVariants}>
            {loading ? '생성 중...' : '2D 후보 4장 생성'}
          </Button>
        </div>
      ) : null}

      {showVariants ? (
        <div>
          <Text>
            {phase === 'selecting'
              ? '2D 후보 — 1장을 클릭하면 2.5D로 변환됩니다'
              : phase === 'generating-2-5d'
                ? '선택한 2D + 2.5D 변환 중...'
                : '선택한 2D'}
          </Text>
          <div style={variantsGridStyle}>
            {variants2D.map((svg, i) => (
              <div
                key={i}
                style={variantCardStyle(selectedIndex === i)}
                onClick={() => {
                  if (phase === 'selecting') {
                    handleSelect(i)
                  }
                }}
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            ))}
          </div>
          <VerticalSpace space="small" />
          {phase === 'selecting' ? (
            <div>
              <Button secondary onClick={handleGenerateVariants}>
                4장 다시 생성
              </Button>{' '}
              <Button secondary onClick={handleReset}>
                처음부터
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {phase === 'done' ? (
        <div>
          <VerticalSpace space="small" />
          <Text>2.5D 변환 결과</Text>
          <div style={previewBoxStyle} dangerouslySetInnerHTML={{ __html: svg2_5D }} />
          <VerticalSpace space="extraSmall" />
          <Button onClick={() => handleImport('2.5d')}>피그마 임포트 (2.5D)</Button>{' '}
          <Button secondary onClick={() => handleDownload('2.5d')}>
            다운로드 (2.5D)
          </Button>
          <VerticalSpace space="small" />
          <Button secondary onClick={() => handleImport('2d')}>
            피그마 임포트 (선택한 2D)
          </Button>{' '}
          <Button secondary onClick={() => handleDownload('2d')}>
            다운로드 (선택한 2D)
          </Button>
          <VerticalSpace space="small" />
          <Button secondary onClick={handleBackToSelecting}>
            다른 후보로 변경
          </Button>{' '}
          <Button secondary onClick={handleReset}>
            처음부터
          </Button>
        </div>
      ) : null}

      <VerticalSpace space="small" />
      <Text>{status}</Text>
      <VerticalSpace space="small" />
      <Button fullWidth onClick={handleClose} secondary>
        닫기
      </Button>
    </Container>
  )
}

export default render(Plugin)
