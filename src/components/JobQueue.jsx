import JobCard from './JobCard'

export default function JobQueue({ jobs, onClear }) {
  if (jobs.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 select-none">
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center"
          style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.15)' }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(124,58,237,0.5)" strokeWidth="1.5">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
          </svg>
        </div>
        <div className="text-center">
          <p className="text-sm font-medium mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>No generations yet</p>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>
            Submit a job from the panel on the left
          </p>
        </div>
      </div>
    )
  }

  const active = jobs.filter((j) => j.status === 'pending' || j.status === 'processing')
  const done = jobs.filter((j) => j.status === 'done' || j.status === 'error')

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Active jobs */}
      {active.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="pulse-dot" style={{ background: '#60a5fa' }} />
            <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.35)' }}>
              In Progress ({active.length})
            </h2>
          </div>
          {active.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      )}

      {/* Completed jobs */}
      {done.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.35)' }}>
              Results ({done.length})
            </h2>
            <button
              onClick={onClear}
              className="text-xs transition-colors"
              style={{ color: 'rgba(255,255,255,0.2)' }}
              onMouseEnter={e => e.target.style.color = 'rgba(255,255,255,0.5)'}
              onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.2)'}
            >
              Clear all
            </button>
          </div>
          {done.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      )}
    </div>
  )
}
