import { useState, useRef, useEffect } from 'react'
import { mockPortfolio } from '../../data/mockPortfolio'
import { callClaude } from '../../utils/claudeApi'
import { exportChatToPDF } from '../../utils/pdfExport'
import EmailModal from '../shared/EmailModal'
import DemoDisclaimer from '../shared/DemoDisclaimer'

const SUGGESTED = [
  'Which clients have Asia exposure above 10%?',
  'Flag any funds with AUM under $1B',
  'What\'s the average Sharpe ratio across hedge fund positions?',
  'Which funds are under review and why might that matter?',
  'Compare YTD performance across strategies',
]

const SYSTEM = `You are a portfolio intelligence assistant for Prisminvest SA, a Swiss fund of funds manager.
You have access to the following portfolio data across all client mandates.
Answer questions analytically and concisely. Use bullet points for lists.
Flag risks clearly. Be precise with numbers.
Never make up data — only use what is provided.

Portfolio Data:
${JSON.stringify(mockPortfolio, null, 2)}`

function renderMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^• (.*)/gm, '<li>$1</li>')
    .replace(/^- (.*)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br/>')
}

function ActionBtn({ onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '3px 10px',
        background: 'transparent',
        border: '1px solid var(--border)',
        borderRadius: '2px',
        color: 'var(--text-muted)',
        fontSize: '10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        fontFamily: 'DM Sans, sans-serif',
        transition: 'all 0.15s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-gold)'; e.currentTarget.style.color = 'var(--accent-gold)' }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)' }}
    >
      {children}
    </button>
  )
}

export default function PortfolioChat({ apiKey }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [emailModal, setEmailModal] = useState(null) // { msgIndex, question, content }
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  async function handleSend(question) {
    const q = question || input.trim()
    if (!q) return
    if (!apiKey) {
      setError('Please enter your Anthropic API key in the top-right corner')
      return
    }
    setError('')
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: q }])
    setIsLoading(true)
    try {
      const reply = await callClaude({ apiKey, system: SYSTEM, user: q, maxTokens: 1500 })
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
    } catch (e) {
      setError(e.message)
    } finally {
      setIsLoading(false)
    }
  }

  function handleExportPDF(msg, i) {
    const question = messages[i - 1]?.role === 'user' ? messages[i - 1].content : ''
    exportChatToPDF(question, msg.content)
  }

  function handleOpenEmail(msg, i) {
    const question = messages[i - 1]?.role === 'user' ? messages[i - 1].content : ''
    setEmailModal({ msgIndex: i, question, content: msg.content })
  }

  const activeMsg = emailModal !== null ? messages[emailModal.msgIndex] : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Suggested chips */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Suggested Questions
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {SUGGESTED.map((s, i) => (
            <button
              key={i}
              onClick={() => handleSend(s)}
              disabled={isLoading}
              style={{
                padding: '5px 12px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border)',
                borderRadius: '2px',
                color: 'var(--text-secondary)',
                fontSize: '11px',
                cursor: 'pointer',
                transition: 'all 0.15s',
                textAlign: 'left',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-gold)'; e.currentTarget.style.color = 'var(--accent-gold)' }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)' }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', minHeight: 0, paddingRight: '4px', marginBottom: '12px' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', marginTop: '48px' }}>
            Ask anything about the portfolio data above
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.role === 'user' ? (
              <div style={{ maxWidth: '80%', padding: '10px 14px', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '13px', color: 'var(--text-primary)' }}>
                {msg.content}
              </div>
            ) : (
              <div style={{ maxWidth: '90%' }}>
                <div
                  className="ai-response"
                  style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderLeft: '3px solid var(--accent-gold)', borderRadius: '0 4px 4px 0', fontSize: '13px', color: 'var(--text-primary)', lineHeight: '1.6' }}
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                />
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px', paddingLeft: '3px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <DemoDisclaimer />
                  <ActionBtn onClick={() => handleExportPDF(msg, i)}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Export PDF
                  </ActionBtn>
                  <ActionBtn onClick={() => handleOpenEmail(msg, i)}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                    Send by Email
                  </ActionBtn>
                </div>
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '12px 16px', background: 'var(--bg-secondary)', borderLeft: '3px solid var(--accent-gold)', borderRadius: '0 4px 4px 0', width: 'fit-content' }}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="typing-dot" style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent-gold)' }} />
            ))}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div style={{ padding: '8px 12px', background: 'rgba(224,92,92,0.1)', border: '1px solid var(--danger)', borderRadius: '2px', color: 'var(--danger)', fontSize: '12px', marginBottom: '8px' }}>
          {error}
        </div>
      )}

      {/* Input bar */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder="Ask anything about your portfolio..."
          disabled={isLoading}
          style={{ flex: 1, padding: '10px 14px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-primary)', fontSize: '13px', outline: 'none', fontFamily: 'DM Sans, sans-serif' }}
        />
        <button
          onClick={() => handleSend()}
          disabled={isLoading || !input.trim()}
          style={{
            padding: '10px 20px',
            background: isLoading || !input.trim() ? 'var(--bg-tertiary)' : 'var(--accent-gold)',
            color: isLoading || !input.trim() ? 'var(--text-muted)' : '#0B1120',
            border: 'none', borderRadius: '2px',
            cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer',
            fontSize: '13px', fontWeight: 600, fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s',
          }}
        >
          Send
        </button>
      </div>

      {/* Email modal */}
      {emailModal && activeMsg && (
        <EmailModal
          isOpen={true}
          onClose={() => setEmailModal(null)}
          subject="Prisminvest — Portfolio Analysis"
          body={`${emailModal.question ? `Query: ${emailModal.question}\n\n` : ''}${activeMsg.content}\n\n—\nPrisminvest SA | Portfolio Intelligence`}
          pdfLabel="Portfolio Analysis Report"
          onDownloadPDF={() => exportChatToPDF(emailModal.question, activeMsg.content)}
        />
      )}
    </div>
  )
}
