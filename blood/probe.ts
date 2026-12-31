const engine = (await WebAssembly.instantiate(await Bun.file(`${import.meta.dir}/muse.wasm`).arrayBuffer(), {})).instance.exports as any
function blow(lead: string, dials: number[]) {
  const text = new TextEncoder().encode(`tempo(96) { time(4/4) { key(F minor) { ${lead} } } }\n`)
  const [a, k, o] = [text.length, 6, 16_000_000].map((n) => engine.blood_alloc(n, 16) >>> 0)
  new Uint8Array(engine.memory.buffer).set(text, a); new Uint8Array(engine.memory.buffer).set(dials, k)
  const n = engine.muse_blow(a, text.length, k, 6, o, 16_000_000) >>> 0
  const pcm = new Int16Array(new Uint8Array(engine.memory.buffer).slice(o + 44, o + n).buffer)
  for (const [p, s] of [[a, text.length], [k, 6], [o, 16_000_000]]) engine.blood_free(p, s)
  return Float64Array.from({ length: pcm.length / 2 }, (_, i) => pcm[2 * i] / 32768)
}
for (const dials of [[0,0,0,0,0,0],[100,100,100,100,100,100],[100,0,0,0,0,100],[0,100,100,100,0,0]]) {
  const x = blow("1:q 3:e 4:e 5:h 1':w", dials)
  const rms = (from: number) => Math.sqrt(x.slice(48000 * from, 48000 * (from + 0.4)).reduce((s, v) => s + v * v, 0) / 19200)
  console.log(dials.join(","), "peak", Math.max(...x.map(Math.abs)).toFixed(2), "rms@0.1", rms(0.1).toFixed(3), "@3", rms(3).toFixed(3))
}
