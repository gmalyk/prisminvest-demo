import { useState } from 'react'
import BriefingOutput from './BriefingOutput'
import { streamClaude, callClaude } from '../../utils/claudeApi'

const STRATEGIES = [
  'Global Macro',
  'Long/Short Equity',
  'Long-Only Equity',
  'Fixed Income / Credit',
  'Quant / Systematic',
  'Multi-Strategy',
  'Real Assets',
  'Emerging Markets',
]

const MEETING_TYPES = ['Initial Meeting', 'Annual Review', 'Redemption Review']

const SYSTEM = `You are a senior portfolio analyst at Prisminvest SA, a Swiss fund of funds manager with 25 years of experience.
You prepare meeting briefings for manager due diligence meetings.
Write in a professional, precise tone appropriate for institutional asset management.
Be specific and practical — these questions will be used in real meetings.`

function inputStyle(small) {
  return {
    width: '100%',
    padding: small ? '8px 12px' : '10px 12px',
    background: 'var(--bg-primary)',
    border: '1px solid var(--border)',
    borderRadius: '2px',
    color: 'var(--text-primary)',
    fontSize: '13px',
    fontFamily: 'DM Sans, sans-serif',
    outline: 'none',
  }
}

function selectStyle() {
  return {
    ...inputStyle(),
    cursor: 'pointer',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%234A5E80' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 12px center',
    paddingRight: '32px',
  }
}

function Label({ children }) {
  return (
    <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 500 }}>
      {children}
    </label>
  )
}

function SkeletonLoader() {
  const lines = [100, 60, 80, 45, 70, 55, 90, 40, 65, 75, 50, 85]
  return (
    <div style={{ marginTop: '24px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '4px', padding: '24px' }}>
      <div className="shimmer" style={{ height: '22px', width: '40%', borderRadius: '2px', marginBottom: '8px' }} />
      <div className="shimmer" style={{ height: '14px', width: '55%', borderRadius: '2px', marginBottom: '24px' }} />
      {lines.map((w, i) => (
        <div key={i} className="shimmer" style={{ height: '13px', width: `${w}%`, borderRadius: '2px', marginBottom: '8px' }} />
      ))}
    </div>
  )
}

export default function MeetingPrep({ apiKey }) {
  const [fundName, setFundName] = useState('')
  const [strategy, setStrategy] = useState(STRATEGIES[0])
  const [geography, setGeography] = useState('')
  const [meetingType, setMeetingType] = useState(MEETING_TYPES[0])
  const [context, setContext] = useState('')
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function generate() {
    if (!fundName.trim()) { setError('Please enter a fund or manager name'); return }
    if (!apiKey) { setError('Please enter your Anthropic API key in the top-right corner'); return }
    setError('')
    setLoading(true)
    setContent('')

    const user = `Prepare a meeting briefing for the following:
Fund/Manager: ${fundName}
Strategy: ${strategy}
Geography: ${geography || 'Global'}
Meeting Type: ${meetingType}
Additional Context: ${context || 'None provided'}

Include: strategy overview, key areas to assess, 12-15 due diligence questions organized by theme, red flags to watch for, and benchmark/peer context.`

    try {
      let accumulated = ''
      try {
        await streamClaude({
          apiKey,
          system: SYSTEM,
          user,
          maxTokens: 1500,
          onChunk: (chunk) => {
            accumulated += chunk
            setContent(accumulated)
          },
        })
      } catch {
        const result = await callClaude({ apiKey, system: SYSTEM, user, maxTokens: 1500 })
        setContent(result)
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 24px', overflowY: 'auto', height: 'calc(100vh - 64px)' }}>
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '22px', color: 'var(--text-primary)', marginBottom: '4px' }}>
          Meeting Prep Generator
        </h2>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          Generate a structured due diligence briefing for any manager meeting
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <div style={{ gridColumn: '1 / -1' }}>
          <Label>Fund / Manager Name</Label>
          <input
            type="text"
            value={fundName}
            onChange={(e) => setFundName(e.target.value)}
            placeholder="e.g. Bridgewater Associates"
            style={inputStyle()}
          />
        </div>

        <div>
          <Label>Strategy Type</Label>
          <select value={strategy} onChange={(e) => setStrategy(e.target.value)} style={selectStyle()}>
            {STRATEGIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <Label>Meeting Type</Label>
          <select value={meetingType} onChange={(e) => setMeetingType(e.target.value)} style={selectStyle()}>
            {MEETING_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <Label>Geography Focus</Label>
          <input
            type="text"
            value={geography}
            onChange={(e) => setGeography(e.target.value)}
            placeholder="e.g. Asia ex-Japan, Global, Europe"
            style={inputStyle()}
          />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <Label>Additional Context</Label>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Any known concerns, recent news, or areas to probe..."
            rows={3}
            style={{ ...inputStyle(), resize: 'vertical' }}
          />
        </div>
      </div>

      {error && (
        <div style={{ padding: '8px 12px', background: 'rgba(224,92,92,0.1)', border: '1px solid var(--danger)', borderRadius: '2px', color: 'var(--danger)', fontSize: '12px', marginBottom: '12px' }}>
          {error}
        </div>
      )}

      <button
        onClick={generate}
        disabled={loading}
        style={{
          width: '100%',
          padding: '14px',
          background: loading ? 'var(--bg-tertiary)' : 'var(--accent-gold)',
          color: loading ? 'var(--text-muted)' : '#0B1120',
          border: 'none',
          borderRadius: '2px',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: 700,
          fontFamily: 'DM Sans, sans-serif',
          letterSpacing: '0.04em',
        }}
      >
        {loading ? 'Generating Briefing...' : 'Generate Briefing'}
      </button>

      {loading && !content && <SkeletonLoader />}

      {content && (
        <BriefingOutput
          content={content}
          fundName={fundName}
          strategy={strategy}
          onCopy={handleCopy}
        />
      )}

      {copied && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', padding: '10px 16px', background: 'var(--success)', color: '#0B1120', borderRadius: '2px', fontSize: '12px', fontWeight: 600 }}>
          Copied to clipboard
        </div>
      )}
    </div>
  )
}
