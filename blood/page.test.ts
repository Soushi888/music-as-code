import { engraveOwn } from "./serve.ts"
import { MOODS } from "./moods.js"
import { bank, BANK_BYTES } from "./bank.ts"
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

function blow(piece: string, voice: number, size = 16_000_000): Int16Array {
  const input = new TextEncoder().encode(piece + "\n"), dials = [0, 0, 50, 50, 0, 40, voice]
  const [from, at, to] = [input.length, dials.length, size].map((n) => engine.blood_alloc(n, 16) >>> 0)
  new Uint8Array(engine.memory.buffer).set(input, from)
  new Uint8Array(engine.memory.buffer).set(dials, at)
  const length = engine.muse_blow(from, input.length, at, dials.length, to, size) >>> 0
  const wav = new Uint8Array(engine.memory.buffer).slice(to, to + length)
  engine.blood_free(from, input.length); engine.blood_free(at, dials.length); engine.blood_free(to, size)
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

for (const style of ["jazz", "tango"]) {
  test(`${style}: the code says when each note sounds, and every voice fills every bar`, async () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const phrase = await engravePiece(seed, style)
      expect(phrase.parts.map((part: { text: string }) => part.text).join("")).toBe(phrase.notation)
      const clock: Record<string, number> = {}
      for (const part of phrase.parts.filter((p: { voice?: string }) => p.voice)) {
        expect(part.at).toBe(clock[part.voice] ?? 0)
        clock[part.voice] = part.at + part.length
      }
      expect(new Set(Object.values(clock))).toEqual(new Set([phrase.bars * 8]))
      expect(phrase.svg).toContain("data-step")
    }
  }, 60000)
}

test("a tango phrase sounds with its bandoneon under the saxophone", async () => {
  const { notation } = await engravePiece(3, "tango")
  const tango = blow(notation, 2), alone = blow(notation, 0)
  expect(loudness(tango)).toBeGreaterThan(100)
  expect(tango).not.toEqual(alone)
}, 30000)

test("every phrase resolves: the dominant leans on the step above, the tonic lands on the last downbeat", async () => {
  for (const style of ["jazz", "tango"]) {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const { parts, bars } = await engravePiece(seed, style)
      const sung = parts.filter((part: { voice?: string }) => part.voice === "lead" ).filter((part: { text: string }) => !part.text.startsWith("r"))
      const home = sung.filter((part: { at: number }) => part.at >= (bars - 1) * 8)
      const before = sung.filter((part: { at: number }) => part.at < (bars - 1) * 8).at(-1)
      const degree = (part: { text: string }) => part.text.split(":")[0].replace(",", "")
      expect(["2", "#7", "7"]).toContain(degree(before))
      expect(home.slice(0, 2).map(degree)).toContain("1")
    }
  }
}, 90000)

const { piece } = require("./piece.js")

test("phrases do not repeat themselves: rhythms and endings vary from seed to seed", () => {
  for (const style of ["jazz", "tango"]) {
    const sung = Array.from({ length: 30 }, (_, seed) => {
      const { parts, bars } = piece(seed + 100, style)
      return parts.filter((part: { voice?: string }) => part.voice === "lead").map((part: { at: number; text: string }) => ({ ...part, last: part.at >= (bars - 1) * 8 }))
    })
    const rhythms = new Set(sung.map((notes) => notes.map((n: { text: string }) => n.text.split(":")[1]).join(" ")))
    const endings = new Set(sung.map((notes) => notes.filter((n: { last: boolean }) => n.last).map((n: { text: string }) => n.text).join(" ")))
    expect(rhythms.size).toBeGreaterThanOrEqual(24)
    expect(endings.size).toBeGreaterThanOrEqual(6)
  }
})

test("the score holds the whole band, or one chair of it", async () => {
  // The climb is the chapter where everyone plays.
  const all = await engravePiece(3, "tango", 255, { chapter: 5 }), violin = await engravePiece(3, "tango", 2, { chapter: 5 })
  const notes = (svg: string) => [...svg.matchAll(/data-step="/g)].length
  expect(notes(violin.svg)).toBeGreaterThan(4)
  expect(notes(all.svg)).toBeGreaterThan(5 * notes(violin.svg))
  expect(new Set(all.events.map((event: number[]) => event[3]))).toEqual(new Set([0, 1, 2, 3, 4, 5, 8]))
}, 60000)

test("a typed phrase is scored and every mood is understood", async () => {
  for (const [name, phrase] of Object.entries(MOODS)) {
    const own = await engraveOwn(phrase, 88)
    expect(own, name).not.toBeNull()
    expect(own!.events.length, name).toBeGreaterThan(8)
  }
  expect(await engraveOwn("5:h!yodel", 88)).toBeNull()
  expect((await engraveOwn("5:h!growl r:h", 88))!.svg).toContain("growl")
}, 120000)

test("a tango song has eight chapters on one theme, each with its own band and dynamics", async () => {
  const chapters = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map((chapter) => engravePiece(100 + chapter, "tango", 255, { chapter, song: 7 })))
  const heard = (piece: { events: number[][] }, seat: number) => piece.events.filter((event) => event[3] === seat).length
  expect(new Set(chapters.map((c) => c.name)).size).toBe(8)
  expect(heard(chapters[0], 1)).toBe(0)
  expect(heard(chapters[4], 1)).toBe(0)
  expect(heard(chapters[4], 2)).toBeGreaterThan(10)
  expect(chapters[5].notation).toContain("level(110)")
  expect(chapters[6].notation).toContain("!")
  const again = await engravePiece(100 + 1, "tango", 255, { chapter: 1, song: 7 })
  expect(again.notation).toBe(chapters[1].notation)
}, 200000)

/** A stand-in for the recordings, which are not in git: one sawtooth a note, laid out as bank.ts lays them. */
function inventedBank(): Uint8Array {
  const frames = 180_000, samples = new Int16Array(BANK_BYTES / 2)
  for (let slot = 0; slot < samples.length / frames; slot++) {
    const cyclesPerFrame = (440 * 2 ** ((49 + (slot >> 2) - 69) / 12)) / 48_000
    for (let frame = 0; frame < frames; frame++) samples[slot * frames + frame] = (((frame * cyclesPerFrame) % 1) - 0.5) * 12_000
  }
  return new Uint8Array(samples.buffer)
}

test("with a bank of recordings the saxophone is heard from them, not from the synthetic voice", async () => {
  const recordedFile = await bank()
  const recordings = recordedFile ? await Bun.file(recordedFile).bytes() : inventedBank()
  const notation = "tempo(96) { time(4/4) { key(F minor) { 5:q!scoop 4:e 3:e!slur 1:h!fall } } }"
  const text = new TextEncoder().encode(notation + "\n"), dials = Uint8Array.from([0, 0, 50, 50, 0, 40, 0]), size = 16_000_000
  const [textAt, dialsAt, bankAt, wavAt] = [text.length, dials.length, recordings.length, size].map((n) => engine.blood_alloc(n, 16) >>> 0)
  for (const [bytes, at] of [[text, textAt], [dials, dialsAt], [recordings, bankAt]] as const) new Uint8Array(engine.memory.buffer).set(bytes, at)
  const play = (bankLength: number) => {
    const length = engine.muse_play(textAt, text.length, dialsAt, dials.length, bankAt, bankLength, wavAt, size) >>> 0
    return new Int16Array(new Uint8Array(engine.memory.buffer).slice(wavAt + 44, wavAt + length).buffer)
  }
  const recorded = play(recordings.length), withoutBank = play(0), synthetic = blow(notation, 0)
  for (const [at, n] of [[textAt, text.length], [dialsAt, dials.length], [bankAt, recordings.length], [wavAt, size]]) engine.blood_free(at, n)

  expect(withoutBank).toEqual(synthetic)
  expect(recorded.length).toBe(synthetic.length)
  expect(loudness(recorded)).toBeGreaterThan(100)
  expect(loudness(recorded.map((sample, i) => sample - synthetic[i]))).toBeGreaterThan(0.5 * loudness(synthetic))
}, 60000)

test("a level around the whole phrase is heard, whichever voice plays", () => {
  const top = (percent: number, voice: number) => blow(`tempo(96) { key(F minor) { level(${percent}) { 5:q 4:e 3:e 1:h } } }`, voice).reduce((most, x) => Math.max(most, Math.abs(x)), 0)
  for (const voice of [0, 1, 2]) expect(top(100, voice), `voice ${voice}`).toBeGreaterThan(1.8 * top(35, voice))
}, 60000)

test("the saxophone's own part carries the dynamics", () => {
  const source: string = toLilyPond("tempo(90) { key(F minor) { level(40) { 5:q 4:q } level(110) { 3:h } } }")
  const written = source.split("\n").filter((line) => line.includes("% step")).map((line) => /\\(pp|p|mp|mf|f|ff) /.exec(line)?.[1])
  expect(written).toEqual(["pp", undefined, "ff"])
})

test("a phrase of two minutes is rendered when the page makes room for it", () => {
  const long = `tempo(60) { key(F minor) { ${"5:w 3:w ".repeat(15)}} }`
  expect(loudness(blow(long, 2, 125 * 192_000).slice(-400_000, -200_000))).toBeGreaterThan(100)
}, 60000)

/** Every note of this bank is a sine, except one key, which also has a strong third harmonic. */
function bankWithMarkedKey(marked: number): Uint8Array {
  const frames = 180_000, samples = new Int16Array(BANK_BYTES / 2)
  for (let slot = 0; slot < samples.length / frames; slot++) {
    const key = 49 + (slot >> 2), turn = (2 * Math.PI * 440 * 2 ** ((key - 69) / 12)) / 48_000
    for (let frame = 0; frame < frames; frame++) samples[slot * frames + frame] = 6_000 * (Math.sin(turn * frame) + (key === marked ? Math.sin(3 * turn * frame) : 0))
  }
  return new Uint8Array(samples.buffer)
}

/** How much of a harmonic there is in a tenth of a second of the left channel. */
function strength(samples: Int16Array, from: number, hz: number): number {
  let real = 0, imaginary = 0
  for (let i = 0; i < 4800; i++) {
    const value = samples[2 * (Math.round(from * 48_000) + i)] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 4800))
    real += value * Math.cos((2 * Math.PI * hz * i) / 48_000)
    imaginary += value * Math.sin((2 * Math.PI * hz * i) / 48_000)
  }
  return Math.hypot(real, imaginary)
}

for (const gesture of ["slur", "scoop"]) {
  test(`a note with !${gesture} is read from its own recording, not from a neighbour's`, () => {
    const recordings = bankWithMarkedKey(63), dials = Uint8Array.from([0, 0, 0, 50, 0, 0, 0, 0, 0]), size = 16_000_000
    const text = new TextEncoder().encode(`tempo(60) { F3:q Eb4:h!${gesture} }\n`.replace("F3", gesture === "slur" ? "Db4" : "F3"))
    const [textAt, dialsAt, bankAt, wavAt] = [text.length, dials.length, recordings.length, size].map((n) => engine.blood_alloc(n, 16) >>> 0)
    for (const [bytes, at] of [[text, textAt], [dials, dialsAt], [recordings, bankAt]] as const) new Uint8Array(engine.memory.buffer).set(bytes, at)
    const length = engine.muse_play(textAt, text.length, dialsAt, dials.length, bankAt, recordings.length, wavAt, size) >>> 0
    const samples = new Int16Array(new Uint8Array(engine.memory.buffer).slice(wavAt + 44, wavAt + length).buffer)
    for (const [at, n] of [[textAt, text.length], [dialsAt, dials.length], [bankAt, recordings.length], [wavAt, size]]) engine.blood_free(at, n)
    const hz = 440 * 2 ** ((63 - 69) / 12)
    expect(strength(samples, 1.8, 3 * hz)).toBeGreaterThan(0.2 * strength(samples, 1.8, hz))
  }, 60000)
}
