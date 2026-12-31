import { expect, test } from "bun:test"
const { score } = require("./score.js")

const bytes = await Bun.file(`${import.meta.dir}/muse.wasm`).arrayBuffer()
const engine = (await WebAssembly.instantiate(bytes, {})).instance.exports as any
engine.__wasm_call_ctors?.()

function render(piece: string): Int16Array {
  const input = new TextEncoder().encode(piece + "\n")
  const from = engine.blood_alloc(input.length, 16) >>> 0
  const to = engine.blood_alloc(16_000_000, 16) >>> 0
  new Uint8Array(engine.memory.buffer).set(input, from)
  const length = engine.muse_render(from, input.length, to, 16_000_000) >>> 0
  const wav = new Uint8Array(engine.memory.buffer).slice(to, to + length)
  engine.blood_free(from, input.length)
  engine.blood_free(to, 16_000_000)
  return new Int16Array(wav.buffer, 44, (length - 44) >> 1)
}

const loudness = (samples: Int16Array) => Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / Math.max(1, samples.length))
const tune = [7, null, 5, 4, 3, null, 3, null, 5, 4, 3, 1, 0, null, null, null]
const silent = Array(16).fill(null)

test("a clicked grid renders audible sound", () => {
  expect(loudness(render(score(tune, 96, false)))).toBeGreaterThan(100)
})

test("the notes, not only the bass, are in the sound", () => {
  expect(render(score(tune, 96, false))).not.toEqual(render(score(silent, 96, false)))
})

test("in echo mode the second two bars hold the bass alone", () => {
  const withNotes = render(score(tune, 96, true))
  const without = render(score(silent, 96, true))
  const bar = Math.round((8 * 60 * 48000 * 2) / 96)
  const difference = (from: number, to: number) => loudness(withNotes.slice(from, to).map((x, i) => x - without[from + i]))
  expect(difference(0, bar)).toBeGreaterThan(5 * difference(bar + 48000, 2 * bar))
})

const { engrave } = await import("./serve.ts")

test("the engraved score links every sounding eighth to its step", async () => {
  const svg: string = await engrave({ grid: tune, bpm: 96, echo: false })
  const steps = new Set([...svg.matchAll(/data-step="(\d+)"/g)].map((m) => Number(m[1])))
  for (const [step, note] of tune.entries()) if (note !== null) expect(steps.has(step)).toBe(true)
}, 30000)
