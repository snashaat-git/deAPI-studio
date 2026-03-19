import { useState, useEffect } from 'react'
import { getModels } from '../api/deapi'

const cache = {}

// Call this when the API key changes so stale models aren't shown
export function clearModelsCache() {
  Object.keys(cache).forEach((k) => delete cache[k])
}

export function useModels(inferenceType) {
  const [models, setModels] = useState(cache[inferenceType] || [])
  const [loading, setLoading] = useState(!cache[inferenceType])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (cache[inferenceType]) {
      setModels(cache[inferenceType])
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)
    getModels(inferenceType)
      .then((data) => {
        if (cancelled) return
        cache[inferenceType] = data
        setModels(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [inferenceType])

  return { models, loading, error }
}
