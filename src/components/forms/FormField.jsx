// Shared UI primitives for generation forms

const inputBase = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: 'white',
}

export function Label({ children }) {
  return (
    <label className="block text-xs font-medium mb-1.5 uppercase tracking-widest"
      style={{ color: 'rgba(255,255,255,0.4)' }}>
      {children}
    </label>
  )
}

export function TextArea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm transition-all resize-none"
      style={{ ...inputBase, placeholderColor: 'rgba(255,255,255,0.2)' }}
    />
  )
}

export function NumberInput({ value, onChange, min, max, step = 1, label }) {
  return (
    <div>
      {label && (
        <div className="flex items-center justify-between mb-1.5">
          <Label>{label}</Label>
          <span className="text-xs font-mono font-semibold" style={{ color: '#a78bfa' }}>{value}</span>
        </div>
      )}
      <input
        type="range"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min={min}
        max={max}
        step={step}
        className="w-full"
      />
    </div>
  )
}

export function TextInput({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm transition-all"
      style={inputBase}
    />
  )
}

export function FileDropzone({ label, accept, onChange, file, preview }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <label className="group flex flex-col items-center justify-center w-full rounded-xl cursor-pointer transition-all overflow-hidden"
        style={{
          height: file ? 'auto' : '88px',
          background: 'rgba(255,255,255,0.03)',
          border: '1.5px dashed rgba(255,255,255,0.1)',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)'; e.currentTarget.style.background = 'rgba(124,58,237,0.05)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = file ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}>
        {file ? (
          <div className="w-full p-2">
            {preview ? (
              <img src={preview} alt="preview" className="w-full max-h-32 object-contain rounded-lg" />
            ) : null}
            <div className="text-center py-2">
              <span className="text-xs font-medium" style={{ color: '#a78bfa' }}>{file.name}</span>
              <span className="text-xs ml-1.5" style={{ color: 'rgba(255,255,255,0.3)' }}>
                {(file.size / 1024).toFixed(1)} KB · click to change
              </span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 p-4">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>Drop or click to upload</span>
          </div>
        )}
        <input type="file" accept={accept} onChange={(e) => onChange(e.target.files[0] || null)} className="hidden" />
      </label>
    </div>
  )
}

export function ErrorAlert({ message }) {
  return (
    <div className="rounded-xl px-3.5 py-2.5 text-sm slide-in"
      style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
      {message}
    </div>
  )
}

export function NegativePromptToggle({ value, onChange, show, onToggle }) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="flex items-center gap-1.5 text-xs transition-colors"
        style={{ color: show ? 'rgba(167,139,250,0.8)' : 'rgba(255,255,255,0.3)' }}
      >
        <svg
          width="10" height="10" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="3"
          style={{ transform: show ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}>
          <polyline points="9 18 15 12 9 6"/>
        </svg>
        Negative prompt
      </button>
      {show && (
        <div className="mt-2 slide-in">
          <TextArea value={value} onChange={onChange} placeholder="What to avoid in the output..." rows={2} />
        </div>
      )}
    </div>
  )
}

export function SectionDivider({ label }) {
  return (
    <div className="flex items-center gap-2 pt-1">
      <span className="text-xs uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.25)' }}>{label}</span>
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
    </div>
  )
}

export function SubmitRow({ onSubmit, loading, price, disabled }) {
  return (
    <div className="pt-1 space-y-2">
      <button
        onClick={onSubmit}
        disabled={loading || disabled}
        className="w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
        style={{
          background: !disabled && !loading
            ? 'linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)'
            : 'rgba(255,255,255,0.06)',
          color: !disabled && !loading ? 'white' : 'rgba(255,255,255,0.25)',
          boxShadow: !disabled && !loading ? '0 4px 20px rgba(124,58,237,0.35)' : 'none',
          cursor: disabled || loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? (
          <>
            <span className="spinner" />
            Generating...
          </>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
            Generate
          </>
        )}
      </button>
      {price != null && (
        <p className="text-center text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
          Estimated cost: <span className="font-mono" style={{ color: '#a78bfa' }}>${Number(price).toFixed(5)}</span>
        </p>
      )}
    </div>
  )
}
