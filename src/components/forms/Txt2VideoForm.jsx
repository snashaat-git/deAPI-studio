import { useState, useEffect } from 'react'
import ModelSelector from '../ModelSelector'
import { Label, TextArea, NumberInput, NegativePromptToggle, ErrorAlert, SectionDivider, SubmitRow } from './FormField'
import { submitTxt2Video, estimatePrice } from '../../api/deapi'

const DEFAULTS = { width: 512, height: 512, steps: 4, guidance: 7, seed: -1, frames: 24, fps: 8 }

export default function Txt2VideoForm({ onJobStart }) {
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
  const [frames, setFrames] = useState(DEFAULTS.frames)
  const [fps, setFps] = useState(DEFAULTS.fps)
  const [price, setPrice] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!model || !prompt) { setPrice(null); return }
    const t = setTimeout(async () => {
      try {
        const p = await estimatePrice('txt2video', { prompt, model, width, height, steps, guidance, seed, frames, fps })
        setPrice(p)
      } catch (_) {}
    }, 600)
    return () => clearTimeout(t)
  }, [model, prompt, width, height, steps, guidance, seed, frames, fps])

  async function handleSubmit() {
    if (!model || !prompt) return
    setLoading(true)
    setError(null)
    try {
      const params = { prompt, model, width, height, steps, guidance, seed, frames, fps }
      if (negPrompt) params.negative_prompt = negPrompt
      const data = await submitTxt2Video(params)
      onJobStart({ ...data, task: 'txt2video', prompt })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const limits = modelInfo?.info?.limits || {}

  return (
    <div className="space-y-4">
      <div>
        <Label>Model</Label>
        <ModelSelector
          inferenceType="txt2video"
          value={model}
          onChange={(slug, info) => { setModel(slug); setModelInfo(info) }}
        />
      </div>

      <div>
        <Label>Prompt</Label>
        <TextArea value={prompt} onChange={setPrompt} placeholder="Describe your video scene..." rows={4} />
      </div>

      <NegativePromptToggle value={negPrompt} onChange={setNegPrompt} show={showNeg} onToggle={() => setShowNeg(!showNeg)} />

      <SectionDivider label="Parameters" />

      <div className="grid grid-cols-2 gap-4">
        <NumberInput label="Width" value={width} onChange={setWidth} min={limits.min_width || 256} max={limits.max_width || 1280} step={64} />
        <NumberInput label="Height" value={height} onChange={setHeight} min={limits.min_height || 256} max={limits.max_height || 1280} step={64} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <NumberInput label="Steps" value={steps} onChange={setSteps} min={1} max={limits.max_steps || 50} />
        <NumberInput label="Guidance" value={guidance} onChange={setGuidance} min={1} max={20} step={0.5} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <NumberInput label="Frames" value={frames} onChange={setFrames} min={8} max={limits.max_frames || 120} />
        <NumberInput label="FPS" value={fps} onChange={setFps} min={1} max={60} />
      </div>

      <NumberInput label="Seed  (-1 = random)" value={seed} onChange={setSeed} min={-1} max={2147483647} />

      {error && <ErrorAlert message={error} />}

      <SubmitRow onSubmit={handleSubmit} loading={loading} price={price} disabled={!model || !prompt} />
    </div>
  )
}
