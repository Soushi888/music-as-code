/** Pure measurements on one mono note. Nothing here reads or writes a file. */
export const RATE = 48000
export const HARMONICS = 16

const SIZE = 4096
const HOP = 1024

export type Measures = {
  /** Fundamental, in Hz. */
  pitch: number
  /** Sounding length, in seconds. */
  seconds: number
  /** Level of harmonics 1..16 in dB under the strongest; null above the Nyquist frequency. */
  harmonics: (number | null)[]
  centroid: number
  /** Power between the harmonics against the power in them, in dB. */
  noise: number
  /** Seconds from 10 % to 90 % of the loudest level of the first 250 ms. */
  attack: number
  /** null when no regular pitch wobble was found. */
  vibratoRate: number | null
  /** Peak deviation, in cents. */
  vibratoDepth: number
  /** Standard deviation of the loudness around its slow curve, in dB. */
  fluctuation: number
  /** How far each harmonic's share of the sound moves during the note, in dB. */
  movement: number
}

const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / (values.length || 1)
const deviation = (values: number[]) => Math.sqrt(mean(values.map((v) => (v - mean(values)) ** 2)))
const median = (values: number[]) => [...values].sort((a, b) => a - b)[values.length >> 1] ?? 0
const decibels = (power: number) => 10 * Math.log10(power + 1e-20)

const rms = (samples: Float32Array, from: number, size: number) => {
  const to = Math.min(from + size, samples.length)
  let sum = 0
  for (let i = Math.max(from, 0); i < to; i++) sum += samples[i] * samples[i]
  return Math.sqrt(sum / Math.max(to - Math.max(from, 0), 1))
}

/** The stretches louder than -34 dB under the file's peak, gaps under 80 ms bridged. */
export function split(samples: Float32Array): Float32Array[] {
  const step = 480
  const levels = Array.from({ length: Math.ceil(samples.length / step) }, (_, i) => rms(samples, i * step, step * 2))
  const floor = levels.reduce((a, b) => Math.max(a, b), 0) * 0.02
  const spans: [number, number][] = []
  levels.forEach((level, i) => {
    if (level <= floor) return
    const open = spans.at(-1)
    if (open && i - open[1] <= 8) open[1] = i
    else spans.push([i, i])
  })
  return spans.map(([from, to]) => samples.slice(Math.max(from * step - step, 0), Math.min((to + 2) * step, samples.length)))
}

/** The longest of those stretches. */
export function note(samples: Float32Array): Float32Array {
  return split(samples).reduce((best, s) => (s.length > best.length ? s : best), new Float32Array(0))
}

/** Normalised autocorrelation peak between two lags, refined by a parabola. */
function period(samples: Float32Array, from: number, size: number, low: number, high: number): [number, number] {
  const scores: number[] = []
  for (let lag = low - 1; lag <= high + 1; lag++) {
    let cross = 0, here = 0, there = 0
    for (let i = from; i < from + size && i + lag < samples.length; i++) {
      cross += samples[i] * samples[i + lag]
      here += samples[i] * samples[i]
      there += samples[i + lag] * samples[i + lag]
    }
    scores.push(cross / Math.sqrt(here * there + 1e-20))
  }
  const top = Math.max(...scores.slice(1, -1))
  // The first peak nearly as high as the best one: avoids answering an octave too low.
  let at = scores.findIndex((v, i) => i > 0 && i < scores.length - 1 && v > 0.9 * top && v >= scores[i - 1] && v >= scores[i + 1])
  if (at < 0) at = scores.indexOf(top)
  const [a, b, c] = [scores[at - 1] ?? 0, scores[at], scores[at + 1] ?? 0]
  const shift = a - 2 * b + c === 0 ? 0 : (0.5 * (a - c)) / (a - 2 * b + c)
  return [low - 1 + at + Math.max(-0.5, Math.min(0.5, shift)), b]
}

/** Power spectrum of one Blackman-Harris window. */
function spectrum(samples: Float32Array, from: number): Float64Array {
  const re = new Float64Array(SIZE), im = new Float64Array(SIZE)
  for (let i = 0; i < SIZE; i++) {
    const x = (2 * Math.PI * i) / SIZE
    const window = 0.35875 - 0.48829 * Math.cos(x) + 0.14128 * Math.cos(2 * x) - 0.01168 * Math.cos(3 * x)
    re[i] = (samples[from + i] ?? 0) * window
  }
  for (let i = 1, j = 0; i < SIZE; i++) {
    let bit = SIZE >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) [re[i], re[j]] = [re[j], re[i]]
  }
  for (let length = 2; length <= SIZE; length <<= 1) {
    for (let k = 0; k < length / 2; k++) {
      const c = Math.cos((-2 * Math.PI * k) / length), s = Math.sin((-2 * Math.PI * k) / length)
      for (let i = k; i < SIZE; i += length) {
        const j = i + length / 2
        const x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c
        re[j] = re[i] - x
        im[j] = im[i] - y
        re[i] += x
        im[i] += y
      }
    }
  }
  return Float64Array.from({ length: SIZE / 2 }, (_, i) => re[i] * re[i] + im[i] * im[i])
}

function partials(power: Float64Array, pitch: number) {
  const bin = RATE / SIZE
  const harmonics = Array.from({ length: HARMONICS }, (_, h) => {
    const centre = Math.round((pitch * (h + 1)) / bin)
    if (centre + 4 >= power.length) return null
    let sum = 0
    for (let i = centre - 4; i <= centre + 4; i++) sum += power[i]
    return sum
  })
  // Noise: the bins well away from every harmonic, brought to the same total width.
  let between = 0, bins = 0
  for (let i = Math.ceil((pitch * 0.7) / bin); i < power.length && i * bin < pitch * (HARMONICS + 0.5); i++) {
    const place = (i * bin) / pitch
    if (Math.abs(place - Math.round(place)) > 0.3) {
      between += power[i]
      bins++
    }
  }
  const width = (Math.min(HARMONICS, Math.floor(RATE / 2 / pitch)) * pitch) / bin
  return { harmonics, noise: bins ? (between / bins) * width : 0 }
}

/** The strongest sinusoid between 3 and 8 Hz in a pitch curve given in cents. */
export function vibrato(cents: number[], frameRate: number): { rate: number | null; depth: number } {
  if (cents.length < frameRate) return { rate: null, depth: 0 }
  // Remove the drift with a straight line, so a slow bend is not heard as vibrato.
  const centre = (cents.length - 1) / 2
  const slope = cents.reduce((s, v, i) => s + (i - centre) * v, 0) / cents.reduce((s, _, i) => s + (i - centre) ** 2, 0)
  const flat = cents.map((v, i) => v - mean(cents) - slope * (i - centre))
  let best = { rate: 0, depth: 0 }
  for (let rate = 3; rate <= 8.001; rate += 0.05) {
    let re = 0, im = 0, weight = 0
    flat.forEach((v, i) => {
      const hann = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i + 0.5)) / flat.length)
      re += hann * v * Math.cos((2 * Math.PI * rate * i) / frameRate)
      im += hann * v * Math.sin((2 * Math.PI * rate * i) / frameRate)
      weight += hann
    })
    const depth = (2 * Math.hypot(re, im)) / weight
    if (depth > best.depth) best = { rate, depth }
  }
  const regular = best.depth >= 4 && best.depth ** 2 / 2 > 0.3 * mean(flat.map((v) => v * v))
  return regular ? best : { rate: null, depth: best.depth }
}

export function measure(samples: Float32Array): Measures {
  const sound = note(samples)
  const seconds = sound.length / RATE
  if (seconds < 0.4) throw new Error("note trop courte (moins de 0,4 s)")

  const [rough] = period(sound, Math.floor(sound.length * 0.4), 4096, 40, 500)
  const step = 480
  const track: { at: number; pitch: number; clarity: number }[] = []
  for (let from = 0; from + 1024 + rough * 1.2 < sound.length; from += step) {
    const [lag, clarity] = period(sound, from, 1024, Math.floor(rough * 0.9), Math.ceil(rough * 1.1))
    track.push({ at: (from + 512) / RATE, pitch: RATE / lag, clarity })
  }
  const held = track.filter((f) => f.at > Math.min(0.7, seconds * 0.35) && f.at < seconds - 0.2 && f.clarity > 0.5)
  const pitch = median(held.map((f) => f.pitch)) || RATE / rough
  const wobble = vibrato(held.map((f) => 1200 * Math.log2(f.pitch / pitch)), RATE / step)

  // Loudness: a short window every 2 ms for the attack, a longer one for the fluctuation.
  const fine = Array.from({ length: Math.floor(sound.length / 96) }, (_, i) => rms(sound, i * 96 - 240, 480))
  // Against the loudest of the first 250 ms: a slow swell later in the note is not the attack.
  const full = Math.max(...fine.slice(0, 125))
  const reach = (share: number) => Math.max(fine.findIndex((v) => v >= share * full), 0)
  const attack = ((reach(0.9) - reach(0.1)) * 96) / RATE

  const window = Math.round((RATE / pitch) * 4)
  const loud: number[] = []
  for (let from = Math.floor(RATE * 0.3); from + window < sound.length - RATE * 0.2; from += step)
    loud.push(decibels(rms(sound, from, window) ** 2))
  const around = 25
  const ripple = loud.map((v, i) => v - mean(loud.slice(Math.max(i - around, 0), i + around + 1)))

  const frames: { at: number; harmonics: (number | null)[]; noise: number; power: Float64Array }[] = []
  for (let from = 0; from + SIZE <= sound.length; from += HOP) {
    const at = (from + SIZE / 2) / RATE
    const near = track.reduce((a, b) => (Math.abs(b.at - at) < Math.abs(a.at - at) ? b : a), track[0])
    const local = near && near.clarity > 0.5 ? near.pitch : pitch
    const power = spectrum(sound, from)
    frames.push({ at, power, ...partials(power, local) })
  }
  const steady = frames.filter((f) => f.at > Math.min(0.3, seconds * 0.2) && f.at < seconds - 0.15)

  const totals = Array.from({ length: HARMONICS }, (_, h) =>
    steady[0]?.harmonics[h] == null ? null : mean(steady.map((f) => f.harmonics[h] ?? 0)))
  const strongest = Math.max(...totals.map((v) => v ?? 0))
  const harmonics = totals.map((v) => (v == null ? null : Math.max(decibels(v / strongest), -90)))

  let weighted = 0, total = 0
  for (const f of steady)
    for (let i = 5; (i * RATE) / SIZE < 16000; i++) {
      const amplitude = Math.sqrt(f.power[i])
      weighted += (amplitude * i * RATE) / SIZE
      total += amplitude
    }

  const sum = (values: (number | null)[]) => values.reduce<number>((s, v) => s + (v ?? 0), 0)
  const noise = decibels(sum(steady.map((f) => f.noise)) / sum(steady.map((f) => sum(f.harmonics))))

  // Over the whole note, attack included. Only harmonics that can be heard count.
  const moving = frames.filter((f) => f.at < seconds - 0.1)
  const heard = harmonics.flatMap((v, h) => (v != null && v > -35 ? [h] : []))
  const movement = mean(heard.map((h) =>
    deviation(moving.map((f) => Math.max(decibels((f.harmonics[h] ?? 0) / sum(f.harmonics)), -50)))))

  return {
    pitch, seconds, harmonics, noise, attack, movement,
    centroid: weighted / total,
    vibratoRate: wobble.rate,
    vibratoDepth: wobble.depth,
    fluctuation: deviation(ripple),
  }
}
