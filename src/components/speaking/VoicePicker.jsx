import { useAppState } from '../../hooks/useAppState'
import { saveSettings } from '../../utils/storage'
import { TTS_VOICES, validVoice } from '../../utils/tts'
import { AvatarToggle } from './ExaminerAvatar'

export default function VoicePicker() {
  const { settings } = useAppState()
  const current = validVoice(settings.examinerVoice)
  return (
    <fieldset className="flex flex-wrap items-center gap-2 text-sm">
      <legend className="mb-1 font-medium">Suara penguji</legend>
      {Object.entries(TTS_VOICES).map(([id, v]) => (
        <label key={id} className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700">
          <input type="radio" name="examinerVoice" className="accent-brand-600" checked={current === id} onChange={() => saveSettings({ examinerVoice: id })} /> {v.label}
        </label>
      ))}
      <AvatarToggle />
    </fieldset>
  )
}
