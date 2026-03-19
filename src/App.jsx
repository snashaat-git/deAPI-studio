import { useState } from 'react'
import ApiKeyGate from './components/ApiKeyGate'
import Header from './components/Header'
import JobQueue from './components/JobQueue'
import Txt2ImgForm from './components/forms/Txt2ImgForm'
import Img2ImgForm from './components/forms/Img2ImgForm'
import Txt2VideoForm from './components/forms/Txt2VideoForm'
import Img2VideoForm from './components/forms/Img2VideoForm'
import Txt2AudioForm from './components/forms/Txt2AudioForm'
import Txt2MusicForm from './components/forms/Txt2MusicForm'
import AudioFile2TxtForm from './components/forms/AudioFile2TxtForm'
import { useJobTracker } from './hooks/useJobTracker'
import { resetPusher } from './api/websocket'
import { clearModelsCache } from './hooks/useModels'
import { TASK_GROUPS } from './constants'

const FORM_MAP = {
  txt2img:      Txt2ImgForm,
  img2img:      Img2ImgForm,
  txt2video:    Txt2VideoForm,
  img2video:    Img2VideoForm,
  txt2audio:    Txt2AudioForm,
  txt2music:    Txt2MusicForm,
  audiofile2txt: AudioFile2TxtForm,
}

export default function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('deapi_key'))
  const [activeTab, setActiveTab] = useState('txt2img')
  const { jobs, addJob, clearJobs } = useJobTracker()

  function handleChangeKey() {
    localStorage.removeItem('deapi_key')
    resetPusher()
    clearModelsCache()
    clearJobs()
    setApiKey(null)
  }

  function handleJobStart(jobData) {
    addJob(jobData, localStorage.getItem('deapi_key'))
  }

  if (!apiKey) {
    return <ApiKeyGate onKeySet={setApiKey} />
  }

  const ActiveForm = FORM_MAP[activeTab]

  return (
    <div className="flex flex-col" style={{ height: '100vh', background: '#08080f' }}>
      <Header onChangeKey={handleChangeKey} />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 flex-shrink-0 flex flex-col"
          style={{ borderRight: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.015)' }}>

          {/* Task groups nav */}
          <nav className="flex-shrink-0 p-2 space-y-3"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {TASK_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-widest"
                  style={{ color: 'rgba(255,255,255,0.2)' }}>
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.tasks.map((task) => (
                    <button
                      key={task.id}
                      onClick={() => setActiveTab(task.id)}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-left transition-all"
                      style={{
                        background: activeTab === task.id ? 'rgba(124,58,237,0.15)' : 'transparent',
                        border: activeTab === task.id ? '1px solid rgba(124,58,237,0.25)' : '1px solid transparent',
                        color: activeTab === task.id ? '#c4b5fd' : 'rgba(255,255,255,0.4)',
                      }}
                    >
                      <span className="text-base leading-none">{task.icon}</span>
                      <span className="text-sm font-medium">{task.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          {/* Form */}
          <div className="flex-1 overflow-y-auto p-4">
            {ActiveForm && <ActiveForm onJobStart={handleJobStart} />}
          </div>
        </aside>

        {/* Results panel */}
        <main className="flex-1 overflow-y-auto p-6">
          <JobQueue jobs={jobs} onClear={clearJobs} />
        </main>
      </div>
    </div>
  )
}
