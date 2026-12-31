import { expect, test } from "bun:test"

const engine = (await WebAssembly.instantiate(await Bun.file(`${import.meta.dir}/muse.wasm`).arrayBuffer(), {})).instance.exports as any
engine.__wasm_call_ctors?.()

/** Left channel of the physical sax playing `lead` alone. */
export function blow(lead: string, dials: number[], bpm = 60): Float64Array {
  const text = new TextEncoder().encode(`tempo(${bpm}) { time(4/4) { key(F minor) { ${lead} } } }\n`)
  const size = 16_000_000
  const [at, knobs, to] = [text.length, dials.length, size].map((n) => engine.blood_alloc(n, 16) >>> 0)
  new Uint8Array(engine.memory.buffer).set(text, at)
  new Uint8Array(engine.memory.buffer).set(dials, knobs)
  const length = engine.muse_blow(at, text.length, knobs, dials.length, to, size) >>> 0
  const pcm = new Int16Array(new Uint8Array(engine.memory.buffer).slice(to + 44, to + length).buffer)
  for (const [p, n] of [[at, text.length], [knobs, dials.length], [to, size]]) engine.blood_free(p, n)
  return Float64Array.from({ length: pcm.length / 2 }, (_, i) => pcm[2 * i] / 32768)
}

/** The period that best matches the signal to itself, refined between samples. */
function pitch(x: Float64Array, around: number): number {
  const match = (lag: number) => x.slice(24000, 33600).reduce((sum, v, i) => sum + v * x[24000 + i + lag], 0)
  const low = Math.floor(48000 / (around * 1.6)), high = Math.ceil(48000 / (around * 0.65))
  const scores = Array.from({ length: high - low + 1 }, (_, i) => match(low + i))
  const top = Math.max(...scores)
  const i = scores.findIndex((s, k) => k > 0 && k < scores.length - 1 && s > 0.85 * top && s >= scores[k - 1] && s >= scores[k + 1])
  const [a, b, c] = [scores[i - 1], scores[i], scores[i + 1]]
  return 48000 / (low + i + (0.5 * (a - c)) / (a - 2 * b + c))
}

const plain = [40, 0, 0, 50, 0, 0, 1]
const notes: [string, number][] = [["1", 65], ["2", 67], ["3", 68], ["4", 70], ["b5", 71], ["5", 72], ["7", 75], ["1'", 77]]

test("every note of the grid is in tune within 15 cents", () => {
  const cents = notes.map(([degree, midi]) => {
    const hz = 440 * 2 ** ((midi - 69) / 12)
    return Math.round(1200 * Math.log2(pitch(blow(`${degree}:w`, plain), hz) / hz))
  })
  console.log("cents", cents.join(" "))
  for (const off of cents) expect(Math.abs(off)).toBeLessThanOrEqual(15)
})

test("each dial changes the sound", () => {
  const base = [40, 10, 40, 50, 0, 30, 0]
  const reference = blow("1:q 3:e 4:e 5:h", base, 96)
  for (let dial = 0; dial < 6; dial++) {
    const turned = base.map((v, i) => (i === dial ? (v > 50 ? 0 : 100) : v))
    const other = blow("1:q 3:e 4:e 5:h", turned, 96)
    const change = reference.reduce((sum, x, i) => sum + Math.abs(x - (other[i] ?? 0)), 0) / reference.length
    expect(change).toBeGreaterThan(0.001)
  }
})

test("the extremes of every dial stay finite, audible and unclipped", () => {
  for (const dials of [[0, 0, 0, 0, 0, 0], [100, 100, 100, 100, 100, 100], [100, 0, 0, 0, 0, 100], [0, 100, 100, 100, 0, 0]]) {
    const x = blow("1:q 3:e 4:e 5:h 1':w", dials, 96)
    const peak = x.reduce((top, v) => Math.max(top, Math.abs(v)), 0)
    expect(peak).toBeGreaterThan(0.2)
    expect(peak).toBeLessThan(0.99)
    // the last held note still sounds: the reed did not choke
    const held = x.slice(Math.round(48000 * 3), Math.round(48000 * 3.5))
    expect(Math.sqrt(held.reduce((s, v) => s + v * v, 0) / held.length)).toBeGreaterThan(0.02)
  }
})

test("the played sax is in tune across the grid's octave", () => {
  const low: [string, number][] = [["1,", 53], ["3,", 56], ["b5,", 59], ["5,", 60], ["7,", 63], ["1", 65]]
  const cents = low.map(([degree, midi]) => {
    const hz = 440 * 2 ** ((midi - 69) / 12)
    return Math.round(1200 * Math.log2(pitch(blow(`${degree}:w`, [30, 0, 0, 50, 0, 0, 0]), hz) / hz))
  })
  for (const off of cents) expect(Math.abs(off)).toBeLessThanOrEqual(5)
})
