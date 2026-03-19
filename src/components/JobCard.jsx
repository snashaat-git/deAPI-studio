import { TASK_LABELS } from '../constants'

const STATUS_CONFIG = {
  pending: { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.2)', label: 'Queued' },
  processing: { color: '#60a5fa', bg: 'rgba(96,165,250,0.1)', border: 'rgba(96,165,250,0.2)', label: 'Processing' },
  done: { color: '#34d399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.2)', label: 'Done' },
  error: { color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.2)', label: 'Error' },
}

function isVideo(task)  { return task === 'txt2video' || task === 'img2video' }
function isAudio(task)  { return task === 'txt2audio' || task === 'txt2music' }
function isTextResult(task) { return task === 'audiofile2txt' }

function handleDownload(job) {
  const a = document.createElement('a')
  a.href = job.resultUrl
  a.download = `deapi-${job.task}-${job.id.slice(0, 8)}`
  a.target = '_blank'
  a.click()
}

export default function JobCard({ job }) {
  const cfg = STATUS_CONFIG[job.status] || STATUS_CONFIG.pending
  const hasResult = Boolean(job.resultUrl) || Boolean(job.result)
  const hasPreview = Boolean(job.previewUrl) && !hasResult
  const isProcessing = job.status === 'processing'

  return (
    <div className="rounded-2xl overflow-hidden slide-in"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: `1px solid ${isProcessing ? 'rgba(96,165,250,0.2)' : 'rgba(255,255,255,0.07)'}`,
        boxShadow: isProcessing ? '0 0 20px rgba(96,165,250,0.05)' : 'none',
      }}>

      {/* Progress bar (top) */}
      {isProcessing && (
        <div className="h-0.5" style={{ background: 'rgba(255,255,255,0.05)' }}>
          <div
            className="h-full progress-bar transition-all duration-500"
            style={{ width: `${Math.min(100, job.progress ?? 5)}%` }}
          />
        </div>
      )}

      {/* Main content */}
      <div className="p-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.25)' }}>
                {TASK_LABELS[job.task] || job.task}
              </span>
              {/* Status chip */}
              <span className="flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full"
                style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
                {isProcessing && <span className="pulse-dot" style={{ background: cfg.color }} />}
                {cfg.label}
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)' }}>
              {job.prompt.length > 120 ? job.prompt.slice(0, 120) + '…' : job.prompt}
            </p>
          </div>

          {/* Progress % */}
          {isProcessing && job.progress != null && (
            <span className="text-sm font-semibold font-mono flex-shrink-0" style={{ color: '#60a5fa' }}>
              {Math.round(job.progress)}%
            </span>
          )}
        </div>

        {/* Live preview */}
        {hasPreview && (
          <div className="rounded-xl overflow-hidden mb-3"
            style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
            <img
              src={job.previewUrl}
              alt="preview"
              className="w-full object-cover"
              style={{ maxHeight: '280px', opacity: 0.75, filter: 'blur(0.5px)' }}
            />
            <div className="px-3 py-1.5 flex items-center gap-1.5"
              style={{ background: 'rgba(0,0,0,0.4)' }}>
              <span className="pulse-dot" style={{ background: '#60a5fa' }} />
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>Live preview</span>
            </div>
          </div>
        )}

        {/* Final result */}
        {hasResult && (
          <div className="rounded-xl overflow-hidden"
            style={{ border: '1px solid rgba(255,255,255,0.08)' }}>

            {/* Video */}
            {isVideo(job.task) && job.resultUrl && (
              <video src={job.resultUrl} controls className="w-full" style={{ maxHeight: '360px' }} />
            )}

            {/* Image */}
            {!isVideo(job.task) && !isAudio(job.task) && !isTextResult(job.task) && job.resultUrl && (
              <img
                src={job.resultUrl}
                alt="result"
                className="w-full object-cover cursor-zoom-in"
                style={{ maxHeight: '360px' }}
                onClick={() => window.open(job.resultUrl, '_blank')}
              />
            )}

            {/* Audio player */}
            {isAudio(job.task) && job.resultUrl && (
              <div className="p-4" style={{ background: 'rgba(124,58,237,0.06)' }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.3)' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#a78bfa">
                      <path d="M9 18V5l12-2v13M9 18c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-2c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z"/>
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: '#c4b5fd' }}>
                      {job.task === 'txt2music' ? 'Generated music' : 'Generated speech'}
                    </p>
                    <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>Ready to play</p>
                  </div>
                </div>
                <audio src={job.resultUrl} controls className="w-full" style={{ height: '36px' }} />
              </div>
            )}

            {/* Transcription text */}
            {isTextResult(job.task) && job.result && (
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                    <polyline points="10 9 9 9 8 9"/>
                  </svg>
                  <span className="text-xs font-medium" style={{ color: '#a78bfa' }}>Transcription</span>
                </div>
                <div className="rounded-xl p-3 text-sm leading-relaxed max-h-64 overflow-y-auto"
                  style={{ background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.75)', fontFamily: 'inherit', whiteSpace: 'pre-wrap' }}>
                  {job.result}
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(job.result)}
                  className="mt-2 flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-all"
                  style={{ color: '#a78bfa', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                  </svg>
                  Copy text
                </button>
              </div>
            )}

            {/* Footer with download (skip for text results) */}
            {!isTextResult(job.task) && job.resultUrl && (
              <div className="flex items-center justify-between px-3 py-2"
                style={{ background: 'rgba(0,0,0,0.3)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.25)' }}>
                  {job.id.slice(0, 12)}…
                </span>
                <button
                  onClick={() => handleDownload(job)}
                  className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg transition-all"
                  style={{ color: '#a78bfa', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                    <polyline points="7 10 12 15 17 10"/>
                    <line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  Download
                </button>
              </div>
            )}
          </div>
        )}

        {/* Error */}
        {job.error && (
          <div className="rounded-xl px-3.5 py-2.5 text-xs mt-2"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
            {job.error}
          </div>
        )}
      </div>
    </div>
  )
}
