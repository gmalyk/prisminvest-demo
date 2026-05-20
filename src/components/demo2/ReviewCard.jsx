import { exportCardToPDF } from '../../utils/pdfExport'
import EmailModal from '../shared/EmailModal'
import DemoDisclaimer from '../shared/DemoDisclaimer'
import { useState } from 'react'

const SAMPLE_DATA = {
  fundName: "Pelham Capital Long/Short Europe",
  strategy: "Long/Short Equity — European Focus",
  manager: "Ross Turner & Derivatives Team",
  aum: "USD 890M",
  inceptionDate: "March 2009",
  performance: {
    ytd: "+5.6%",
    oneYear: "+9.2%",
    sinceInception: "+14.7% p.a.",
    sharpe: "1.2",
    maxDrawdown: "-12.4%",
  },
  terms: {
    managementFee: "1.5%",
    performanceFee: "20% above HWM",
    liquidity: "Quarterly with 65-day notice",
    minInvestment: "USD 5,000,000",
  },
  keyRisks: [
    "Concentrated book — top 10 positions represent ~65% of gross exposure",
    "UK/Europe macro sensitivity; Brexit-related regulatory divergence ongoing",
    "Short book underperformed in momentum-driven rallies of 2023–2024",
  ],
  analystNotes: "Pelham demonstrates strong fundamental research capabilities with an experienced team averaging 18 years in European equities. The strategy's moderate AUM ($890M) provides operational flexibility uncommon in larger peers, enabling meaningful position sizing in mid-cap ideas. For a FoF context, the quarterly liquidity with 65-day notice is acceptable given the strategy's liquidity profile, though the concentrated long book warrants close monitoring during risk-off environments.",
  recommendation: "Proceed to Full DD",
  recommendationRationale: "Attractive risk-adjusted returns, experienced team, and appropriate size for meaningful FoF allocation — full operational and legal due diligence recommended before subscription.",
}

const CARD_ID = 'review-card-content'

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent-gold)', fontWeight: 600, marginBottom: '8px', paddingBottom: '6px', borderBottom: '1px solid var(--border)' }}>
        {title}
      </div>
      {children}
    </div>
  )
}

function Field({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4px' }}>
      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', color: 'var(--text-primary)' }}>{value || '—'}</span>
    </div>
  )
}

function buildEmailBody(d) {
  return `MANAGER REVIEW CARD — Prisminvest SA

Fund: ${d.fundName || '—'}
Strategy: ${d.strategy || '—'}
Manager: ${d.manager || '—'}
AUM: ${d.aum || '—'}
Inception: ${d.inceptionDate || '—'}

PERFORMANCE
YTD: ${d.performance?.ytd || '—'} | 1Y: ${d.performance?.oneYear || '—'} | Since Inception: ${d.performance?.sinceInception || '—'}
Sharpe: ${d.performance?.sharpe || '—'} | Max DD: ${d.performance?.maxDrawdown || '—'}

TERMS
Management Fee: ${d.terms?.managementFee || '—'}
Performance Fee: ${d.terms?.performanceFee || '—'}
Liquidity: ${d.terms?.liquidity || '—'}
Min. Investment: ${d.terms?.minInvestment || '—'}

KEY RISKS
${(d.keyRisks || []).map((r) => `• ${r}`).join('\n')}

PRISMINVEST NOTES
${d.analystNotes || '—'}

RECOMMENDATION: ${d.recommendation || '—'}
${d.recommendationRationale || ''}

—
Prisminvest SA | Due Diligence`
}

export default function ReviewCard({ data, isPlaceholder }) {
  const d = data || (isPlaceholder ? null : SAMPLE_DATA)
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  const [emailOpen, setEmailOpen] = useState(false)
  const [exporting, setExporting] = useState(false)

  async function handleDownloadPDF() {
    setExporting(true)
    await exportCardToPDF(CARD_ID, d?.fundName)
    setExporting(false)
  }

  if (isPlaceholder) {
    return (
      <div style={{ border: '1px dashed var(--border)', borderRadius: '4px', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '13px', gap: '8px' }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.3 }}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <span style={{ opacity: 0.5 }}>Upload a document to generate a manager review</span>
      </div>
    )
  }

  const recColor = d.recommendation === 'Proceed to Full DD' ? 'var(--success)' : d.recommendation === 'Watch' ? 'var(--warning)' : 'var(--danger)'

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Action bar above card */}
        <div className="no-print" style={{ display: 'flex', gap: '8px', marginBottom: '10px', justifyContent: 'flex-end' }}>
          <button
            onClick={handleDownloadPDF}
            disabled={exporting}
            style={{ padding: '6px 14px', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: '2px', color: exporting ? 'var(--text-muted)' : 'var(--text-secondary)', fontSize: '12px', cursor: exporting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'DM Sans, sans-serif' }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            {exporting ? 'Generating...' : 'Download PDF'}
          </button>
          <button
            onClick={() => setEmailOpen(true)}
            style={{ padding: '6px 14px', background: 'var(--accent-gold)', border: 'none', borderRadius: '2px', color: '#0B1120', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'DM Sans, sans-serif' }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            Send by Email
          </button>
        </div>

        {/* Card content — captured for PDF */}
        <div
          id={CARD_ID}
          className="print-card"
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '4px', padding: '20px', overflowY: 'auto', flex: 1 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '18px', color: 'var(--text-primary)', marginBottom: '2px' }}>Manager Review Card</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Prisminvest SA — Due Diligence</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: 'var(--text-muted)' }}>{today}</div>
            <DemoDisclaimer />
          </div>
          </div>

          <Section title="Fund Information">
            <Field label="Fund Name" value={d.fundName} />
            <Field label="Strategy" value={d.strategy} />
            <Field label="Manager / PM" value={d.manager} />
            <Field label="AUM" value={d.aum} />
            <Field label="Inception Date" value={d.inceptionDate} />
          </Section>

          <Section title="Performance Summary">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '8px' }}>
              {[{ l: 'YTD', v: d.performance?.ytd }, { l: '1 Year', v: d.performance?.oneYear }, { l: 'Since Inception', v: d.performance?.sinceInception }].map(({ l, v }) => (
                <div key={l} style={{ background: 'var(--bg-tertiary)', padding: '8px', borderRadius: '2px', textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>{l}</div>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '14px', color: 'var(--accent-gold)' }}>{v || '—'}</div>
                </div>
              ))}
            </div>
            <Field label="Sharpe Ratio" value={d.performance?.sharpe} />
            <Field label="Max Drawdown" value={d.performance?.maxDrawdown} />
          </Section>

          <Section title="Terms">
            <Field label="Management Fee" value={d.terms?.managementFee} />
            <Field label="Performance Fee" value={d.terms?.performanceFee} />
            <Field label="Liquidity" value={d.terms?.liquidity} />
            <Field label="Min. Investment" value={d.terms?.minInvestment} />
          </Section>

          <Section title="Key Risks">
            <ul style={{ paddingLeft: '16px', margin: 0 }}>
              {(d.keyRisks || []).map((r, i) => (
                <li key={i} style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px', lineHeight: '1.5' }}>{r}</li>
              ))}
            </ul>
          </Section>

          <Section title="Prisminvest Notes">
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>{d.analystNotes}</p>
          </Section>

          <Section title="Recommendation">
            <div style={{ padding: '10px 14px', borderRadius: '2px', border: `1px solid ${recColor}`, background: `${recColor}18`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', fontWeight: 600, color: recColor, whiteSpace: 'nowrap' }}>{d.recommendation}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{d.recommendationRationale}</span>
            </div>
          </Section>
        </div>
      </div>

      <EmailModal
        isOpen={emailOpen}
        onClose={() => setEmailOpen(false)}
        subject={`Prisminvest — Manager Review: ${d.fundName || 'Fund'}`}
        body={buildEmailBody(d)}
        pdfLabel={`Manager Review Card — ${d.fundName || 'Fund'}`}
        onDownloadPDF={handleDownloadPDF}
      />
    </>
  )
}
