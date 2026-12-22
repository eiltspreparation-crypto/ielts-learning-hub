/** Worker suara Kokoro langsung, agar halaman tidak macet. Model (Apache 2.0) diunduh dari Hugging Face dan disimpan di cache browser. */
import { KokoroTTS, env } from 'kokoro-js'
// Mesin ONNX disajikan dari situs ini sendiri, bukan dari CDN pihak ketiga
import wasm from '../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.wasm?url'
import mjs from '../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.mjs?url'

env.wasmPaths = { wasm, mjs }

let model = null
const load = () => {
  model ??= KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
    dtype: 'q8', device: 'wasm',
    progress_callback: (p) => { if (p.status === 'progress' && p.file?.endsWith('.onnx')) postMessage({ progress: p.progress / 100 }) },
  }).catch((err) => { model = null; throw err })
  return model
}

onmessage = async ({ data: { id, text, voice } }) => {
  try {
    const tts = await load()
    if (!text) return postMessage({ id })
    const audio = await tts.generate(text, { voice, speed: 0.95 })
    postMessage({ id, blob: audio.toBlob(), seconds: audio.audio.length / audio.sampling_rate })
  } catch (err) {
    postMessage({ id, error: String(err?.message ?? err) })
  }
}
