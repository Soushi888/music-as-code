/**
 * Background music while the engine is being worked on: a new phrase each turn, rendered by
 * whatever `muse.wasm` is on disk at that moment. Stop it with `pkill -f radio.ts`.
 */
const here = import.meta.dir
const pick = <T>(from: readonly T[]) => from[Math.floor(Math.random() * from.length)]

const SCALE = ["1,", "3,", "4,", "b5,", "5,", "7,", "1", "3"]
// One bar each, in eighths: n is a note, r a rest.
const BARS = [
  ["n:e", "n:e", "n:e", "n:e", "n:q", "r:q"],
  ["n:q.", "n:q.", "n:q"],
  ["r:e", "n:e", "n:e", "n:e", "n:h"],
  ["n:q", "n:e", "n:e", "r:e", "n:e", "n:q"],
  ["n:h", "r:e", "n:e", "n:e", "n:e"],
  ["n:e.", "n:s", "n:q", "n:e.", "n:s", "n:q"],
]
const BASS = [
  "F2:q. F2:q. F2:q",
  "Bb2:q. Bb2:q. Bb2:q",
  "Db2:q. Db2:q. Db2:q",
  "C2:q. C2:q. C2:q",
]

/** A bar walks the scale by small steps from where the last one ended. */
function bar(from: number): [string, number] {
  let at = from
  const notes = pick(BARS).map((cell) => {
    if (cell.startsWith("r")) return cell
    at = Math.max(0, Math.min(SCALE.length - 1, at + pick([-2, -1, -1, 1, 1, 2])))
    return cell.replace("n", SCALE[at])
  })
  return [notes.join(" "), at]
}

/** Question, the same a step lower, a new idea, then home: MuseCode does the repeating. */
function piece(bpm: number): string {
  const [question, after] = bar(pick([1, 4, 6]))
  const [turn] = bar(after)
  const lead = `${question} transpose_diatonic(-1) { ${question} } ${turn} 1,:h r:h`
  const bass = [BASS[0], BASS[1], BASS[2], BASS[3]].join(" ")
  return `tempo(${bpm}) { time(4/4) { key(F minor) { { ${bass} | ${lead} } } } }`
}

async function render(notation: string, dials: number[]): Promise<Uint8Array> {
  const engine = (await WebAssembly.instantiate(await Bun.file(`${here}/muse.wasm`).arrayBuffer(), {})).instance.exports as any
  const text = new TextEncoder().encode(notation + "\n")
  const size = 24_000_000
  const [a, k, o] = [text.length, dials.length, size].map((n) => engine.blood_alloc(n, 16) >>> 0)
  new Uint8Array(engine.memory.buffer).set(text, a)
  new Uint8Array(engine.memory.buffer).set(dials, k)
  const length = engine.muse_blow(a, text.length, k, dials.length, o, size) >>> 0
  return new Uint8Array(engine.memory.buffer).slice(o, o + length)
}

const sounds = [[30, 0, 45, 50, 45, 40], [30, 0, 55, 25, 35, 60], [35, 35, 35, 65, 50, 30]]
const file = `${process.env.TMPDIR ?? "/tmp"}/muse-radio-${process.pid}.wav`
for (let turn = 0; ; turn++) {
  try {
    const notation = piece(pick([84, 92, 96, 104]))
    const wav = await render(notation, [...sounds[turn % sounds.length], 0])
    if (!wav.length) throw new Error("nothing rendered")
    await Bun.write(file, wav)
    console.log(notation)
    await Bun.$`pw-play --volume 0.55 ${file}`
  } catch (error) {
    console.log("radio waits:", String(error).slice(0, 120))
    await Bun.sleep(3000)
  }
}
