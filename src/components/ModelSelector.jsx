import { useModels } from '../hooks/useModels'

export default function ModelSelector({ inferenceType, value, onChange }) {
  const { models, loading, error } = useModels(inferenceType)

  if (error) {
    return (
      <div className="rounded-xl px-3 py-2 text-xs slide-in"
        style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
        Failed to load models: {error}
      </div>
    )
  }

  return (
    <div className="relative">
      <select
        value={value}
        disabled={loading}
        onChange={(e) => {
          const model = models.find((m) => m.slug === e.target.value)
          onChange(e.target.value, model)
        }}
        className="input-glow w-full rounded-xl px-3 py-2.5 text-sm appearance-none cursor-pointer transition-all pr-8"
        style={{
          background: loading ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          color: loading ? 'rgba(255,255,255,0.3)' : 'white',
        }}
      >
        <option value="" style={{ background: '#1a1a2e' }}>
          {loading ? 'Loading models...' : `Select model (${models.length})`}
        </option>
        {models.map((m) => (
          <option key={m.slug} value={m.slug} style={{ background: '#1a1a2e' }}>
            {m.name}
          </option>
        ))}
      </select>
      {/* Chevron icon */}
      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
        style={{ color: 'rgba(255,255,255,0.3)' }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </div>
    </div>
  )
}
