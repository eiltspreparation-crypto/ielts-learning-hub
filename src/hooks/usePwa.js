import { useEffect, useState } from 'react'
import { canInstall, onInstallChange, promptInstall, isStandalone } from '../utils/pwa'

/** Status PWA: bisa diinstal, sudah terinstal (mode standalone), dan online/offline. */
export function usePwa() {
  const [installable, setInstallable] = useState(canInstall)
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine))
  useEffect(() => onInstallChange(setInstallable), [])
  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])
  return { installable, installed: isStandalone(), online, install: promptInstall }
}
