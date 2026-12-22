/**
 * aiLogic.js — penilaian AI lewat Firebase AI Logic (Gemini Developer API, paket gratis).
 * Pengguna tidak perlu API key; permintaan dilindungi App Check (reCAPTCHA Enterprise).
 * Dimuat hanya saat dipakai. Aktif bila isAiLogicEnabled() (lihat src/config/firebase.js).
 */
import { aiLogicConfig, isAiLogicEnabled } from '../config/firebase'
import { getFirebaseApp } from './cloud'

let ready = null

function setup() {
  ready ??= Promise.all([getFirebaseApp(), import('firebase/ai'), import('firebase/app-check')])
    .then(([app, ai, check]) => {
      check.initializeAppCheck(app, { provider: new check.ReCaptchaEnterpriseProvider(aiLogicConfig.siteKey), isTokenAutoRefreshEnabled: true })
      return { ai, instance: ai.getAI(app, { backend: new ai.GoogleAIBackend() }) }
    })
    .catch((err) => { ready = null; throw err })
  return ready
}

/** Jalankan satu permintaan dan kembalikan teks JSON dari model. */
export async function runAiLogic(prompt, schema, { signal, model: name = aiLogicConfig.model } = {}) {
  if (!isAiLogicEnabled()) throw new Error('Penilaian AI belum diaktifkan di aplikasi ini.')
  const { ai, instance } = await setup()
  const model = ai.getGenerativeModel(instance, {
    model: name,
    systemInstruction: prompt.system,
    generationConfig: { responseMimeType: 'application/json', responseJsonSchema: schema },
  })
  const res = await model.generateContent(prompt.audio ? [{ inlineData: prompt.audio }, prompt.user] : prompt.user, { signal })
  return res.response.text()
}
