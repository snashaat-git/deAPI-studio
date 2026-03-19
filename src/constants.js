export const TASK_GROUPS = [
  {
    label: 'Image',
    tasks: [
      { id: 'txt2img',  label: 'Text → Image',   icon: '🖼️' },
      { id: 'img2img',  label: 'Image → Image',   icon: '🔄' },
    ],
  },
  {
    label: 'Video',
    tasks: [
      { id: 'txt2video', label: 'Text → Video',   icon: '🎬' },
      { id: 'img2video', label: 'Image → Video',  icon: '🎥' },
    ],
  },
  {
    label: 'Audio',
    tasks: [
      { id: 'txt2audio',      label: 'Text → Speech',  icon: '🎙️' },
      { id: 'txt2music',      label: 'Text → Music',   icon: '🎵' },
      { id: 'audiofile2txt',  label: 'Audio → Text',   icon: '📝' },
    ],
  },
]

export const TASKS = TASK_GROUPS.flatMap((g) => g.tasks)
export const TASK_LABELS = Object.fromEntries(TASKS.map((t) => [t.id, t.label]))
