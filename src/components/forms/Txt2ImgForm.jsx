import { useState, useEffect } from 'react'
import ModelSelector from '../ModelSelector'
import { Label, TextArea, NumberInput, NegativePromptToggle, ErrorAlert, SectionDivider, SubmitRow } from './FormField'
import { submitTxt2Img, estimatePrice, boostPrompt } from '../../api/deapi'

const DEFAULTS = { width: 1024, height: 1024, steps: 4, guidance: 7, seed: -1 }

export default function Txt2ImgForm({ onJobStart }) {
  const [prompt, setPrompt] = useState('')
  const [negPrompt, setNegPrompt] = useState('')
  const [showNeg, setShowNeg] = useState(false)
  const [model, setModel] = useState('')
  const [modelInfo, setModelInfo] = useState(null)
  const [width, setWidth] = useState(DEFAULTS.width)
  const [height, setHeight] = useState(DEFAULTS.height)
  const [steps, setSteps] = useState(DEFAULTS.steps)
  const [guidance, setGuidance] = useState(DEFAULTS.guidance)
  const [seed, setSeed] = useState(DEFAULTS.seed)
  const [lora, setLora] = useState('')
  const [price, setPrice] = useState(null)
  const [loading, setLoading] = useState(false)
  const [boosting, setBoosting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const d = modelInfo?.info?.defaults
    if (!d) return
    if (d.width) setWidth(d.width)
    if (d.height) setHeight(d.height)
    if (d.steps) setSteps(d.steps)
  }, [modelInfo])

  useEffect(() => {
    if (!model || !prompt) { setPrice(null); return }
    const t = setTimeout(async () => {
      try {
        const p = await estimatePrice('txt2img', { prompt, model, width, height, steps, guidance, seed })
        setPrice(p)
      } catch (_) {}
    }, 600)
    return () => clearTimeout(t)
  }, [model, prompt, width, height, steps, guidance, seed])

  async function handleBoost() {
    if (!prompt) return
    setBoosting(true)
    setError(null)
    try {
      const data = await boostPrompt(prompt, negPrompt)
      if (data?.prompt) setPrompt(data.prompt)
      if (data?.negative_prompt) { setNegPrompt(data.negative_prompt); setShowNeg(true) }
    } catch (err) {
      setError(`Boost failed: ${err.message}`)
    } finally {
      setBoosting(false)
    }
  }

  async function handleSubmit() {
    if (!model || !prompt) return
    setLoading(true)
    setError(null)
    try {
      const params = { prompt, model, width, height, steps, guidance, seed }
      if (negPrompt) params.negative_prompt = negPrompt
      if (lora) params.loras = [{ name: lora, strength: 1 }]
      const data = await submitTxt2Img(params)
      onJobStart({ ...data, task: 'txt2img', prompt })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const limits = modelInfo?.info?.limits || {}

  return (
    <div className="space-y-4">
      {/* Model */}
      <div>
        <Label>Model</Label>
        <ModelSelector
          inferenceType="txt2img"
          value={model}
          onChange={(slug, info) => { setModel(slug); setModelInfo(info); setLora('') }}
        />
      </div>

      {/* Prompt */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <Label>Prompt</Label>
          <button
            onClick={handleBoost}
            disabled={!prompt || boosting}
            className="flex items-center gap-1 text-xs font-medium transition-all px-2.5 py-1 rounded-lg"
            style={{
              background: prompt && !boosting ? 'rgba(124,58,237,0.15)' : 'transparent',
              color: prompt && !boosting ? '#a78bfa' : 'rgba(255,255,255,0.2)',
              border: '1px solid',
              borderColor: prompt && !boosting ? 'rgba(124,58,237,0.3)' : 'transparent',
            }}
          >
            {boosting ? <><span className="spinner" style={{ width: '10px', height: '10px' }} /> Boosting</> : '✦ Boost'}
          </button>
        </div>
        <TextArea value={prompt} onChange={setPrompt} placeholder="Describe your image in detail..." rows={4} />
      </div>

      <NegativePromptToggle value={negPrompt} onChange={setNegPrompt} show={showNeg} onToggle={() => setShowNeg(!showNeg)} />

      {/* LoRA */}
      {modelInfo?.loras?.length > 0 && (
        <div>
          <Label>LoRA</Label>
          <div className="relative">
            <select
              value={lora}
              onChange={(e) => setLora(e.target.value)}
              className="input-glow w-full rounded-xl px-3.5 py-2.5 text-sm appearance-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white' }}
            >
              <option value="" style={{ background: '#1a1a2e' }}>None</option>
              {modelInfo.loras.map((l) => (
                <option key={l.name} value={l.name} style={{ background: '#1a1a2e' }}>{l.display_name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <SectionDivider label="Parameters" />

      {/* Dimensions */}
      <div className="grid grid-cols-2 gap-4">
        <NumberInput label="Width" value={width} onChange={setWidth} min={limits.min_width || 256} max={limits.max_width || 2048} step={64} />
        <NumberInput label="Height" value={height} onChange={setHeight} min={limits.min_height || 256} max={limits.max_height || 2048} step={64} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <NumberInput label="Steps" value={steps} onChange={setSteps} min={1} max={limits.max_steps || 50} />
        <NumberInput label="Guidance" value={guidance} onChange={setGuidance} min={1} max={20} step={0.5} />
      </div>

      <NumberInput label="Seed  (-1 = random)" value={seed} onChange={setSeed} min={-1} max={2147483647} />

      {error && <ErrorAlert message={error} />}

      <SubmitRow onSubmit={handleSubmit} loading={loading} price={price} disabled={!model || !prompt} />
    </div>
  )
}
