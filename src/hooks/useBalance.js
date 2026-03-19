import { useState, useCallback, useRef } from 'react'
import { getBalance } from '../api/deapi'

export function useBalance() {
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(false)
  const abortRef = useRef(null)

  const refresh = useCallback(() => {
    // Abort any in-flight fetch
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    getBalance()
      .then((val) => {
        if (!controller.signal.aborted) setBalance(val)
      })
      .catch(() => {
        if (!controller.signal.aborted) setBalance(null)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
  }, [])

  return { balance, loading, refresh }
}
