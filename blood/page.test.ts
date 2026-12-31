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

const { engravePiece } = await import("./serve.ts")

test("a radio phrase sounds, and every sounding note is written on the staff with a step", async () => {
  const phrase = await engravePiece(1234)
  const steps = [...phrase.svg.matchAll(/data-step="(\d+)"/g)].map((m: RegExpMatchArray) => Number(m[1]))
  expect(loudness(render(phrase.notation))).toBeGreaterThan(100)
  expect(Math.max(...steps)).toBeGreaterThanOrEqual(24)
  expect(Math.max(...steps)).toBeLessThan(32)
}, 30000)

const { toLilyPond } = await import("./serve.ts")

test("silences are written as long as the metre allows, and the blue note as a flat fifth", () => {
  const source: string = toLilyPond("tempo(90) { time(4/4) { key(F minor) { b5,:h r:h r:w r:q r:e 1:e r:h } } }")
  const written = source.split("\n").filter((line) => line.includes("% step")).map((line) => line.trim().split(" ")[0])
  expect(written).toEqual(["aes'2", "r2", "R1", "r4", "r8", "d''8", "r2"])
})

test("the code of a radio phrase says when each note sounds, four bars in both voices", async () => {
  const phrase = await engravePiece(99)
  expect(phrase.parts.map((part: { text: string }) => part.text).join("")).toBe(phrase.notation)
  for (const voice of ["bass", "lead"]) {
    let clock = 0
    for (const part of phrase.parts.filter((p: { voice?: string }) => p.voice === voice)) {
      expect(part.at).toBe(clock)
      clock += part.length
    }
    expect(clock).toBe(32)
  }
}, 30000)
