import { useState, useEffect } from 'react'
import ModelSelector from '../ModelSelector'
import { Label, TextArea, NumberInput, FileDropzone, ErrorAlert, SectionDivider, SubmitRow } from './FormField'
import { submitTxt2Audio, estimatePrice } from '../../api/deapi'

const FORMATS = ['mp3', 'wav', 'ogg', 'pcm']
const SAMPLE_RATES = [8000, 16000, 22050, 24000, 44100, 48000]
const MODES = [
  { value: 'preset', label: 'Preset voice' },
  { value: 'custom_voice', label: 'Custom voice' },
  { value: 'voice_clone', label: 'Voice clone' },
  { value: 'voice_design', label: 'Voice design' },
]

const selectStyle = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.1)',
  color: 'white',
}

export default function Txt2AudioForm({ onJobStart }) {
  const [text, setText] = useState('')
  const [model, setModel] = useState('')
  const [modelInfo, setModelInfo] = useState(null)
  const [lang, setLang] = useState('')
  const [voice, setVoice] = useState('')
  const [mode, setMode] = useState('preset')
  const [speed, setSpeed] = useState(1.0)
  const [format, setFormat] = useState('mp3')
  const [sampleRate, setSampleRate] = useState(24000)
  const [refAudio, setRefAudio] = useState(null)
  const [refText, setRefText] = useState('')
  const [instruct, setInstruct] = useState('')
  const [price, setPrice] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const languages = modelInfo?.languages || []
  const selectedLang = languages.find((l) => l.slug === lang)
  const voicePresets = selectedLang?.voice_presets || []

  // Reset lang/voice when model changes
  useEffect(() => {
    setLang('')
    setVoice('')
  }, [modelInfo])

  // Auto-select first lang when model loads
  useEffect(() => {
    if (languages.length > 0 && !lang) {
      setLang(languages[0].slug)
    }
  }, [languages])

  // Auto-select first voice when lang changes
  useEffect(() => {
    if (voicePresets.length > 0) setVoice(voicePresets[0].name)
    else setVoice('')
  }, [lang])

  useEffect(() => {
    if (!model || !text) { setPrice(null); return }
    const t = setTimeout(async () => {
      try {
        const p = await estimatePrice('txt2audio', { text, model, lang: lang || 'en', speed, format, sample_rate: sampleRate })
        setPrice(p)
      } catch (_) {}
    }, 600)
    return () => clearTimeout(t)
  }, [model, text, lang, speed, format, sampleRate])

  async function handleSubmit() {
    if (!model || !text || !lang) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('text', text)
      fd.append('model', model)
      fd.append('lang', lang)
      fd.append('speed', speed)
      fd.append('format', format)
      fd.append('sample_rate', sampleRate)
      fd.append('mode', mode)
      if (voice) fd.append('voice', voice)
      if (mode === 'voice_clone' && refAudio) fd.append('ref_audio', refAudio)
      if (refText) fd.append('ref_text', refText)
      if (instruct) fd.append('instruct', instruct)
      const data = await submitTxt2Audio(fd)
      onJobStart({ ...data, task: 'txt2audio', prompt: text.slice(0, 80) })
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
          inferenceType="txt2audio"
          value={model}
          onChange={(slug, info) => { setModel(slug); setModelInfo(info) }}
        />
      </div>

      <div>
        <Label>Text to speak</Label>
        <TextArea value={text} onChange={setText} placeholder="Enter the text you want to convert to speech..." rows={5} />
        <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.25)' }}>{text.length} characters</p>
      </div>

      <SectionDivider label="Voice" />

      {/* Language */}
      <div>
        <Label>Language</Label>
        <div className="relative">
          <select value={lang} onChange={(e) => setLang(e.target.value)}
            className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm appearance-none"
            style={selectStyle}>
            <option value="" style={{ background: '#1a1a2e' }}>Select language…</option>
            {languages.map((l) => (
              <option key={l.slug} value={l.slug} style={{ background: '#1a1a2e' }}>{l.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Mode */}
      <div>
        <Label>Voice mode</Label>
        <div className="grid grid-cols-2 gap-2">
          {MODES.map((m) => (
            <button key={m.value} onClick={() => setMode(m.value)}
              className="px-3 py-2 rounded-xl text-xs font-medium transition-all text-left"
              style={{
                background: mode === m.value ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                border: mode === m.value ? '1px solid rgba(124,58,237,0.4)' : '1px solid rgba(255,255,255,0.08)',
                color: mode === m.value ? '#c4b5fd' : 'rgba(255,255,255,0.4)',
              }}>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preset voice selector */}
      {mode === 'preset' && voicePresets.length > 0 && (
        <div>
          <Label>Voice preset</Label>
          <div className="relative">
            <select value={voice} onChange={(e) => setVoice(e.target.value)}
              className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm appearance-none"
              style={selectStyle}>
              {voicePresets.map((v) => (
                <option key={v.name} value={v.name} style={{ background: '#1a1a2e' }}>{v.display_name || v.name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Voice clone ref audio */}
      {mode === 'voice_clone' && (
        <div className="space-y-3">
          <FileDropzone label="Reference audio *" accept="audio/*" onChange={setRefAudio} file={refAudio} />
          <div>
            <Label>Reference transcript (optional)</Label>
            <TextArea value={refText} onChange={setRefText} placeholder="Transcript of the reference audio…" rows={2} />
          </div>
        </div>
      )}

      {/* Voice design instruct */}
      {mode === 'voice_design' && (
        <div>
          <Label>Voice instructions</Label>
          <TextArea value={instruct} onChange={setInstruct} placeholder="Describe the voice style, tone, accent…" rows={2} />
        </div>
      )}

      <SectionDivider label="Output" />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Format</Label>
          <div className="relative">
            <select value={format} onChange={(e) => setFormat(e.target.value)}
              className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm appearance-none"
              style={selectStyle}>
              {FORMATS.map((f) => (
                <option key={f} value={f} style={{ background: '#1a1a2e' }}>{f.toUpperCase()}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <Label>Sample rate</Label>
          <div className="relative">
            <select value={sampleRate} onChange={(e) => setSampleRate(Number(e.target.value))}
              className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm appearance-none"
              style={selectStyle}>
              {SAMPLE_RATES.map((r) => (
                <option key={r} value={r} style={{ background: '#1a1a2e' }}>{(r / 1000).toFixed(r % 1000 ? 2 : 0)}kHz</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <NumberInput label="Speed" value={speed} onChange={setSpeed} min={0.5} max={2.0} step={0.05} />

      {error && <ErrorAlert message={error} />}

      <SubmitRow onSubmit={handleSubmit} loading={loading} price={price} disabled={!model || !text || !lang} />
    </div>
  )
}
