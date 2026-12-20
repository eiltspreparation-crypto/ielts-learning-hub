import { useEffect, useState, useCallback } from 'react'
import { getState } from '../utils/storage'

/** Membaca state LocalStorage dan ikut diperbarui saat data berubah (termasuk dari tab lain). */
export function useAppState() {
  const [state, setState] = useState(getState)
  const refresh = useCallback(() => setState(getState()), [])

  useEffect(() => {
    window.addEventListener('ielts-storage', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('ielts-storage', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [refresh])

  return state
}
