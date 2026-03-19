import { useState } from 'react'
import ModelSelector from '../ModelSelector'
import { Label, NumberInput, TextArea, FileDropzone, NegativePromptToggle, ErrorAlert, SectionDivider, SubmitRow } from './FormField'
import { submitImg2Img } from '../../api/deapi'

export default function Img2ImgForm({ onJobStart }) {
  const [prompt, setPrompt] = useState('')
  const [negPrompt, setNegPrompt] = useState('')
  const [showNeg, setShowNeg] = useState(false)
  const [model, setModel] = useState('')
  const [modelInfo, setModelInfo] = useState(null)
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [steps, setSteps] = useState(4)
  const [seed, setSeed] = useState(-1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleImageChange(file) {
    setImage(file)
    if (file) {
      const url = URL.createObjectURL(file)
      setImagePreview(url)
    } else {
      setImagePreview(null)
    }
  }

  async function handleSubmit() {
    if (!model || !prompt || !image) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('prompt', prompt)
      fd.append('model', model)
      fd.append('steps', steps)
      fd.append('seed', seed)
      fd.append('image', image)
      if (negPrompt) fd.append('negative_prompt', negPrompt)
      const data = await submitImg2Img(fd)
      onJobStart({ ...data, task: 'img2img', prompt })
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
          inferenceType="img2img"
          value={model}
          onChange={(slug, info) => { setModel(slug); setModelInfo(info) }}
        />
      </div>

      <FileDropzone label="Input Image" accept="image/*" onChange={handleImageChange} file={image} preview={imagePreview} />

      <div>
        <Label>Prompt</Label>
        <TextArea value={prompt} onChange={setPrompt} placeholder="Describe the transformation..." />
      </div>

      <NegativePromptToggle value={negPrompt} onChange={setNegPrompt} show={showNeg} onToggle={() => setShowNeg(!showNeg)} />

      <SectionDivider label="Parameters" />

      <div className="grid grid-cols-2 gap-4">
        <NumberInput label="Steps" value={steps} onChange={setSteps} min={1} max={limits.max_steps || 50} />
        <NumberInput label="Seed  (-1 = random)" value={seed} onChange={setSeed} min={-1} max={2147483647} />
      </div>

      {error && <ErrorAlert message={error} />}

      <SubmitRow onSubmit={handleSubmit} loading={loading} disabled={!model || !prompt || !image} />
    </div>
  )
}
