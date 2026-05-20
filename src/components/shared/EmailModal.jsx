import { useState, useEffect } from 'react'

const btnBase = {
  padding: '9px 18px',
  borderRadius: '2px',
  fontSize: '13px',
  fontFamily: 'DM Sans, sans-serif',
  fontWeight: 500,
  cursor: 'pointer',
  border: 'none',
}

export default function EmailModal({ isOpen, onClose, subject, body, onDownloadPDF, pdfLabel }) {
  const [recipients, setRecipients] = useState([])
  const [inputVal, setInputVal] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (isOpen) { setRecipients([]); setInputVal(''); setStatus('idle'); setErrorMsg('') }
  }, [isOpen])

  if (!isOpen) return null

  function addRecipient() {
    const trimmed = inputVal.trim()
    if (!trimmed || recipients.includes(trimmed)) return
    setRecipients((prev) => [...prev, trimmed])
    setInputVal('')
  }

  function removeRecipient(email) {
    setRecipients((prev) => prev.filter((e) => e !== email))
  }

  async function handleSend() {
    if (!recipients.length) return
    setStatus('sending')
    setErrorMsg('')

    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: recipients, subject, message: body }),
      })
      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error || 'Send failed')
      setStatus('success')
    } catch (e) {
      setStatus('error')
      setErrorMsg(e.message || 'Failed to send. Make sure the email server is running.')
    }
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 500,
        background: 'rgba(0,0,0,0.65)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        backdropFilter: 'blur(3px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '500px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '4px',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '16px', color: 'var(--text-primary)' }}>Send by Email</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{pdfLabel}</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '20px', lineHeight: 1 }}>×</button>
        </div>

        <div style={{ padding: '20px' }}>
          {/* Demo mode banner */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', background: 'rgba(232,169,74,0.08)', border: '1px solid rgba(232,169,74,0.3)', borderRadius: '2px', marginBottom: '16px' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2" style={{ flexShrink: 0 }}>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <span style={{ fontSize: '12px', color: 'var(--warning)', fontWeight: 500 }}>
              Unavailable in this demo — email sending is disabled
            </span>
          </div>
          {status === 'success' ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(46,204,143,0.15)', border: '1px solid var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div style={{ color: 'var(--text-primary)', fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>
                Email{recipients.length > 1 ? 's' : ''} sent
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '20px' }}>
                Delivered to: {recipients.join(', ')}
              </div>
              <button onClick={onClose} style={{ ...btnBase, background: 'var(--bg-tertiary)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>Close</button>
            </div>
          ) : (
            <>
              {/* Recipients */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Recipients</div>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '8px' }}>
                  <input
                    type="email"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addRecipient() } }}
                    placeholder="name@example.com — press Enter to add"
                    style={{
                      flex: 1, padding: '8px 10px',
                      background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '2px',
                      color: 'var(--text-primary)', fontSize: '12px', fontFamily: 'DM Sans, sans-serif', outline: 'none',
                    }}
                  />
                  <button
                    onClick={addRecipient}
                    disabled={!inputVal.trim()}
                    style={{ ...btnBase, padding: '8px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: inputVal.trim() ? 'pointer' : 'not-allowed', opacity: inputVal.trim() ? 1 : 0.5 }}
                  >
                    Add
                  </button>
                </div>

                {recipients.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {recipients.map((email) => (
                      <div key={email} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '3px 8px', background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.3)', borderRadius: '2px' }}>
                        <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', color: 'var(--accent-gold)' }}>{email}</span>
                        <button onClick={() => removeRecipient(email)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1, padding: 0 }}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Subject */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Subject</div>
                <div style={{ padding: '7px 10px', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: '2px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {subject}
                </div>
              </div>

              {/* Optional PDF download */}
              {onDownloadPDF && (
                <div style={{ marginBottom: '16px' }}>
                  <button
                    onClick={onDownloadPDF}
                    style={{ ...btnBase, width: '100%', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '8px' }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Also download PDF
                  </button>
                </div>
              )}

              {status === 'error' && (
                <div style={{ padding: '8px 12px', background: 'rgba(224,92,92,0.1)', border: '1px solid var(--danger)', borderRadius: '2px', color: 'var(--danger)', fontSize: '12px', marginBottom: '12px' }}>
                  {errorMsg}
                </div>
              )}

              {/* Actions */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={onClose} style={{ ...btnBase, flex: 1, background: 'var(--bg-tertiary)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                  Cancel
                </button>
                <button
                  disabled
                  style={{
                    ...btnBase, flex: 2,
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-muted)',
                    fontWeight: 700,
                    cursor: 'not-allowed',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    opacity: 0.5,
                  }}
                >
                  {status === 'sending' ? (
                    <>
                      <div style={{ width: '12px', height: '12px', border: '2px solid rgba(0,0,0,0.3)', borderTopColor: '#0B1120', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                      Sending...
                    </>
                  ) : (
                    <>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                      Send Email{recipients.length > 1 ? ` (${recipients.length})` : ''}
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
