import { useState } from 'react'
import ModelSelector from '../ModelSelector'
import { Label, FileDropzone, ErrorAlert, SubmitRow } from './FormField'
import { submitAudioFile2Txt } from '../../api/deapi'

export default function AudioFile2TxtForm({ onJobStart }) {
  const [audio, setAudio] = useState(null)
  const [model, setModel] = useState('')
  const [includeTs, setIncludeTs] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit() {
    if (!audio) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('audio', audio)
      fd.append('include_ts', includeTs)
      fd.append('return_result_in_response', true)
      if (model) fd.append('model', model)
      const data = await submitAudioFile2Txt(fd)
      onJobStart({ ...data, task: 'audiofile2txt', prompt: audio.name })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label>Model <span style={{ color: 'rgba(255,255,255,0.3)', textTransform: 'none', letterSpacing: 'normal' }}>(optional)</span></Label>
        <ModelSelector
          inferenceType="audiofile2txt"
          value={model}
          onChange={(slug) => setModel(slug)}
        />
      </div>

      <FileDropzone label="Audio file" accept="audio/*,video/*" onChange={setAudio} file={audio} />

      {/* Timestamps toggle */}
      <button
        onClick={() => setIncludeTs(!includeTs)}
        className="flex items-center gap-3 w-full px-3.5 py-3 rounded-xl transition-all text-left"
        style={{
          background: includeTs ? 'rgba(124,58,237,0.1)' : 'rgba(255,255,255,0.03)',
          border: includeTs ? '1px solid rgba(124,58,237,0.3)' : '1px solid rgba(255,255,255,0.08)',
        }}
      >
        {/* Checkbox */}
        <div className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
          style={{
            background: includeTs ? '#7c3aed' : 'rgba(255,255,255,0.08)',
            border: includeTs ? 'none' : '1px solid rgba(255,255,255,0.2)',
          }}>
          {includeTs && (
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          )}
        </div>
        <div>
          <p className="text-sm font-medium" style={{ color: includeTs ? '#c4b5fd' : 'rgba(255,255,255,0.6)' }}>
            Include timestamps
          </p>
          <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Add [MM:SS] time markers to the transcription
          </p>
        </div>
      </button>

      {/* Info card */}
      <div className="rounded-xl px-3.5 py-3 text-xs space-y-1"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <p style={{ color: 'rgba(255,255,255,0.5)' }}>
          Supports MP3, WAV, M4A, FLAC, OGG, and most video formats.
          The transcription will appear directly in the result panel.
        </p>
      </div>

      {error && <ErrorAlert message={error} />}

      <SubmitRow onSubmit={handleSubmit} loading={loading} disabled={!audio} />
    </div>
  )
}
