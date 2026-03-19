import { useState, useEffect } from 'react'
import ModelSelector from '../ModelSelector'
import { Label, TextArea, NumberInput, FileDropzone, ErrorAlert, SectionDivider, SubmitRow } from './FormField'
import { submitTxt2Music, estimatePrice } from '../../api/deapi'

const FORMATS = ['mp3', 'wav', 'flac']
const KEY_SCALES = [
  'C major', 'C minor', 'C# major', 'C# minor',
  'D major', 'D minor', 'Eb major', 'Eb minor',
  'E major', 'E minor', 'F major', 'F minor',
  'F# major', 'F# minor', 'G major', 'G minor',
  'Ab major', 'Ab minor', 'A major', 'A minor',
  'Bb major', 'Bb minor', 'B major', 'B minor',
]
const TIME_SIGNATURES = [3, 4, 6]

const selectStyle = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: 'white',
}

export default function Txt2MusicForm({ onJobStart }) {
  const [caption, setCaption] = useState('')
  const [lyrics, setLyrics] = useState('')
  const [model, setModel] = useState('')
  const [modelInfo, setModelInfo] = useState(null)
  const [duration, setDuration] = useState(30)
  const [inferenceSteps, setInferenceSteps] = useState(50)
  const [guidanceScale, setGuidanceScale] = useState(7)
  const [seed, setSeed] = useState(-1)
  const [format, setFormat] = useState('mp3')
  const [bpm, setBpm] = useState(120)
  const [keyScale, setKeyScale] = useState('')
  const [timeSignature, setTimeSignature] = useState(4)
  const [vocalLanguage, setVocalLanguage] = useState('')
  const [refAudio, setRefAudio] = useState(null)
  const [price, setPrice] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const limits = modelInfo?.info?.limits || {}

  useEffect(() => {
    if (!model || !caption) { setPrice(null); return }
    const t = setTimeout(async () => {
      try {
        const p = await estimatePrice('txt2music', { caption, model, lyrics: lyrics || ' ', duration, inference_steps: inferenceSteps, guidance_scale: guidanceScale, seed, format })
        setPrice(p)
      } catch (_) {}
    }, 600)
    return () => clearTimeout(t)
  }, [model, caption, duration, inferenceSteps, guidanceScale, seed, format])

  async function handleSubmit() {
    if (!model || !caption) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('caption', caption)
      fd.append('model', model)
      fd.append('lyrics', lyrics || ' ')
      fd.append('duration', duration)
      fd.append('inference_steps', inferenceSteps)
      fd.append('guidance_scale', guidanceScale)
      fd.append('seed', seed)
      fd.append('format', format)
      if (bpm) fd.append('bpm', bpm)
      if (keyScale) fd.append('keyscale', keyScale)
      fd.append('timesignature', timeSignature)
      if (vocalLanguage) fd.append('vocal_language', vocalLanguage)
      if (refAudio) fd.append('reference_audio', refAudio)
      const data = await submitTxt2Music(fd)
      onJobStart({ ...data, task: 'txt2music', prompt: caption.slice(0, 80) })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label>Model</Label>
        <ModelSelector
          inferenceType="txt2music"
          value={model}
          onChange={(slug, info) => { setModel(slug); setModelInfo(info) }}
        />
      </div>

      <div>
        <Label>Style / caption</Label>
        <TextArea value={caption} onChange={setCaption}
          placeholder="Describe the music style, mood, instruments… e.g. 'upbeat jazz piano with light drums'" rows={3} />
      </div>

      <div>
        <Label>Lyrics <span style={{ color: 'rgba(255,255,255,0.3)', textTransform: 'none', letterSpacing: 'normal' }}>(optional)</span></Label>
        <TextArea value={lyrics} onChange={setLyrics}
          placeholder="Enter song lyrics, or leave blank for instrumental…" rows={4} />
      </div>

      <SectionDivider label="Parameters" />

      <NumberInput
        label={`Duration — ${duration}s`}
        value={duration}
        onChange={setDuration}
        min={limits.min_duration || 5}
        max={limits.max_duration || 240}
      />

      <NumberInput label="BPM" value={bpm} onChange={setBpm} min={40} max={240} />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Key</Label>
          <div className="relative">
            <select value={keyScale} onChange={(e) => setKeyScale(e.target.value)}
              className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm appearance-none"
              style={selectStyle}>
              <option value="" style={{ background: '#1a1a2e' }}>Auto</option>
              {KEY_SCALES.map((k) => (
                <option key={k} value={k} style={{ background: '#1a1a2e' }}>{k}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <Label>Time signature</Label>
          <div className="relative">
            <select value={timeSignature} onChange={(e) => setTimeSignature(Number(e.target.value))}
              className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm appearance-none"
              style={selectStyle}>
              {TIME_SIGNATURES.map((t) => (
                <option key={t} value={t} style={{ background: '#1a1a2e' }}>{t}/4</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div>
        <Label>Output format</Label>
        <div className="flex gap-2">
          {FORMATS.map((f) => (
            <button key={f} onClick={() => setFormat(f)}
              className="flex-1 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all"
              style={{
                background: format === f ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                border: format === f ? '1px solid rgba(124,58,237,0.4)' : '1px solid rgba(255,255,255,0.08)',
                color: format === f ? '#c4b5fd' : 'rgba(255,255,255,0.4)',
              }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Advanced toggle */}
      <button onClick={() => setShowAdvanced(!showAdvanced)}
        className="flex items-center gap-1.5 text-xs transition-colors"
        style={{ color: showAdvanced ? 'rgba(167,139,250,0.8)' : 'rgba(255,255,255,0.3)' }}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
          style={{ transform: showAdvanced ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}>
          <polyline points="9 18 15 12 9 6"/>
        </svg>
        Advanced
      </button>

      {showAdvanced && (
        <div className="space-y-4 slide-in">
          <div className="grid grid-cols-2 gap-4">
            <NumberInput label="Inference steps" value={inferenceSteps} onChange={setInferenceSteps} min={1} max={200} />
            <NumberInput label="Guidance scale" value={guidanceScale} onChange={setGuidanceScale} min={1} max={20} step={0.5} />
          </div>
          <NumberInput label="Seed  (-1 = random)" value={seed} onChange={setSeed} min={-1} max={2147483647} />
          <div>
            <Label>Vocal language (optional)</Label>
            <input value={vocalLanguage} onChange={(e) => setVocalLanguage(e.target.value)}
              placeholder="e.g. en, fr, es…"
              className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm transition-all"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }} />
          </div>
          <FileDropzone label="Reference audio (optional)" accept="audio/*" onChange={setRefAudio} file={refAudio} />
        </div>
      )}

      {error && <ErrorAlert message={error} />}

      <SubmitRow onSubmit={handleSubmit} loading={loading} price={price} disabled={!model || !caption} />
    </div>
  )
}
