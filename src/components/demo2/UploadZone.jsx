import { useRef } from 'react'

export default function UploadZone({ file, dragging, onDrag, onDrop, onFileSelect, onClear }) {
  const inputRef = useRef()

  function handleDragOver(e) {
    e.preventDefault()
    onDrag(true)
  }

  function handleDragLeave() {
    onDrag(false)
  }

  function handleDrop(e) {
    e.preventDefault()
    onDrag(false)
    const f = e.dataTransfer.files[0]
    onDrop(f)
  }

  function handleChange(e) {
    onFileSelect(e.target.files[0])
  }

  return (
    <div>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !file && inputRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? 'var(--accent-gold)' : file ? 'var(--success)' : 'var(--border)'}`,
          borderRadius: '4px',
          padding: '32px',
          textAlign: 'center',
          cursor: file ? 'default' : 'pointer',
          backgroundColor: dragging ? 'rgba(201,168,76,0.05)' : 'var(--bg-secondary)',
          transition: 'all 0.15s',
          marginBottom: '12px',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          style={{ display: 'none' }}
          onChange={handleChange}
        />
        {file ? (
          <div>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="1.5" style={{ marginBottom: '8px' }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <div style={{ color: 'var(--text-primary)', fontSize: '13px', fontWeight: 500 }}>{file.name}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '4px' }}>
              {(file.size / 1024).toFixed(0)} KB
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onClear() }}
              style={{ marginTop: '8px', fontSize: '11px', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Remove
            </button>
          </div>
        ) : (
          <div>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" style={{ marginBottom: '10px' }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <line x1="9" y1="15" x2="12" y2="12" />
              <line x1="15" y1="15" x2="12" y2="12" />
            </svg>
            <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '4px' }}>
              Drop a fund DDQ or factsheet here
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>PDF only · click to browse</div>
          </div>
        )}
      </div>
      <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
        Document is processed in memory only. Nothing is stored.
      </div>
    </div>
  )
}
