import { describe, expect, test } from "bun:test"
import { measure, RATE, split } from "./measure"
import { answered } from "./sax"

/** A note of known harmonics (amplitudes), with optional vibrato, noise and fade-in. */
function tone({ hz = 220, seconds = 3, amplitudes = [1, 0.5, 0.25], rate = 0, cents = 0, noise = 0, fade = 0.005, tremolo = 0 } = {}) {
  let phase = 0, seed = 1
  return Float32Array.from({ length: seconds * RATE }, (_, i) => {
    const t = i / RATE
    phase += (2 * Math.PI * hz * 2 ** ((cents * Math.sin(2 * Math.PI * rate * t)) / 1200)) / RATE
    seed = (seed * 16807) % 2147483647
    const sum = amplitudes.reduce((s, a, h) => s + a * Math.sin((h + 1) * phase), 0)
    const level = Math.min(t / fade, 1) * (1 + tremolo * Math.sin(2 * Math.PI * 6 * t))
    return (0.3 * sum + noise * (seed / 1073741823.5 - 1)) * level
  })
}

describe("a steady tone", () => {
  const m = measure(tone())
  test("pitch", () => expect(m.pitch).toBeCloseTo(220, 0))
  test("harmonic levels", () => {
    expect(m.harmonics[0]!).toBeCloseTo(0, 1)
    expect(m.harmonics[1]!).toBeCloseTo(-6, 0)
    expect(m.harmonics[2]!).toBeCloseTo(-12, 0)
    expect(m.harmonics[5]!).toBeLessThan(-60)
  })
  test("centroid", () => {
    // Amplitude-weighted: (220 + 0.5 * 440 + 0.25 * 660) / 1.75.
    expect(m.centroid).toBeGreaterThan(330)
    expect(m.centroid).toBeLessThan(375)
  })
  test("no noise, no vibrato, nothing moves", () => {
    expect(m.noise).toBeLessThan(-50)
    expect(m.vibratoRate).toBeNull()
    expect(m.fluctuation).toBeLessThan(0.05)
    expect(m.movement).toBeLessThan(1)
  })
})

test("vibrato rate and depth", () => {
  const m = measure(tone({ hz: 440, rate: 5, cents: 25 }))
  expect(m.vibratoRate!).toBeCloseTo(5, 0)
  expect(m.vibratoDepth).toBeGreaterThan(21)
  expect(m.vibratoDepth).toBeLessThan(29)
})

test("noise between the harmonics grows with the noise", () => {
  const quiet = measure(tone({ noise: 0.003 })).noise, loud = measure(tone({ noise: 0.03 })).noise
  expect(loud - quiet).toBeGreaterThan(17)
  expect(loud - quiet).toBeLessThan(23)
})

test("attack time of a linear fade-in", () => expect(measure(tone({ fade: 0.2 })).attack).toBeCloseTo(0.16, 1))

test("amplitude fluctuation", () => expect(measure(tone({ tremolo: 0.2 })).fluctuation).toBeGreaterThan(0.8))

test("a spectrum that changes is seen to move", () => {
  const still = tone({ amplitudes: [1] }), upper = tone({ hz: 440, amplitudes: [1] })
  const opening = still.map((v, i) => v + upper[i] * (i / still.length))
  expect(measure(opening).movement).toBeGreaterThan(measure(tone()).movement + 2)
})

test("silence around the note is left out", () => {
  const padded = new Float32Array(5 * RATE)
  padded.set(tone({ seconds: 2 }), RATE)
  expect(measure(padded).seconds).toBeCloseTo(2, 1)
})

test("a run of notes is split at its silences", () => {
  const run = new Float32Array(6 * RATE)
  run.set(tone({ seconds: 1 }), RATE)
  run.set(tone({ hz: 330, seconds: 2 }), 3 * RATE)
  expect(split(run).map((n) => Math.round(measure(n).pitch))).toEqual([220, 330])
})

test("an Iowa file name says which bench sounds it answers", () => {
  const ids = (file: string) => answered(file)?.map((s) => s.id)
  expect(ids("AltoSax.NoVib.pp.C4B4.aiff")).toEqual(["grave-doux", "medium-doux", "aigu-doux"])
  expect(ids("AltoSax.Vib.mf.C4B4.aiff")).toEqual(["vibrato"])
  expect(ids("AltoSax.Vib.ff.C4B4.aiff")).toEqual([])
  expect(ids("grave-doux.wav")).toBeUndefined()
})
