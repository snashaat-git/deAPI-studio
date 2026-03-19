import { useEffect } from 'react'
import { useBalance } from '../hooks/useBalance'

export default function Header({ onChangeKey }) {
  const { balance, loading, refresh } = useBalance()

  useEffect(() => { refresh() }, [])

  const key = localStorage.getItem('deapi_key') || ''
  const maskedKey = key ? `${key.slice(0, 4)}${'•'.repeat(8)}${key.slice(-4)}` : ''

  return (
    <header className="flex items-center justify-between px-5 h-14 flex-shrink-0"
      style={{
        background: 'rgba(255,255,255,0.02)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
      }}>
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #5b21b6)', boxShadow: '0 4px 10px rgba(124,58,237,0.4)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <span className="font-semibold text-sm tracking-tight gradient-text">deAPI Studio</span>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* Balance chip */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Balance</span>
          {loading ? (
            <span className="shimmer w-12 h-3 rounded" style={{ display: 'inline-block' }} />
          ) : balance !== null ? (
            <span className="text-xs font-semibold font-mono" style={{ color: '#a78bfa' }}>
              ${Number(balance).toFixed(4)}
            </span>
          ) : (
            <button onClick={refresh} className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>—</button>
          )}
        </div>

        {/* API key badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.35)', letterSpacing: '0.05em' }}>
            {maskedKey}
          </span>
          <button
            onClick={onChangeKey}
            className="text-xs font-medium transition-colors"
            style={{ color: '#8b5cf6' }}
            onMouseEnter={e => e.target.style.color = '#a78bfa'}
            onMouseLeave={e => e.target.style.color = '#8b5cf6'}
          >
            Change
          </button>
        </div>
      </div>
    </header>
  )
}
