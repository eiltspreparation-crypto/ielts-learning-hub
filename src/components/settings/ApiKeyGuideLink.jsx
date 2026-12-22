import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

/** Tautan ke panduan API key. newTab: dipakai di halaman yang isinya hilang bila ditinggalkan (rekaman, percakapan). */
export default function ApiKeyGuideLink({ newTab = false }) {
  return (
    <Link to="/settings/api-key" target={newTab ? '_blank' : undefined} className="btn-ghost -ml-2 mt-1 px-2">
      Cara memasang API key sendiri (gratis){newTab && ', tab baru'} <ArrowRight size={14} />
    </Link>
  )
}
