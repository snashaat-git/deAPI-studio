import { useState } from 'react'
import { getBalance } from '../api/deapi'

export default function ApiKeyGate({ onKeySet }) {
  const [key, setKey] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!key.trim()) return
    setLoading(true)
    setError(null)
    localStorage.setItem('deapi_key', key.trim())
    try {
      await getBalance()
      onKeySet(key.trim())
    } catch (err) {
      localStorage.removeItem('deapi_key')
      const isAuth = err.message.includes('401') || err.message.toLowerCase().includes('unauthorized')
      setError(isAuth ? 'Invalid API key — check your key and try again.' : `Error: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: '#08080f' }}>
      {/* Ambient glow blobs */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)' }} />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)' }} />

      <div className="relative w-full max-w-sm">
        {/* Card */}
        <div className="rounded-2xl p-8"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 25px 50px rgba(0,0,0,0.5), 0 0 0 1px rgba(124,58,237,0.1), inset 0 1px 0 rgba(255,255,255,0.05)',
          }}>
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4c1d95)', boxShadow: '0 8px 24px rgba(124,58,237,0.4)' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="rgba(255,255,255,0.15)"/>
              </svg>
            </div>
            <h1 className="text-2xl font-bold mb-1" style={{ letterSpacing: '-0.5px' }}>
              <span className="gradient-text">deAPI Studio</span>
            </h1>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
              AI generation platform
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-2 uppercase tracking-widest"
                style={{ color: 'rgba(255,255,255,0.4)' }}>
                API Key
              </label>
              <input
                type="password"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="sk-••••••••••••••••"
                className="input-glow w-full rounded-xl px-4 py-3 text-white font-mono text-sm transition-all"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
                autoFocus
              />
            </div>

            {error && (
              <div className="rounded-xl px-4 py-3 text-sm slide-in"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!key.trim() || loading}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
              style={{
                background: key.trim() && !loading
                  ? 'linear-gradient(135deg, #7c3aed, #5b21b6)'
                  : 'rgba(255,255,255,0.06)',
                color: key.trim() && !loading ? 'white' : 'rgba(255,255,255,0.3)',
                boxShadow: key.trim() && !loading ? '0 4px 16px rgba(124,58,237,0.35)' : 'none',
                cursor: key.trim() && !loading ? 'pointer' : 'not-allowed',
              }}
            >
              {loading && <span className="spinner" />}
              {loading ? 'Verifying...' : 'Connect'}
            </button>
          </form>

          <p className="text-center text-xs mt-6" style={{ color: 'rgba(255,255,255,0.2)' }}>
            Your key is stored only in your browser
          </p>
        </div>
      </div>
    </div>
  )
}
