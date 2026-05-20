export default function TopNav({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'portfolio', label: 'Portfolio Intelligence' },
    { id: 'analyzer', label: 'Document Analyzer' },
    { id: 'meeting', label: 'Meeting Prep' },
  ]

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
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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

      {/* Right: spacer to balance layout */}
      <div style={{ width: '180px' }} />
    </nav>
  )
}
