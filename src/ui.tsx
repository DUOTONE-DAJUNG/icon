import { Button, Container, render, Text, VerticalSpace } from '@create-figma-plugin/ui'
import { emit, on } from '@create-figma-plugin/utilities'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { h } from 'preact'
import { useCallback, useEffect, useState } from 'preact/hooks'

type Provider = 'chatgpt' | 'gemini' | 'google-ai-studio' | 'midjourney'

type GenerateResult = {
  svg: string
  prompt: string
}

type OpenAiChatResponse = {
  choices?: Array<{
    message?: {
      content?: string
    }
  }>
}

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string
      }>
    }
  }>
}

const BASE_PROMPT =
  'Create a clean, simple, scalable SVG icon. Return only valid SVG markup with no markdown code fences and no explanations.'

function buildPrompt(keyword: string, style: string, color: string, size: number): string {
  return [
    BASE_PROMPT,
    `Keyword: ${keyword}`,
    `Style: ${style}`,
    `Main color palette: ${color}`,
    `Viewbox: 0 0 ${size} ${size}`,
    'Use vector paths and keep details minimal for UI icon usage.'
  ].join('\n')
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
          content: 'You are an SVG icon designer that returns only raw SVG.'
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
      headers: {
        'Content-Type': 'application/json'
      },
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
  const [keyword, setKeyword] = useState('')
  const [style, setStyle] = useState('minimal line icon')
  const [color, setColor] = useState('#111111')
  const [size, setSize] = useState(256)
  const [customPrompt, setCustomPrompt] = useState('')
  const [customEndpoint, setCustomEndpoint] = useState('')
  const [status, setStatus] = useState('키워드를 입력하고 아이콘 생성 버튼을 눌러주세요.')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GenerateResult | null>(null)

  useEffect(() => {
    on('IMPORT_RESULT', ({ message }: { message: string }) => {
      setStatus(message)
    })
    on('IMPORT_ERROR', ({ message }: { message: string }) => {
      setStatus(`오류: ${message}`)
    })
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

    const prompt =
      customPrompt.trim() !== ''
        ? customPrompt
        : buildPrompt(keyword.trim(), style.trim(), color.trim(), size)

    try {
      setLoading(true)
      setStatus('AI로부터 SVG 아이콘 생성 중...')
      const responseText = await generateWithProvider(provider, apiKey.trim(), prompt, customEndpoint)
      const svg = extractSvg(responseText)
      if (!svg.startsWith('<svg')) {
        throw new Error('응답에서 유효한 SVG를 찾지 못했습니다.')
      }
      setResult({ svg, prompt })
      setStatus('생성 완료. 프리뷰를 확인하고 피그마로 임포트하세요.')
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '아이콘 생성 중 오류가 발생했습니다.'
      setStatus(`오류: ${message}`)
    } finally {
      setLoading(false)
    }
  }, [apiKey, color, customEndpoint, customPrompt, keyword, provider, size, style])

  const handleImportToFigma = useCallback(() => {
    if (result === null) {
      setStatus('먼저 SVG 아이콘을 생성해주세요.')
      return
    }
    emit('IMPORT_SVG', { svg: result.svg })
  }, [result])

  const handleDownloadSvg = useCallback(() => {
    if (result === null) {
      setStatus('다운로드할 SVG가 없습니다.')
      return
    }
    const blob = new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `icon-${keyword || 'generated'}.svg`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }, [keyword, result])

  const handleClose = useCallback(() => {
    emit('CLOSE')
  }, [])

  return (
    <Container space="medium">
      <Text>AI Vector Icon Generator</Text>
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
          placeholder="sk-..., AIza..., Google AI Studio key, or token"
          style={{ marginTop: 4, width: '100%' }}
        />
      </label>
      <VerticalSpace space="small" />
      {provider === 'midjourney' ? (
        <label>
          Midjourney custom endpoint
          <input
            value={customEndpoint}
            onInput={(event: Event) => setCustomEndpoint((event.target as HTMLInputElement).value)}
            placeholder="https://your-api.example.com/generate"
            style={{ marginTop: 4, width: '100%' }}
          />
        </label>
      ) : null}
      {provider === 'midjourney' ? <VerticalSpace space="small" /> : null}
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
        Style
        <input
          value={style}
          onInput={(event: Event) => setStyle((event.target as HTMLInputElement).value)}
          placeholder="minimal line icon"
          style={{ marginTop: 4, width: '100%' }}
        />
      </label>
      <VerticalSpace space="small" />
      <label>
        Main color
        <input
          value={color}
          onInput={(event: Event) => setColor((event.target as HTMLInputElement).value)}
          placeholder="#111111"
          style={{ marginTop: 4, width: '100%' }}
        />
      </label>
      <VerticalSpace space="small" />
      <label>
        ViewBox size
        <input
          type="number"
          min={64}
          max={1024}
          value={size}
          onInput={(event: Event) => setSize(Number((event.target as HTMLInputElement).value))}
          style={{ marginTop: 4, width: '100%' }}
        />
      </label>
      <VerticalSpace space="small" />
      <label>
        Custom prompt (optional)
        <textarea
          value={customPrompt}
          onInput={(event: Event) => setCustomPrompt((event.target as HTMLTextAreaElement).value)}
          placeholder="비워두면 키워드 기반 자동 프롬프트를 사용합니다."
          rows={4}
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
      {result !== null ? (
        <div>
          <Text>Generated Prompt</Text>
          <textarea readOnly rows={5} value={result.prompt} style={{ marginTop: 4, width: '100%' }} />
          <VerticalSpace space="small" />
          <Text>SVG Preview</Text>
          <div
            style={{
              marginTop: 4,
              border: '1px solid #e0e0e0',
              borderRadius: 8,
              height: 180,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#ffffff'
            }}
            dangerouslySetInnerHTML={{ __html: result.svg }}
          />
          <VerticalSpace space="small" />
          <Button fullWidth onClick={handleImportToFigma}>
            피그마로 임포트
          </Button>
          <VerticalSpace space="small" />
          <Button fullWidth secondary onClick={handleDownloadSvg}>
            SVG 다운로드
          </Button>
        </div>
      ) : null}
      <VerticalSpace space="small" />
      <Button fullWidth onClick={handleClose} secondary>
        닫기
      </Button>
    </Container>
  )
}

export default render(Plugin)
