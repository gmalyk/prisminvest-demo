import DemoDisclaimer from '../shared/DemoDisclaimer'

export default function BriefingOutput({ content, fundName, strategy, onCopy }) {
  if (!content) return null

  function formatContent(text) {
    const lines = text.split('\n')
    return lines.map((line, i) => {
      if (line.match(/^#{1,3} /)) {
        const clean = line.replace(/^#+\s*/, '')
        return (
          <div key={i} style={{ color: 'var(--accent-gold)', fontWeight: 600, fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '20px', marginBottom: '8px', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
            {clean}
          </div>
        )
      }
      if (line.match(/^━+$/)) {
        return <hr key={i} style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '16px 0' }} />
      }
      if (line.match(/^RED FLAGS/i) || line.match(/^•\s*(.*)/)) {
        const isRedFlag = lines[i - 1]?.match(/RED FLAGS/i) || lines.slice(Math.max(0, i - 5), i).some(l => l.match(/RED FLAGS/i))
        const bulletContent = line.replace(/^•\s*/, '').replace(/^-\s*/, '')
        if (line.match(/^[•\-]/)) {
          return (
            <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '5px', color: isRedFlag ? 'var(--warning)' : 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.5' }}>
              <span style={{ flexShrink: 0, marginTop: '2px' }}>•</span>
              <span>{bulletContent}</span>
            </div>
          )
        }
      }
      if (line.match(/^\d+\.\s/)) {
        return <div key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '5px', paddingLeft: '4px', lineHeight: '1.5' }}>{line}</div>
      }
      if (line.match(/^[A-Z][A-Z &\/]+$/)) {
        return <div key={i} style={{ color: 'var(--accent-gold)', fontWeight: 600, fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '16px', marginBottom: '6px', paddingBottom: '5px', borderBottom: '1px solid var(--border)' }}>{line}</div>
      }
      if (line.trim() === '') return <div key={i} style={{ height: '6px' }} />
      return <div key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '4px' }}>{line}</div>
    })
  }

  return (
    <div
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: '4px',
        padding: '24px',
        marginTop: '20px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '18px', color: 'var(--text-primary)' }}>
            Meeting Briefing
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', marginBottom: '6px' }}>
            {fundName} — {strategy} · Prisminvest SA
          </div>
          <DemoDisclaimer />
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={onCopy}
            style={{ padding: '6px 14px', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-secondary)', fontSize: '12px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}
          >
            Copy
          </button>
          <button
            onClick={() => window.print()}
            style={{ padding: '6px 14px', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-secondary)', fontSize: '12px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}
          >
            Print
          </button>
        </div>
      </div>
      <div>{formatContent(content)}</div>
    </div>
  )
}
