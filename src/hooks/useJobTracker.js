import { useState, useCallback, useRef, useEffect } from 'react'
import { getStatus } from '../api/deapi'
import { subscribeToJob } from '../api/websocket'

export function useJobTracker() {
  const [jobs, setJobs] = useState([])
  const wsRefs = useRef({})
  const pollRefs = useRef({})
  const timeoutRefs = useRef({})

  // Cleanup all subscriptions and intervals on unmount
  useEffect(() => {
    return () => {
      Object.values(wsRefs.current).forEach((s) => s.unsubscribe())
      Object.values(pollRefs.current).forEach(clearInterval)
      Object.values(timeoutRefs.current).forEach(clearTimeout)
    }
  }, [])

  const updateJob = useCallback((id, patch) => {
    setJobs((prev) => {
      const job = prev.find((j) => j.id === id)
      if (!job) return prev
      // Skip update if nothing changed
      if (
        job.status === patch.status &&
        job.progress === patch.progress &&
        job.previewUrl === patch.previewUrl &&
        job.resultUrl === patch.resultUrl &&
        job.result === patch.result
      ) return prev
      return prev.map((j) => (j.id === id ? { ...j, ...patch } : j))
    })
  }, [])

  function startPolling(id) {
    const interval = setInterval(async () => {
      try {
        const data = await getStatus(id)
        updateJob(id, {
          status: data.status,
          progress: data.progress ?? null,
          previewUrl: data.preview ?? null,
          resultUrl: data.result_url ?? null,
          result: data.result ?? null,
          error: data.error ?? null,
        })
        if (data.status === 'done' || data.status === 'error') {
          clearInterval(interval)
          delete pollRefs.current[id]
        }
      } catch (err) {
        clearInterval(interval)
        delete pollRefs.current[id]
        updateJob(id, { status: 'error', error: err.message })
      }
    }, 3000)
    pollRefs.current[id] = interval
  }

  const addJob = useCallback((jobData, apiKey, onComplete) => {
    const { request_id, client_id, task, prompt } = jobData
    const job = {
      id: request_id,
      clientId: client_id,
      task,
      prompt,
      status: 'pending',
      progress: null,
      previewUrl: null,
      resultUrl: null,
      result: null,
      error: null,
      createdAt: Date.now(),
    }

    setJobs((prev) => [job, ...prev])

    let wsConnected = false

    try {
      const sub = subscribeToJob(client_id, request_id, apiKey, (update) => {
        wsConnected = true
        updateJob(request_id, update)
        if (update.status === 'done' || update.status === 'error') {
          sub.unsubscribe()
          delete wsRefs.current[request_id]
          // Clear fallback timeout since WS worked
          clearTimeout(timeoutRefs.current[request_id])
          delete timeoutRefs.current[request_id]
          if (update.status === 'done' && onComplete) onComplete()
        }
      })
      wsRefs.current[request_id] = sub

      // Fallback: if no WS event after 5s, start polling
      const fallbackTimeout = setTimeout(() => {
        delete timeoutRefs.current[request_id]
        if (!wsConnected) {
          sub.unsubscribe()
          delete wsRefs.current[request_id]
          startPolling(request_id)
        }
      }, 5000)
      timeoutRefs.current[request_id] = fallbackTimeout
    } catch (_) {
      startPolling(request_id)
    }
  }, [updateJob])

  const clearJobs = useCallback(() => {
    Object.values(wsRefs.current).forEach((s) => s.unsubscribe())
    Object.values(pollRefs.current).forEach(clearInterval)
    Object.values(timeoutRefs.current).forEach(clearTimeout)
    wsRefs.current = {}
    pollRefs.current = {}
    timeoutRefs.current = {}
    setJobs([])
  }, [])

  return { jobs, addJob, clearJobs }
}
