import { useState, useRef, useEffect } from 'react'

export default function TopNav({ apiKey, onApiKeyChange, activeTab, onTabChange }) {
  const [showSettings, setShowSettings] = useState(false)
  const panelRef = useRef()

  const tabs = [
    { id: 'portfolio', label: 'Portfolio Intelligence' },
    { id: 'analyzer', label: 'Document Analyzer' },
    { id: 'meeting', label: 'Meeting Prep' },
  ]

  useEffect(() => {
    function handleClick(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setShowSettings(false)
      }
    }
    if (showSettings) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [showSettings])

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: '64px',
      backgroundColor: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 24px', zIndex: 200,
      boxShadow: '0 2px 16px rgba(0,0,0,0.4)',
    }}>
      {/* Left: Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '220px' }}>
        <img src="/logo_prisminvest.jpg" alt="Prisminvest" style={{ height: '36px', width: '36px', objectFit: 'contain', borderRadius: '2px' }} />
        <div>
          <div style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700, fontSize: '16px', color: 'var(--text-primary)', letterSpacing: '0.08em' }}>PRISMINVEST</div>
          <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>AI Assistant</div>
        </div>
      </div>

      {/* Center: Tabs */}
      <div style={{ display: 'flex', gap: '4px' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            style={{
              padding: '8px 20px',
              background: activeTab === tab.id ? 'var(--bg-tertiary)' : 'transparent',
              color: activeTab === tab.id ? 'var(--accent-gold)' : 'var(--text-secondary)',
              border: activeTab === tab.id ? '1px solid var(--border)' : '1px solid transparent',
              borderRadius: '2px', cursor: 'pointer', fontSize: '13px',
              fontFamily: 'DM Sans, sans-serif', fontWeight: activeTab === tab.id ? 500 : 400,
              transition: 'all 0.15s ease', letterSpacing: '0.02em',
            }}
            onMouseEnter={(e) => { if (activeTab !== tab.id) e.target.style.color = 'var(--text-primary)' }}
            onMouseLeave={(e) => { if (activeTab !== tab.id) e.target.style.color = 'var(--text-secondary)' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Right: Settings */}
      <div ref={panelRef} style={{ position: 'relative', minWidth: '220px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
        <div
          title={apiKey ? 'AI ready' : 'No API key'}
          style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: apiKey ? 'var(--success)' : 'var(--danger)' }}
        />
        <button
          onClick={() => setShowSettings(!showSettings)}
          title="Settings"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: showSettings ? 'var(--accent-gold)' : 'var(--text-muted)', padding: '4px', display: 'flex', alignItems: 'center', transition: 'color 0.15s' }}
          onMouseEnter={(e) => { if (!showSettings) e.currentTarget.style.color = 'var(--text-secondary)' }}
          onMouseLeave={(e) => { if (!showSettings) e.currentTarget.style.color = 'var(--text-muted)' }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </button>

        {showSettings && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 12px)', right: 0,
            width: '260px',
            background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '4px',
            padding: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', zIndex: 300,
          }}>
            <div style={{ fontSize: '10px', color: 'var(--accent-gold)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, marginBottom: '10px', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
              Anthropic API Key
            </div>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder="sk-ant-..."
              style={{
                width: '100%', padding: '7px 10px',
                background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '2px',
                color: 'var(--text-primary)', fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', outline: 'none',
              }}
            />
          </div>
        )}
      </div>
    </nav>
  )
}
