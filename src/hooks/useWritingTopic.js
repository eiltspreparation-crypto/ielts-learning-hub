import { useEffect, useState } from 'react'
import { writingTopics } from '../data/writingTopics'
import { loadPackage } from '../utils/mockPackages'

/** Soal Writing dari bank latihan atau dari paket mock test (id "P001-W1"): { topic, loading }. */
export function useWritingTopic(id) {
  const local = writingTopics.find((t) => t.id === id)
  const [, pkg, part] = /^P(\d{3})-W([12])$/.exec(id ?? '') ?? []
  const [state, setState] = useState({ id: null, topic: null })
  useEffect(() => {
    if (!pkg) return
    let live = true
    loadPackage(`PKT-${pkg}`).then((p) => p[`writing${part}`], () => null).then((topic) => live && setState({ id, topic }))
    return () => { live = false }
  }, [id, pkg, part])
  if (local || !pkg) return { topic: local ?? null, loading: false }
  return state.id === id ? { topic: state.topic, loading: false } : { topic: null, loading: true }
}
