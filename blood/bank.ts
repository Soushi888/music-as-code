/**
 * Builds the bank of recorded saxophone notes that `app/horn.blood` reads, from Karoryfer's
 * Weresax (CC0), kept outside git in
 * .local/samples/weresax. `bun bank.ts` rebuilds it; the server builds it when it is missing.
 *
 * Layout: notes 49 to 80, each as soft 1, soft 2, loud 1, loud 2, every one FRAMES samples of
 * 16-bit mono at 48 kHz. Each recording is re-timed so its fundamental is at phase
 * `frame * hz / 48000`: the engine can then mix recordings without beating.
 */
import { existsSync } from "node:fs"

const RATE = 48_000
const FRAMES = 180_000
const LOW = 49
const HIGH = 80
const NAMES = ["c", "db", "d", "eb", "e", "f", "gb", "g", "ab", "a", "bb", "b"]
/** The held part of every recording is brought to this loudness: dynamics belong to the player. */
const HELD_RMS = 0.14

const samples = `${import.meta.dir}/.local/samples`
export const recordings = `${samples}/weresax/Weresax/Samples/alto`
export const bankFile = `${samples}/weresax.bank`
export const BANK_BYTES = (HIGH - LOW + 1) * 4 * FRAMES * 2

type Recording = { rate: number; samples: Float64Array }

/** Weresax counts octaves from c3 = middle C (MIDI 60), which its audio confirms. */
const recordingName = (midi: number, dynamic: "p" | "f", turn: number) =>
  `${NAMES[midi % 12]}${Math.floor(midi / 12) - 2}_${dynamic}_rr${turn}_cnd.wav`

/** Reads a 24-bit mono WAV. */
async function read(file: string): Promise<Recording> {
  const bytes = Buffer.from(await Bun.file(file).arrayBuffer())
  let at = 12, rate = 0
  while (bytes.toString("latin1", at, at + 4) !== "data") {
    if (bytes.toString("latin1", at, at + 4) === "fmt ") {
      rate = bytes.readUInt32LE(at + 12)
      if (bytes.readUInt16LE(at + 10) !== 1 || bytes.readUInt16LE(at + 22) !== 24) throw new Error(`${file}: expected 24-bit mono`)
    }
    const size = bytes.readUInt32LE(at + 4)
    at += 8 + size + (size & 1)
  }
  const count = Math.floor(bytes.readUInt32LE(at + 4) / 3)
  return { rate, samples: Float64Array.from({ length: count }, (_, i) => bytes.readIntLE(at + 8 + 3 * i, 3) / 8_388_608) }
}

const rms = (samples: Float64Array) => Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length)

/** Seconds where the note begins: its onset, but never more than 45 ms before it speaks. */
function onset({ rate, samples }: Recording): number {
  const hop = Math.round(rate / 200)
  const loudness = Array.from({ length: Math.floor(rate / hop) }, (_, i) => rms(samples.subarray(i * hop, (i + 1) * hop)))
  const held = rms(samples.subarray(rate, 3 * rate))
  const reaches = (share: number) => (loudness.findIndex((value) => value > share * held) * hop) / rate
  return Math.max(0, reaches(0.05) - 0.005, reaches(0.5) - 0.045)
}

/** How far the fundamental runs from a perfect `hz`, in cycles, every 5 ms. */
function wander({ rate, samples }: Recording, hz: number): { step: number; cycles: Float64Array } {
  const step = Math.round(rate / 200), half = Math.round(Math.max(0.02 * rate, (3 * rate) / hz))
  const points = Math.floor(samples.length / step)
  const cycles = new Float64Array(points), strength = new Float64Array(points)
  for (let p = 0; p < points; p++) {
    let real = 0, imaginary = 0
    for (let k = -half; k <= half; k++) {
      const value = samples[p * step + k] ?? 0
      const angle = (2 * Math.PI * hz * (p * step + k)) / rate, weight = 0.5 + 0.5 * Math.cos((Math.PI * k) / half)
      real += value * weight * Math.sin(angle)
      imaginary += value * weight * Math.cos(angle)
    }
    strength[p] = Math.hypot(real, imaginary)
    const phase = Math.atan2(imaginary, real) / (2 * Math.PI)
    cycles[p] = p ? phase + Math.round(cycles[p - 1] - phase) : phase
  }
  // Before the tone speaks there is no phase to follow: keep the first one that can be trusted.
  const typical = [...strength].sort((a, b) => a - b)[points >> 1]
  const speaks = Math.max(0, strength.findIndex((value) => value > 0.4 * typical))
  cycles.fill(cycles[speaks], 0, speaks)
  return { step, cycles }
}

/** The recording at a time between samples, through a 16-point windowed sinc. */
function between(samples: Float64Array, at: number): number {
  const whole = Math.floor(at)
  let sum = 0
  for (let k = whole - 7; k <= whole + 8; k++) {
    const x = at - k
    sum += (samples[k] ?? 0) * (Math.abs(x) < 1e-9 ? 1 : (Math.sin(Math.PI * x) / (Math.PI * x)) * (0.5 + 0.5 * Math.cos((Math.PI * x) / 8.5)))
  }
  return sum
}

function retimed(recording: Recording, midi: number): Int16Array {
  const { rate, samples } = recording
  const hz = 440 * 2 ** ((midi - 69) / 12), start = onset(recording), { step, cycles } = wander(recording, hz)
  const drift = (at: number) => {
    const point = Math.min(Math.max(at / step, 0), cycles.length - 1.001), left = Math.floor(point)
    return cycles[left] + (cycles[left + 1] - cycles[left]) * (point - left)
  }
  const firstCycle = Math.ceil((start * hz) + drift(start * rate))
  const taken = new Float64Array(FRAMES)
  let shift = drift(start * rate)
  for (let i = 0; i < taken.length; i++) {
    const wanted = firstCycle + (i * hz) / RATE
    for (let round = 0; round < 2; round++) shift = drift(((wanted - shift) / hz) * rate)
    const at = ((wanted - shift) / hz) * rate
    // A short recording simply holds its last cycles.
    const period = rate / hz, over = at - (samples.length - 400)
    taken[i] = between(samples, over > 0 ? at - Math.ceil(over / period) * period : at) * Math.min(1, i / 144)
  }
  const gain = HELD_RMS / rms(taken.subarray(RATE, 3 * RATE))
  return Int16Array.from(taken, (value) => Math.round(Math.max(-1, Math.min(1, value * gain)) * 32_767))
}

export async function buildBank(): Promise<Uint8Array> {
  const bank = new Int16Array(BANK_BYTES / 2)
  let slot = 0
  for (let midi = LOW; midi <= HIGH; midi++)
    for (const dynamic of ["p", "f"] as const)
      for (const turn of [1, 2]) bank.set(retimed(await read(`${recordings}/${recordingName(midi, dynamic, turn)}`), midi), slot++ * FRAMES)
  return new Uint8Array(bank.buffer)
}

/** The bank's file, built the first time; null in a clone that has no recordings. */
export async function bank(): Promise<string | null> {
  if (existsSync(bankFile) && Bun.file(bankFile).size === BANK_BYTES) return bankFile
  if (!existsSync(recordings)) return null
  await Bun.write(bankFile, await buildBank())
  return bankFile
}

if (import.meta.main) {
  await Bun.write(bankFile, await buildBank())
  console.log(bankFile)
}
