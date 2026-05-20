import StatCards from './StatCards'
import PortfolioTable from './PortfolioTable'
import PortfolioChat from './PortfolioChat'

export default function PortfolioDashboard({ apiKey }) {
  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
      {/* Left Panel — 40% */}
      <div
        style={{
          width: '60%',
          minWidth: '600px',
          borderRight: '1px solid var(--border)',
          padding: '24px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '0',
        }}
      >
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '20px', color: 'var(--text-primary)', marginBottom: '4px' }}>
            Portfolio Overview
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            4 client mandates · 12 positions · As of May 2025
          </p>
        </div>
        <StatCards />
        <PortfolioTable />
      </div>

      {/* Right Panel — 60% */}
      <div
        style={{
          flex: 1,
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '20px', color: 'var(--text-primary)', marginBottom: '4px' }}>
            Ask anything about your portfolio
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Queries are analyzed against live portfolio data
          </p>
        </div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <PortfolioChat apiKey={apiKey} />
        </div>
      </div>
    </div>
  )
}
