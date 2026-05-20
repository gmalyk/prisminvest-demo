import { mockPortfolio } from '../../data/mockPortfolio'

function StatCard({ label, value, sub }) {
  return (
    <div
      style={{
        background: 'var(--bg-tertiary)',
        border: '1px solid var(--border)',
        borderRadius: '4px',
        padding: '16px',
      }}
    >
      <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
        {label}
      </div>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '20px', fontWeight: 500, color: 'var(--accent-gold)' }}>
        {value}
      </div>
      {sub && <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{sub}</div>}
    </div>
  )
}

export default function StatCards() {
  const uniqueFunds = new Set(mockPortfolio.map((p) => p.fundName)).size
  const underReview = mockPortfolio.filter((p) => p.status === 'Under Review').length

  const totalAUM = mockPortfolio.reduce((sum, p) => sum + p.allocation * p.aum * 1000, 0)
  const totalAUMFormatted = totalAUM >= 1e12
    ? `$${(totalAUM / 1e12).toFixed(2)}T`
    : `$${(totalAUM / 1e9).toFixed(1)}B`

  const totalAlloc = mockPortfolio.reduce((sum, p) => sum + p.allocation, 0)
  const weightedYTD = mockPortfolio.reduce((sum, p) => sum + (p.ytdReturn * p.allocation), 0) / totalAlloc

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
      <StatCard label="Total AUM (est.)" value={totalAUMFormatted} sub="Across all mandates" />
      <StatCard label="Unique Funds" value={uniqueFunds} sub="In portfolio" />
      <StatCard
        label="Avg YTD Return"
        value={`${weightedYTD >= 0 ? '+' : ''}${weightedYTD.toFixed(2)}%`}
        sub="Weighted by allocation"
      />
      <StatCard label="Under Review" value={underReview} sub="Positions flagged" />
    </div>
  )
}
