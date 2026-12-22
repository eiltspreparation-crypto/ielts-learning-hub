"""Membuat audio suara AI (Kokoro-82M, Apache 2.0) yang belum ada, dan menghapus yang tidak dipakai lagi.

  pip install kokoro-onnx numpy        (butuh juga ffmpeg dan node)
  python scripts/generate-tts.py <model.onnx> <voices.npz>

Model: https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX (onnx/model.onnx). voices.npz berisi
bf_isabella dan am_michael dari folder voices/, masing-masing float32 berbentuk (510, 1, 256).
Hasil: public/audio/tts/<suara>/<hash>.mp3, mono 32 kbps.
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
WORKERS = max(1, (os.cpu_count() or 2) // 2)

# Kata yang pelafalannya bergantung pada kelas kata, sesuai kelas kata di kosakata
PHONEMES = {
    ("estimate", "en-gb"): "ˈɛstɪmˌeɪt",
    ("estimate", "en-us"): "ˈɛstᵻmˌeɪt",
    ("attribute", "en-gb"): "ɐtɹˈɪbjuːt",
    ("attribute", "en-us"): "ɐtɹˈɪbjuːt",
}


def encode(audio, rate, out):
    # Samakan kekerasan suara (RMS bagian yang bersuara), lalu beri jeda pendek agar awal kata tidak terpotong
    voiced = audio[np.abs(audio) > 0.01]
    gain = 0.1 / max(float(np.sqrt(np.mean(voiced**2))), 1e-4)
    audio = audio * min(gain, 0.89 / float(np.abs(audio).max()))
    audio = np.concatenate([np.zeros(int(rate * 0.12)), audio, np.zeros(int(rate * 0.15))]).astype(np.float32)
    tmp = out.with_suffix(".tmp")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
                    "-c:a", "libmp3lame", "-b:a", "32k", "-f", "mp3", str(tmp)], input=audio.tobytes(), check=True)
    tmp.rename(out)


def main(model, voices):
    items = json.loads(subprocess.run(["node", str(ROOT / "scripts/tts-texts.mjs")], capture_output=True, text=True, check=True).stdout)
    wanted = {PUBLIC / i["path"] for i in items}
    for f in (PUBLIC / "audio/tts").glob("*/*"):
        if f not in wanted:
            f.unlink()
    todo = [i for i in items if not (PUBLIC / i["path"]).exists()]
    print(f"{len(items)} audio, {len(todo)} perlu dibuat", flush=True)
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    kokoro = Kokoro.from_session(ort.InferenceSession(model, opts, providers=["CPUExecutionProvider"]), voices)

    # espeak (pembuat fonem) tidak aman dipakai paralel, jadi fonem dibuat dulu satu per satu
    for item in todo:
        item["phonemes"] = PHONEMES.get((item["text"], item["lang"])) or kokoro.tokenizer.phonemize(item["text"].replace("’", "'"), item["lang"])

    def make(item):
        out = PUBLIC / item["path"]
        out.parent.mkdir(parents=True, exist_ok=True)
        audio, rate = kokoro.create(item["phonemes"], voice=item["voice"], speed=0.95, is_phonemes=True)
        encode(audio, rate, out)

    with ThreadPoolExecutor(WORKERS) as pool:
        for n, _ in enumerate(pool.map(make, todo), 1):
            if n % 100 == 0:
                print(n, flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:3])
