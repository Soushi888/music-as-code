/** Serves the practice page and engraves its score: notation from the grid, LilyPond from Blood. */
const { score, STEPS, ROWS } = require("./score.js")
const { piece, STYLES } = require("./piece.js")

const here = import.meta.dir
const lilypondBin = process.env.LILYPOND ?? `${process.env.HOME}/.cache/musecode/lilypond/bin/lilypond`
const engine = (await WebAssembly.instantiate(await Bun.file(`${here}/muse.wasm`).arrayBuffer(), {})).instance.exports as any
engine.__wasm_call_ctors?.()

export function toLilyPond(notation: string): string {
  const input = new TextEncoder().encode(notation + "\n")
  const size = 100_000
  const from = engine.blood_alloc(input.length, 16) >>> 0
  const to = engine.blood_alloc(size, 16) >>> 0
  new Uint8Array(engine.memory.buffer).set(input, from)
  const length = engine.muse_lilypond(from, input.length, to, size) >>> 0
  const text = new TextDecoder().decode(new Uint8Array(engine.memory.buffer).slice(to, to + length))
  engine.blood_free(from, input.length)
  engine.blood_free(to, size)
  return text
}

/** LilyPond runs Scheme from its input, so the server takes a grid, never a `.ly` or free text. */
type Request_ = { grid: (number | null)[]; bpm: number; echo: boolean }
function isGridRequest(body: any): body is Request_ {
  return (
    Array.isArray(body?.grid) && body.grid.length === STEPS &&
    body.grid.every((n: unknown) => n === null || (Number.isInteger(n) && (n as number) >= 0 && (n as number) < ROWS.length)) &&
    Number.isInteger(body.bpm) && body.bpm >= 40 && body.bpm <= 240 && typeof body.echo === "boolean"
  )
}

/** Turns LilyPond's point-and-click links into `data-step`, read from the tagged source line. */
export function tagSteps(svg: string, source: string): string {
  const lines = source.split("\n")
  return svg.replace(/<a[^>]*xlink:href="textedit:\/\/[^"]*?:(\d+):\d+:\d+"[^>]*>/g, (_link, line) => {
    const step = lines[Number(line) - 1]?.match(/% step (\d+)/)?.[1]
    return step === undefined ? "<a>" : `<a data-step="${step}">`
  })
}

export const engrave = (request: Request_) => engraveNotation(score(request.grid, request.bpm, request.echo))

/** Only for notation this server wrote itself (from a grid or a seed). */
async function engraveNotation(notation: string, mark = "Swing"): Promise<string> {
  const source = toLilyPond(notation).replace('"Swing"', JSON.stringify(mark))
  const folder = (await Bun.$`mktemp -d`.text()).trim()
  try {
    await Bun.write(`${folder}/score.ly`, source)
    await Bun.$`${lilypondBin} --svg -dcrop -o ${folder}/score ${folder}/score.ly`.quiet()
    const file = (await Bun.file(`${folder}/score.cropped.svg`).exists()) ? "score.cropped.svg" : "score.svg"
    return tagSteps(await Bun.file(`${folder}/${file}`).text(), source)
  } finally {
    await Bun.$`rm -rf ${folder}`
  }
}

export async function engravePiece(seed: number, style = "jazz") {
  const written = piece(seed, style)
  return { ...written, svg: await engraveNotation(written.notation, written.mark) }
}

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 4407)
  const hosts = [`127.0.0.1:${port}`, `localhost:${port}`]
  Bun.serve({
    hostname: "127.0.0.1",
    port,
    async fetch(request) {
      if (!hosts.includes(request.headers.get("host") ?? "")) return new Response("forbidden", { status: 403 })
      const { pathname } = new URL(request.url)
      if (request.method === "POST" && pathname === "/score") {
        if (request.headers.get("content-type") !== "application/json") return new Response("json only", { status: 415 })
        const body = await request.json().catch(() => null)
        if (!isGridRequest(body)) return new Response("not a grid", { status: 400 })
        return new Response(await engrave(body), { headers: { "content-type": "image/svg+xml" } })
      }
      if (request.method === "POST" && pathname === "/piece") {
        if (request.headers.get("content-type") !== "application/json") return new Response("json only", { status: 415 })
        const { seed, style } = (await request.json().catch(() => null)) ?? {}
        if (!Number.isInteger(seed) || !Object.hasOwn(STYLES, style)) return new Response("not a seed and a style", { status: 400 })
        return Response.json(await engravePiece(seed, style))
      }
      if (pathname === "/") return new Response(Bun.file(`${here}/radio.built.html`))
      if (pathname === "/exercice") return new Response(Bun.file(`${here}/sax.html`))
      return new Response("not found", { status: 404 })
    },
  })
  console.log(`http://127.0.0.1:${port}/`)
}
