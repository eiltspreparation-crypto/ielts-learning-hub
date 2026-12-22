import { useEffect, useState } from 'react'
import { loadPackage } from '../utils/mockPackages'

/** Isi paket mock test: { data, error, retry }. data null selama dimuat. */
export function useMockPackage(id) {
  const [state, setState] = useState({ id: null, data: null, error: false })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    loadPackage(id).then(
      (data) => live && setState({ id, data, error: false }),
      () => live && setState({ id, data: null, error: true }),
    )
    return () => { live = false }
  }, [id, attempt])
  const current = state.id === id ? state : { data: null, error: false }
  return { data: current.data, error: current.error, retry: () => { setState({ id: null, data: null, error: false }); setAttempt((n) => n + 1) } }
}
