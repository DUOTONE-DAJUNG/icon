import { Button, Container, render, Text, VerticalSpace } from '@create-figma-plugin/ui'
import { emit, on } from '@create-figma-plugin/utilities'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { h } from 'preact'
import { useCallback, useEffect, useState } from 'preact/hooks'

type Provider = 'chatgpt' | 'gemini' | 'google-ai-studio' | 'midjourney'
type Mode = '2d' | '2.5d' | 'pair'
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

type GenerateResult = {
  mode: Mode
  prompt2D?: string
  prompt2_5D?: string
  svg2D?: string
  svg2_5D?: string
}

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

const PROMPT_2D = `A minimal 2D flat icon of {OBJECT}, strict front view, no perspective, no depth, no rotation.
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

const PROMPT_2_5D = `A minimal 2.5D icon of {OBJECT} — almost front view with very slight depth added behind.
This is NOT a rotated 3D model. Keep the front face exactly as it would appear in 2D flat view.
Only add a thin slice of depth peeking out on the right side and top edges.
Rotation is minimal — about 5 to 10 degrees from straight-on, NOT a full isometric 30° angle.

Black outlines (#000000) with uniform 3px stroke weight on ALL shapes and detail lines.
Solid color fills only — no gradients, no realistic shadows, no textures, no glow, no 3D rendering.

Face colors:
- Front face: mint primary #28D7D2 (main, ~65% area)
- Top face (light): #C3F4F2 (lightest, very thin slice)
- Right side face (depth): #1C9793 (dark mint, very thin slice)
- Bottom shadow: black #000000 (placed only at the bottom)
- Accent details: #A9EFED, #7EE7E4, white #FFFFFF

Color ratio approximately 65% primary mint / 25% secondary / 10% accent.
Depth thickness 8-12% of overall icon size — slim, not chunky.
All corners and edges softly rounded.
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

function buildPrompt(mode: '2d' | '2.5d', keyword: string, category: Category): string {
  const object = category !== '' ? `${keyword} (category: ${category})` : keyword
  const template = mode === '2d' ? PROMPT_2D : PROMPT_2_5D
  return template.replace('{OBJECT}', object)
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
      temperature: 0.2,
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
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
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
  const [mode, setMode] = useState<Mode>('2d')
  const [category, setCategory] = useState<Category>('')
  const [keyword, setKeyword] = useState('')
  const [customPrompt, setCustomPrompt] = useState('')
  const [customEndpoint, setCustomEndpoint] = useState('')
  const [status, setStatus] = useState(
    'Mint 팔레트 + 3px 외곽선 규칙으로 아이콘을 생성합니다. 키워드를 입력하세요.'
  )
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GenerateResult | null>(null)

  useEffect(() => {
    on('IMPORT_RESULT', ({ message }: { message: string }) => setStatus(message))
    on('IMPORT_ERROR', ({ message }: { message: string }) => setStatus(`오류: ${message}`))
  }, [])

  const handleGenerate = useCallback(async () => {
    if (keyword.trim() === '') {
      setStatus('키워드를 먼저 입력해주세요.')
      return
    }
    if (apiKey.trim() === '') {
      setStatus('API Key를 입력해주세요.')
      return
    }

    try {
      setLoading(true)

      if (mode === '2d') {
        setStatus('2D 평면 아이콘 생성 중...')
        const prompt =
          customPrompt.trim() !== '' ? customPrompt : buildPrompt('2d', keyword.trim(), category)
        const responseText = await generateWithProvider(
          provider,
          apiKey.trim(),
          prompt,
          customEndpoint
        )
        const svg = extractSvg(responseText)
        if (!svg.startsWith('<svg')) {
          throw new Error('응답에서 유효한 SVG를 찾지 못했습니다.')
        }
        setResult({ mode: '2d', svg2D: svg, prompt2D: prompt })
        setStatus('2D 아이콘 생성 완료. 프리뷰 확인 후 임포트/다운로드 가능.')
      } else if (mode === '2.5d') {
        setStatus('2.5D 입체 아이콘 생성 중...')
        const prompt =
          customPrompt.trim() !== '' ? customPrompt : buildPrompt('2.5d', keyword.trim(), category)
        const responseText = await generateWithProvider(
          provider,
          apiKey.trim(),
          prompt,
          customEndpoint
        )
        const svg = extractSvg(responseText)
        if (!svg.startsWith('<svg')) {
          throw new Error('응답에서 유효한 SVG를 찾지 못했습니다.')
        }
        setResult({ mode: '2.5d', svg2_5D: svg, prompt2_5D: prompt })
        setStatus('2.5D 아이콘 생성 완료. 프리뷰 확인 후 임포트/다운로드 가능.')
      } else {
        setStatus('1/2: 2D 평면 아이콘 생성 중...')
        const prompt2D = buildPrompt('2d', keyword.trim(), category)
        const text2D = await generateWithProvider(
          provider,
          apiKey.trim(),
          prompt2D,
          customEndpoint
        )
        const svg2D = extractSvg(text2D)
        if (!svg2D.startsWith('<svg')) {
          throw new Error('2D 응답에서 유효한 SVG를 찾지 못했습니다.')
        }

        setStatus('2/2: 2D를 기반으로 2.5D 변환 중... (정면 유지 + 두께 추가)')
        const prompt2_5D = buildConversionPrompt(svg2D)
        const text2_5D = await generateWithProvider(
          provider,
          apiKey.trim(),
          prompt2_5D,
          customEndpoint
        )
        const svg2_5D = extractSvg(text2_5D)
        if (!svg2_5D.startsWith('<svg')) {
          throw new Error('2.5D 응답에서 유효한 SVG를 찾지 못했습니다.')
        }

        setResult({ mode: 'pair', svg2D, svg2_5D, prompt2D, prompt2_5D })
        setStatus('페어 생성 완료. 두 아이콘을 각각 임포트/다운로드할 수 있습니다.')
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '아이콘 생성 중 오류가 발생했습니다.'
      setStatus(`오류: ${message}`)
    } finally {
      setLoading(false)
    }
  }, [apiKey, category, customEndpoint, customPrompt, keyword, mode, provider])

  const handleImport = useCallback(
    (which: '2d' | '2.5d') => {
      const svg = which === '2d' ? result?.svg2D : result?.svg2_5D
      if (svg === undefined || svg === '') {
        setStatus('먼저 SVG 아이콘을 생성해주세요.')
        return
      }
      emit('IMPORT_SVG', { svg })
    },
    [result]
  )

  const handleDownload = useCallback(
    (which: '2d' | '2.5d') => {
      const svg = which === '2d' ? result?.svg2D : result?.svg2_5D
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
    [keyword, result]
  )

  const handleClose = useCallback(() => emit('CLOSE'), [])

  const previewBoxStyle = {
    marginTop: 4,
    border: '1px solid #e0e0e0',
    borderRadius: 8,
    height: 160,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    padding: 8
  }

  return (
    <Container space="medium">
      <Text>AI Vector Icon Generator</Text>
      <VerticalSpace space="small" />
      <Text>Duotone Mint 팔레트 · 3px 외곽선 · 2D ↔ 2.5D 페어</Text>
      <VerticalSpace space="small" />
      <label>
        Provider
        <select
          value={provider}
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
        Mode
        <select
          value={mode}
          onChange={(event: Event) => {
            const value = (event.target as HTMLSelectElement).value as Mode
            setMode(value)
          }}
          style={{ marginTop: 4, width: '100%' }}
        >
          <option value="2d">2D 평면 (single)</option>
          <option value="2.5d">2.5D 입체 (single)</option>
          <option value="pair">2D + 2.5D 페어 (sequential, 권장)</option>
        </select>
      </label>
      <VerticalSpace space="small" />
      <label>
        Category (optional)
        <select
          value={category}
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
          onInput={(event: Event) => setKeyword((event.target as HTMLInputElement).value)}
          placeholder="예: secure cloud lock"
          style={{ marginTop: 4, width: '100%' }}
        />
      </label>
      <VerticalSpace space="small" />
      <label>
        Custom prompt (optional, 페어 모드에서는 무시됨)
        <textarea
          value={customPrompt}
          onInput={(event: Event) =>
            setCustomPrompt((event.target as HTMLTextAreaElement).value)
          }
          placeholder="비워두면 디자인 가이드 기반 자동 프롬프트를 사용합니다."
          rows={3}
          style={{ marginTop: 4, width: '100%' }}
        />
      </label>
      <VerticalSpace space="small" />
      <Button fullWidth disabled={loading} onClick={handleGenerate}>
        {loading ? '생성 중...' : '아이콘 생성'}
      </Button>
      <VerticalSpace space="small" />
      <Text>{status}</Text>
      <VerticalSpace space="small" />
      {result !== null && result.svg2D !== undefined ? (
        <div>
          <Text>2D Preview</Text>
          <div style={previewBoxStyle} dangerouslySetInnerHTML={{ __html: result.svg2D }} />
          <VerticalSpace space="extraSmall" />
          <Button onClick={() => handleImport('2d')}>피그마 임포트 (2D)</Button>{' '}
          <Button secondary onClick={() => handleDownload('2d')}>
            SVG 다운로드 (2D)
          </Button>
          <VerticalSpace space="small" />
        </div>
      ) : null}
      {result !== null && result.svg2_5D !== undefined ? (
        <div>
          <Text>2.5D Preview</Text>
          <div style={previewBoxStyle} dangerouslySetInnerHTML={{ __html: result.svg2_5D }} />
          <VerticalSpace space="extraSmall" />
          <Button onClick={() => handleImport('2.5d')}>피그마 임포트 (2.5D)</Button>{' '}
          <Button secondary onClick={() => handleDownload('2.5d')}>
            SVG 다운로드 (2.5D)
          </Button>
          <VerticalSpace space="small" />
        </div>
      ) : null}
      <Button fullWidth onClick={handleClose} secondary>
        닫기
      </Button>
    </Container>
  )
}

export default render(Plugin)
