import { useState } from 'react'
import { mockPortfolio } from '../../data/mockPortfolio'

const COLUMNS = [
  { key: 'client', label: 'Client' },
  { key: 'fundName', label: 'Fund' },
  { key: 'strategy', label: 'Strategy' },
  { key: 'geography', label: 'Geography' },
  { key: 'allocation', label: 'Alloc %' },
  { key: 'ytdReturn', label: 'YTD %' },
  { key: 'status', label: 'Status' },
]

export default function PortfolioTable() {
  const [sortKey, setSortKey] = useState('client')
  const [sortDir, setSortDir] = useState('asc')

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sorted = [...mockPortfolio].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey]
    if (typeof av === 'number') return sortDir === 'asc' ? av - bv : bv - av
    return sortDir === 'asc'
      ? String(av).localeCompare(String(bv))
      : String(bv).localeCompare(String(av))
  })

  return (
    <div style={{ overflowY: 'auto', maxHeight: '380px', border: '1px solid var(--border)', borderRadius: '4px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
        <thead style={{ position: 'sticky', top: 0, backgroundColor: 'var(--bg-tertiary)' }}>
          <tr>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                onClick={() => handleSort(col.key)}
                style={{
                  padding: '10px 12px',
                  textAlign: 'left',
                  color: sortKey === col.key ? 'var(--accent-gold)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  userSelect: 'none',
                  whiteSpace: 'nowrap',
                  fontSize: '11px',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  borderBottom: '1px solid var(--border)',
                  fontWeight: 500,
                }}
              >
                {col.label}
                {sortKey === col.key && (
                  <span style={{ marginLeft: '4px' }}>{sortDir === 'asc' ? '↑' : '↓'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr
              key={i}
              style={{
                borderBottom: '1px solid var(--border)',
                transition: 'background 0.1s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-tertiary)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <td style={{ padding: '9px 12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{row.client}</td>
              <td style={{ padding: '9px 12px', color: 'var(--text-primary)', fontWeight: 500 }}>{row.fundName}</td>
              <td style={{ padding: '9px 12px', color: 'var(--text-secondary)' }}>{row.strategy}</td>
              <td style={{ padding: '9px 12px', color: 'var(--text-secondary)' }}>{row.geography}</td>
              <td style={{ padding: '9px 12px', fontFamily: 'JetBrains Mono, monospace', color: 'var(--text-primary)' }}>
                {row.allocation.toFixed(1)}%
              </td>
              <td
                style={{
                  padding: '9px 12px',
                  fontFamily: 'JetBrains Mono, monospace',
                  color: row.ytdReturn >= 0 ? 'var(--success)' : 'var(--danger)',
                }}
              >
                {row.ytdReturn >= 0 ? '+' : ''}{row.ytdReturn.toFixed(1)}%
              </td>
              <td style={{ padding: '9px 12px' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    fontSize: '11px',
                    fontWeight: 500,
                    backgroundColor: row.status === 'Active' ? 'rgba(46, 204, 143, 0.15)' : 'rgba(232, 169, 74, 0.15)',
                    color: row.status === 'Active' ? 'var(--success)' : 'var(--warning)',
                    border: `1px solid ${row.status === 'Active' ? 'rgba(46,204,143,0.3)' : 'rgba(232,169,74,0.3)'}`,
                  }}
                >
                  {row.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
