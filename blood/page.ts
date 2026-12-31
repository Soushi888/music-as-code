/** Builds the saxophone practice page: the Blood module inlined, the grid turned into `.muse` text. */
const here = import.meta.dir
const wasm = Buffer.from(await Bun.file(`${here}/muse.wasm`).arrayBuffer()).toString("base64")
const template = await Bun.file(`${here}/page.html`).text()
const out = process.argv[2] ?? `${here}/sax.html`
await Bun.write(out, template.replace("__WASM__", wasm).replace("__SCORE__", await Bun.file(`${here}/score.js`).text()))
const radio = await Bun.file(`${here}/radio.html`).text()
await Bun.write(`${here}/radio.built.html`, radio.replace("__CLOCK__", (await Bun.file(`${here}/clock.js`).text()).replaceAll("export ", "")).replace("__MOODS__", (await Bun.file(`${here}/moods.js`).text()).replace(/if \(typeof module.*\n/, "")).replace("__WASM__", wasm))
console.log(out)
