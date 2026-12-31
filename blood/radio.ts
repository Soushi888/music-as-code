/**
 * Background music while the engine is being worked on: a new phrase each turn, rendered by
 * whatever `muse.wasm` is on disk at that moment. Stop it with `pkill -f radio.ts`.
 */
const here = import.meta.dir
const { piece } = require("./piece.js")
const pick = <T>(from: readonly T[]) => from[Math.floor(Math.random() * from.length)]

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

const sounds = [[0, 0, 40, 45, 45, 35]]
const file = `${process.env.TMPDIR ?? "/tmp"}/muse-radio-${process.pid}.wav`
for (let turn = 0; ; turn++) {
  try {
    const { notation } = piece(Math.floor(Math.random() * 2 ** 32))
    const wav = await render(notation, [...sounds[turn % sounds.length], 0])
    if (!wav.length) throw new Error("nothing rendered")
    await Bun.write(file, wav)
    console.log(notation)
    await Bun.$`paplay --volume=52000 ${file}`
  } catch (error) {
    console.log("radio waits:", String(error).slice(0, 120))
    await Bun.sleep(3000)
  }
}
