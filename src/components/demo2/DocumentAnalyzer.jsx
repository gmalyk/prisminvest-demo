import { useState } from 'react'
import UploadZone from './UploadZone'
import ReviewCard from './ReviewCard'
import { callClaude } from '../../utils/claudeApi'

const SAMPLE_JSON = {
  fundName: "Pelham Capital Long/Short Europe",
  strategy: "Long/Short Equity — European Focus",
  manager: "Ross Turner & Derivatives Team",
  aum: "USD 890M",
  inceptionDate: "March 2009",
  performance: { ytd: "+5.6%", oneYear: "+9.2%", sinceInception: "+14.7% p.a.", sharpe: "1.2", maxDrawdown: "-12.4%" },
  terms: { managementFee: "1.5%", performanceFee: "20% above HWM", liquidity: "Quarterly with 65-day notice", minInvestment: "USD 5,000,000" },
  keyRisks: [
    "Concentrated book — top 10 positions represent ~65% of gross exposure",
    "UK/Europe macro sensitivity; Brexit-related regulatory divergence ongoing",
    "Short book underperformed in momentum-driven rallies of 2023–2024",
  ],
  analystNotes: "Pelham demonstrates strong fundamental research capabilities with an experienced team averaging 18 years in European equities. The strategy's moderate AUM ($890M) provides operational flexibility uncommon in larger peers, enabling meaningful position sizing in mid-cap ideas. For a FoF context, the quarterly liquidity with 65-day notice is acceptable given the strategy's liquidity profile, though the concentrated long book warrants close monitoring during risk-off environments.",
  recommendation: "Proceed to Full DD",
  recommendationRationale: "Attractive risk-adjusted returns, experienced team, and appropriate size for meaningful FoF allocation — full operational and legal due diligence recommended before subscription.",
}

const SYSTEM = `You are a senior due diligence analyst at a Swiss fund of funds manager (Prisminvest SA).
Extract information from the provided fund document and return ONLY a JSON object with this exact structure.
Do not include any markdown formatting, backticks, or preamble — raw JSON only.

{
  "fundName": "string or null",
  "strategy": "string or null",
  "manager": "string or null",
  "aum": "string or null",
  "inceptionDate": "string or null",
  "performance": {
    "ytd": "string or null",
    "oneYear": "string or null",
    "sinceInception": "string or null",
    "sharpe": "string or null",
    "maxDrawdown": "string or null"
  },
  "terms": {
    "managementFee": "string or null",
    "performanceFee": "string or null",
    "liquidity": "string or null",
    "minInvestment": "string or null"
  },
  "keyRisks": ["string", "string", "string"],
  "analystNotes": "string (2-3 sentences on fit for a fund of funds, written as if by a Prisminvest analyst)",
  "recommendation": "Proceed to Full DD | Watch | Pass",
  "recommendationRationale": "string (one sentence)"
}

If a field cannot be found in the document, use null. Never invent data.`

export default function DocumentAnalyzer({ apiKey }) {
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError] = useState('')
  const [rawText, setRawText] = useState('')
  const [showRaw, setShowRaw] = useState(false)
  const [cardData, setCardData] = useState(null)

  function handleFileSelect(f) {
    if (!f) return
    if (f.type !== 'application/pdf') {
      setError('Please upload a PDF file.')
      return
    }
    setFile(f)
    setError('')
    setCardData(null)
    setRawText('')
  }

  function clearFile() {
    setFile(null)
    setCardData(null)
    setRawText('')
    setError('')
    setStatusMsg('')
    setProgress(0)
  }

  async function analyze() {
    if (!file) return
    if (!apiKey) {
      setError('Please enter your Anthropic API key in the top-right corner')
      return
    }
    setError('')
    setProcessing(true)
    setProgress(0)
    setStatusMsg('Extracting text from PDF...')
    setCardData(null)

    try {
      const pdfjsLib = window.pdfjsLib
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'

      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      let text = ''
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        text += content.items.map((item) => item.str).join(' ') + '\n'
      }
      const extracted = text.slice(0, 8000)
      setRawText(extracted)
      setProgress(40)
      setStatusMsg('Analyzing with AI...')

      const raw = await callClaude({ apiKey, system: SYSTEM, user: `Please analyze this fund document:\n\n${extracted}`, maxTokens: 1000 })
      setProgress(100)

      let parsed
      try {
        const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
        parsed = JSON.parse(cleaned)
      } catch {
        setError(`Could not parse AI response. Raw output: ${raw.slice(0, 300)}`)
        return
      }
      setCardData(parsed)
      setStatusMsg('Analysis complete')
    } catch (e) {
      setError(e.message)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
      {/* Left Panel */}
      <div style={{ width: '40%', minWidth: '380px', borderRight: '1px solid var(--border)', padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '20px', color: 'var(--text-primary)', marginBottom: '4px' }}>
            Document Analyzer
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Upload a fund DDQ or factsheet — extract a structured review card in seconds
          </p>
        </div>

        <UploadZone
          file={file}
          dragging={dragging}
          onDrag={setDragging}
          onDrop={handleFileSelect}
          onFileSelect={handleFileSelect}
          onClear={clearFile}
        />

        {/* Progress */}
        {processing && (
          <div>
            <div style={{ height: '4px', background: 'var(--bg-tertiary)', borderRadius: '2px', overflow: 'hidden', marginBottom: '6px' }}>
              <div
                className="progress-animate"
                style={{ height: '100%', background: 'var(--accent-gold)', borderRadius: '2px', width: `${progress}%`, transition: 'width 0.5s ease' }}
              />
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{statusMsg}</div>
          </div>
        )}

        {!processing && statusMsg && !error && (
          <div style={{ fontSize: '11px', color: 'var(--success)' }}>{statusMsg}</div>
        )}

        {error && (
          <div style={{ padding: '8px 12px', background: 'rgba(224,92,92,0.1)', border: '1px solid var(--danger)', borderRadius: '2px', color: 'var(--danger)', fontSize: '12px' }}>
            {error}
          </div>
        )}

        <button
          onClick={analyze}
          disabled={!file || processing}
          style={{
            padding: '12px',
            background: !file || processing ? 'var(--bg-tertiary)' : 'var(--accent-gold)',
            color: !file || processing ? 'var(--text-muted)' : '#0B1120',
            border: 'none',
            borderRadius: '2px',
            cursor: !file || processing ? 'not-allowed' : 'pointer',
            fontSize: '13px',
            fontWeight: 600,
            fontFamily: 'DM Sans, sans-serif',
          }}
        >
          {processing ? 'Analyzing...' : 'Analyze Document'}
        </button>

        {/* Sample document button */}
        <button
          onClick={() => { setCardData(SAMPLE_JSON); setStatusMsg('Sample document loaded'); setError('') }}
          style={{
            padding: '8px',
            background: 'transparent',
            border: '1px solid var(--border)',
            borderRadius: '2px',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '11px',
            fontFamily: 'DM Sans, sans-serif',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--text-muted)' }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)' }}
        >
          Load Sample Document
        </button>

        {/* Raw text preview */}
        {rawText && (
          <div>
            <button
              onClick={() => setShowRaw(!showRaw)}
              style={{ fontSize: '11px', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
            >
              {showRaw ? 'Hide' : 'Show'} raw extracted text
            </button>
            {showRaw && (
              <div style={{ marginTop: '8px', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '2px', fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-muted)', whiteSpace: 'pre-wrap', maxHeight: '200px', overflowY: 'auto' }}>
                {rawText.slice(0, 1000)}...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Panel */}
      <div style={{ flex: 1, padding: '24px', overflow: 'hidden' }}>
        <ReviewCard data={cardData} isPlaceholder={!cardData} />
      </div>
    </div>
  )
}
