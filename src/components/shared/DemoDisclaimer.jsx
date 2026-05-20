export default function DemoDisclaimer({ style }) {
  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      padding: '3px 8px',
      background: 'rgba(232,169,74,0.08)',
      border: '1px solid rgba(232,169,74,0.25)',
      borderRadius: '2px',
      fontSize: '10px',
      color: 'var(--warning)',
      letterSpacing: '0.06em',
      fontFamily: 'DM Sans, sans-serif',
      ...style,
    }}>
      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      DEMO — all figures are simulated
    </div>
  )
}
