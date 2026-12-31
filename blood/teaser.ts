/** Renders a short video: the score advancing with the saxophone, all from one MuseCode text. */
const { toLilyPond } = await import("./serve.ts")
const { score } = require("./score.js")

const here = import.meta.dir
const [out] = process.argv.slice(2)
const lilypond = process.env.LILYPOND ?? `${process.env.HOME}/.cache/musecode/lilypond/bin/lilypond`
const grid = [7, null, 5, 4, 3, null, 3, null, 5, 4, 3, 1, 0, null, null, null]
const bpm = 96, dials = [30, 0, 45, 50, 40, 35, 0]
const notation = score(grid, bpm, false)
const work = (await Bun.$`mktemp -d`.text()).trim()

const engine = (await WebAssembly.instantiate(await Bun.file(`${here}/muse.wasm`).arrayBuffer(), {})).instance.exports as any
const text = new TextEncoder().encode(notation + "\n")
const [a, k, o] = [text.length, 7, 16_000_000].map((n) => engine.blood_alloc(n, 16) >>> 0)
new Uint8Array(engine.memory.buffer).set(text, a)
new Uint8Array(engine.memory.buffer).set(dials, k)
const length = engine.muse_blow(a, text.length, k, 7, o, 16_000_000) >>> 0
await Bun.write(`${work}/sound.wav`, new Uint8Array(engine.memory.buffer).slice(o, o + length))

// One picture per eighth: the same LilyPond, with that eighth's head in red.
const source: string = toLilyPond(notation)
for (let step = 0; step < 16; step++) {
  const marked = source.replace(new RegExp(`^(.*% step ${step})$`, "m"), "  \\once \\override NoteHead.color = #red \\once \\override Rest.color = #red\n$1")
  await Bun.write(`${work}/${step}.ly`, marked.replace("\\paper { indent = 0", "\\paper { indent = 0 paper-width = 200\\mm paper-height = 60\\mm"))
  await Bun.$`${lilypond} --png -dresolution=220 -o ${work}/${step} ${work}/${step}.ly`.quiet()
  await Bun.$`convert ${work}/${step}.png -trim +repage -resize 1120x300 -background white -gravity center -extent 1180x360 ${work}/${step}.png`
}

const eighth = 30 / bpm, late = (dials[4] / 100) * eighth / 3
const lasts = (step: number) => (step % 2 === 0 ? eighth + late : eighth - late)
const frames = Array.from({ length: 32 }, (_, i) => `file '${work}/${i % 16}.png'\nduration ${lasts(i % 16).toFixed(4)}`)
await Bun.write(`${work}/frames.txt`, `${frames.join("\n")}\nfile '${work}/15.png'\n`)

const font = (await Bun.$`fc-match -f %{file} sans:bold`.text()).trim()
const line = (words: string, y: number, size: number, colour: string) =>
  `drawtext=fontfile=${font}:text='${words}':x=(w-text_w)/2:y=${y}:fontsize=${size}:fontcolor=${colour}`
const picture = [
  "pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x141113",
  line("MuseCode, in Blood", 60, 56, "0xdc1f3a"),
  line("one music text in, the score and the saxophone out", 140, 28, "0xf2ede6"),
  line("score engraved by LilyPond   |   alto harmonics captured from FluidR3 GM", 660, 20, "0x8d8589"),
  "fps=30", "format=yuv420p",
].join(",")
// The loop is heard twice: the render's tail is cut at the loop's end, then repeated.
const loop = (8 * 60) / bpm
await Bun.$`ffmpeg -v error -y -f concat -safe 0 -i ${work}/frames.txt -stream_loop 1 -t ${loop} -i ${work}/sound.wav -vf ${picture} -c:v libx264 -crf 20 -c:a aac -b:a 192k -t ${2 * loop} ${out}`
await Bun.$`rm -rf ${work}`
console.log(out)
