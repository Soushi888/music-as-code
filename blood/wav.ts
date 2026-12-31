/** Writes the old and new voices of one phrase to WAV files, to look at or listen to. */
const [folder] = process.argv.slice(2)
const engine = (await WebAssembly.instantiate(await Bun.file(`${import.meta.dir}/muse.wasm`).arrayBuffer(), {})).instance.exports as any
const text = new TextEncoder().encode("tempo(96) { time(4/4) { key(F minor) { 1:e 3:e 4:e b5:e 5:h 7:e 5:e 4:q 1':h } } }\n")
for (const [name, dials] of [["old", null], ["club", [45, 10, 45, 55, 55, 35]], ["saigne", [90, 80, 30, 90, 30, 25]]] as const) {
  const [a, k, o] = [text.length, 6, 16_000_000].map((n) => engine.blood_alloc(n, 16) >>> 0)
  new Uint8Array(engine.memory.buffer).set(text, a)
  if (dials) new Uint8Array(engine.memory.buffer).set(dials, k)
  const n = (dials ? engine.muse_blow(a, text.length, k, 6, o, 16_000_000) : engine.muse_render(a, text.length, o, 16_000_000)) >>> 0
  await Bun.write(`${folder}/${name}.wav`, new Uint8Array(engine.memory.buffer).slice(o, o + n))
  for (const [p, s] of [[a, text.length], [k, 6], [o, 16_000_000]]) engine.blood_free(p, s)
}
