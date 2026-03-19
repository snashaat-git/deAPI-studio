import { useState } from 'react'
import ModelSelector from '../ModelSelector'
import { Label, TextArea, NumberInput, FileDropzone, NegativePromptToggle, ErrorAlert, SectionDivider, SubmitRow } from './FormField'
import { submitImg2Video } from '../../api/deapi'

const DEFAULTS = { width: 512, height: 512, steps: 4, guidance: 7, seed: -1, frames: 24, fps: 8 }

export default function Img2VideoForm({ onJobStart }) {
  const [prompt, setPrompt] = useState('')
  const [negPrompt, setNegPrompt] = useState('')
  const [showNeg, setShowNeg] = useState(false)
  const [model, setModel] = useState('')
  const [modelInfo, setModelInfo] = useState(null)
  const [firstFrame, setFirstFrame] = useState(null)
  const [firstPreview, setFirstPreview] = useState(null)
  const [lastFrame, setLastFrame] = useState(null)
  const [lastPreview, setLastPreview] = useState(null)
  const [width, setWidth] = useState(DEFAULTS.width)
  const [height, setHeight] = useState(DEFAULTS.height)
  const [steps, setSteps] = useState(DEFAULTS.steps)
  const [guidance, setGuidance] = useState(DEFAULTS.guidance)
  const [seed, setSeed] = useState(DEFAULTS.seed)
  const [frames, setFrames] = useState(DEFAULTS.frames)
  const [fps, setFps] = useState(DEFAULTS.fps)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleFirstFrame(file) {
    setFirstFrame(file)
    setFirstPreview(file ? URL.createObjectURL(file) : null)
  }
  function handleLastFrame(file) {
    setLastFrame(file)
    setLastPreview(file ? URL.createObjectURL(file) : null)
  }

  async function handleSubmit() {
    if (!model || !prompt || !firstFrame) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('prompt', prompt)
      fd.append('model', model)
      fd.append('width', width)
      fd.append('height', height)
      fd.append('steps', steps)
      fd.append('guidance', guidance)
      fd.append('seed', seed)
      fd.append('frames', frames)
      fd.append('fps', fps)
      fd.append('first_frame_image', firstFrame)
      if (lastFrame) fd.append('last_frame_image', lastFrame)
      if (negPrompt) fd.append('negative_prompt', negPrompt)
      const data = await submitImg2Video(fd)
      onJobStart({ ...data, task: 'img2video', prompt })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const limits = modelInfo?.info?.limits || {}
  const supportsLastFrame = modelInfo?.info?.features?.supports_last_frame

  return (
    <div className="space-y-4">
      <div>
        <Label>Model</Label>
        <ModelSelector
          inferenceType="img2video"
          value={model}
          onChange={(slug, info) => { setModel(slug); setModelInfo(info) }}
        />
      </div>

      <div className={`grid gap-3 ${supportsLastFrame ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <FileDropzone label="First Frame" accept="image/*" onChange={handleFirstFrame} file={firstFrame} preview={firstPreview} />
        {supportsLastFrame && (
          <FileDropzone label="Last Frame" accept="image/*" onChange={handleLastFrame} file={lastFrame} preview={lastPreview} />
        )}
      </div>

      <div>
        <Label>Prompt</Label>
        <TextArea value={prompt} onChange={setPrompt} placeholder="Describe the motion or animation..." />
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

      <SubmitRow onSubmit={handleSubmit} loading={loading} disabled={!model || !prompt || !firstFrame} />
    </div>
  )
}
