/** Daftar semua teks yang butuh audio suara AI: pertanyaan Speaking, cue card, dan kosakata, untuk setiap suara. */
import { readdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { speakingTopics, speakingFullTests, speakingConfig } from '../src/data/speakingTopics.js'
import { vocabulary } from '../src/data/vocabulary.js'
import { buildTurns } from '../src/utils/speaking.js'
import { TTS_VOICES, ttsPath, spokenWord, spokenCard } from '../src/utils/tts.js'

export function ttsTexts() {
  const texts = new Set(vocabulary.map((v) => spokenWord(v.word)))
  const add = (kind, item, bank) => {
    for (const t of buildTurns(kind, item, bank, speakingConfig)) {
      texts.add(t.say)
      if (t.cueCard) texts.add(spokenCard(t.cueCard))
    }
  }
  for (const part of ['part1', 'part2', 'part3']) for (const item of speakingTopics[part]) add(part, item, speakingTopics)
  for (const item of speakingFullTests) add('full', item, speakingTopics)
  const dir = new URL('../src/data/packages/', import.meta.url)
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.json'))) {
    const { speaking } = JSON.parse(readFileSync(new URL(f, dir), 'utf8'))
    add('full', speaking, speaking.bank)
  }
  return Object.entries(TTS_VOICES).flatMap(([id, v]) => [...texts].map((text) => ({ path: ttsPath(text, id), text, voice: v.kokoro, lang: v.lang.toLowerCase() })))
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(JSON.stringify(ttsTexts()))
