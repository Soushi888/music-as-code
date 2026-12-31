/**
 * The band, chair by chair: `bun bench/band.ts notes` measures single notes of each
 * instrument beside a recorded soundfont (FluidR3, when it is installed); `chapters` renders a
 * whole tango song and some jazz, and measures the mix. Numbers only: nothing is written.
 */
import { existsSync } from "node:fs"
import { bank } from "../bank.ts"
import { measure, RATE } from "./measure"
const { piece } = require("../piece.js")

const root = `${import.meta.dir}/..`
const SOUNDFONT = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
const engine = (await WebAssembly.instantiate(await Bun.file(process.env.WASM ?? `${root}/muse.wasm`).arrayBuffer(), {})).instance.exports as any
engine.__wasm_call_ctors?.()

const place = (bytes: Uint8Array | number[]) => {
  const at = engine.blood_alloc(Math.max(bytes.length, 1), 16) >>> 0
  new Uint8Array(engine.memory.buffer).set(bytes, at)
  return at
}
const file = process.env.SYNTHETIC ? null : await bank()
const recordings = file ? await Bun.file(file).bytes() : new Uint8Array(0)
const recordingsAt = place(recordings)

export type Stereo = { left: Float32Array; right: Float32Array; ms: number }
export function play(notation: string, dials: number[]): Stereo {
  const text = new TextEncoder().encode(notation + "\n"), size = 16_000_000
  const [from, at, to] = [place(text), place(dials), engine.blood_alloc(size, 16) >>> 0]
  const began = performance.now()
  const length = engine.muse_play(from, text.length, at, dials.length, recordingsAt, recordings.length, to, size) >>> 0
  const ms = performance.now() - began
  if (!length) throw new Error(`nothing rendered for ${notation.slice(0, 80)}`)
  const pcm = new Int16Array(new Uint8Array(engine.memory.buffer).slice(to + 44, to + length).buffer)
  engine.blood_free(from, text.length); engine.blood_free(at, dials.length); engine.blood_free(to, size)
  return { left: Float32Array.from({ length: pcm.length >> 1 }, (_, i) => pcm[2 * i] / 32768), right: Float32Array.from({ length: pcm.length >> 1 }, (_, i) => pcm[2 * i + 1] / 32768), ms }
}
const mono = ({ left, right }: Stereo) => left.map((v, i) => (v + right[i]) / 2)
const db = (power: number) => 10 * Math.log10(power + 1e-12)
const power = (x: Float32Array, from = 0, to = x.length) => x.subarray(from, to).reduce((s, v) => s + v * v, 0) / Math.max(1, to - from)

/** Integrated loudness and true peak, by EBU R128. */
export async function loudness(sound: Stereo) {
  const both = new Float32Array(sound.left.length * 2)
  sound.left.forEach((v, i) => { both[2 * i] = v; both[2 * i + 1] = sound.right[i] })
  const child = Bun.spawn(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", `${RATE}`, "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"], { stdin: new Blob([both]), stderr: "pipe", stdout: "ignore" })
  const said = await new Response(child.stderr).text(), summary = said.slice(said.lastIndexOf("Summary"))
  const number = (name: RegExp) => Number(name.exec(summary)?.[1] ?? NaN)
  return { lufs: number(/I:\s+(-?[\d.]+)/), peak: number(/Peak:\s+(-?[\d.]+)/) }
}

const CHAIRS = [
  { name: "violon", seat: 2, program: 40, notes: [["G4", 67], ["C5", 72], ["F5", 77]] },
  { name: "piano", seat: 3, program: 0, notes: [["G3", 55], ["C5", 72]] },
  { name: "guitare", seat: 4, program: 27, notes: [["G4", 67], ["C5", 72]] },
  { name: "bandoneon", seat: 5, program: 23, notes: [["G3", 55], ["C4", 60], ["F4", 65]] },
  { name: "contrebasse", seat: 0, program: 32, notes: [["F2", 41], ["C2", 36]] },
] as const

/** A one-note MIDI file, two seconds long. */
function midi(program: number, note: number): Uint8Array {
  const track = [0, 0xff, 0x51, 3, 0x0f, 0x42, 0x40, 0, 0xc0, program, 0, 0x90, note, 100, 0x81, 0x40, 0x80, note, 0, 0, 0xff, 0x2f, 0]
  return Uint8Array.from([..."MThd"].map((c) => c.charCodeAt(0)).concat([0, 0, 0, 6, 0, 0, 0, 1, 0, 96], [..."MTrk"].map((c) => c.charCodeAt(0)), [0, 0, 0, track.length], track))
}
async function real(program: number, note: number): Promise<Float32Array> {
  const folder = (await Bun.$`mktemp -d`.text()).trim()
  try {
    await Bun.write(`${folder}/note.mid`, midi(program, note))
    await Bun.$`fluidsynth -ni -R 0 -C 0 -r ${RATE} -g 0.6 -F ${folder}/note.wav ${SOUNDFONT} ${folder}/note.mid`.quiet()
    return new Float32Array(await Bun.$`ffmpeg -v error -i ${folder}/note.wav -ac 1 -f f32le -`.arrayBuffer())
  } finally { await Bun.$`rm -rf ${folder}` }
}

function told(name: string, sound: Float32Array) {
  const top = sound.reduce((a, v) => Math.max(a, Math.abs(v)), 0), start = Math.max(0, sound.findIndex((v) => Math.abs(v) > 0.03 * top))
  const m = measure(sound.slice(start)), at = (t: number) => db(power(sound, start + Math.round(t * RATE), start + Math.round((t + 0.1) * RATE)))
  const f = (v: number, d = 1) => v.toFixed(d).padStart(6)
  console.log(name.padEnd(18), `att ${f(m.attack * 1000, 0)}ms  fall ${f((at(0.05) - at(0.45)) / 0.4)} then ${f((at(0.6) - at(1.4)) / 0.8)} dB/s  centre ${f(m.centroid, 0)}  noise ${f(m.noise)}  move ${f(m.movement)}  fluct ${f(m.fluctuation, 2)}  H ${m.harmonics.slice(0, 10).map((v) => v?.toFixed(0) ?? "-").join(" ")}`)
  return m
}

async function notes() {
  for (const { name, seat, program, notes } of CHAIRS) for (const [pitch, key] of notes) {
    const rests = Array(seat).fill("r:w").join(" | "), chair = (music: string) => `tempo(120) { level(85) { { ${rests}${seat ? " | " : ""}${music} } } }`
    told(`${name} ${pitch}`, mono(play(chair(`${pitch}:w`), [0, 0, 65, 55, 0, 0, 2, 50, 0])))
    if (existsSync(SOUNDFONT)) told("   enregistré", await real(program, key))
    // The same note twice: how far apart are the two? 0 dB is a machine.
    const twice = mono(play(chair(`${pitch}:h r:h ${pitch}:h r:h`), [0, 0, 65, 55, 0, 0, 2, 50, 0])), half = 2 * RATE
    const [one, two] = [twice.slice(0, half), twice.slice(half, 2 * half)].map(measure)
    const apart = one.harmonics.slice(0, 10).map((v, h) => Math.abs((v ?? 0) - (two.harmonics[h] ?? 0)))
    console.log(`   deux fois : ${(apart.reduce((s, v) => s + v, 0) / 10).toFixed(2)} dB d'écart`)
  }
}

export const DIALS = { jazz: [0, 0, 40, 45, 45, 35, 0, 50, 0], tango: [0, 0, 65, 55, 0, 40, 2, 50, 0] }
type Part = { text: string; voice?: string }
const only = (parts: Part[], keep: (voice: string) => boolean) =>
  parts.map((p) => (p.voice && !keep(p.voice) ? `r:${p.text.split("!")[0].split(":")[1]}` : p.text)).join("")

async function chapters() {
  const list = [...Array.from({ length: 8 }, (_, chapter) => piece(100 + chapter, "tango", { chapter, song: 7 })), piece(11, "jazz"), piece(12, "jazz")]
  for (const { style, name, parts, notation, bpm, bars } of list) {
    const all = play(notation, DIALS[style as keyof typeof DIALS]), whole = await loudness(all)
    const voices = [...new Set(parts.flatMap((p: Part) => (p.voice && !p.text.startsWith("r") ? [p.voice.replace(/\d/, "")] : [])))] as string[]
    const stems: string[] = []
    // A chair is what the mix loses without it: alone, it would not be seated the same way.
    const dials = DIALS[style as keyof typeof DIALS]
    for (const voice of voices) {
      const rest = voice === "lead" ? null : play(only(parts, (v) => !v.startsWith(voice)), dials)
      const chair = rest ? { ms: 0, left: all.left.map((v, i) => v - (rest.left[i] ?? 0)), right: all.right.map((v, i) => v - (rest.right[i] ?? 0)) } : play(only(parts, (v) => v.startsWith(voice)), dials)
      stems.push(`${voice} ${(await loudness(chair)).lufs.toFixed(0)}`)
    }
    const side = db(power(all.left.map((v, i) => (v - all.right[i]) / 2))) - db(power(mono(all)))
    const x = mono(all), end = x.length
    const jump = Math.max(...[0, 1, 2, end - 3, end - 2, end - 1].map((i) => Math.abs(x[i])))
    // What still sounds where the next phrase begins, and at the cut.
    const next = Math.round((bars * 4 * 60 * RATE) / bpm)
    console.log((name ?? style).padEnd(15), `${(all.ms / 1000).toFixed(1)}s for ${(end / RATE).toFixed(0)}s | ${whole.lufs} LUFS, peak ${whole.peak} dBFS | side ${side.toFixed(0)} dB | edge ${jump.toFixed(5)} tail ${db(power(x, next, next + 4800)).toFixed(0)}→${db(power(x, end - 480, end)).toFixed(0)} | ${stems.join(", ")}`)
  }
}

if (import.meta.main) await (process.argv[2] === "chapters" ? chapters() : notes())
