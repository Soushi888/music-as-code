/** Serves the practice page and engraves its score: notation from the grid, LilyPond from Blood. */
const { score, STEPS, ROWS } = require("./score.js")
const { piece, STYLES } = require("./piece.js")
import { bank } from "./bank.ts"

const here = import.meta.dir
const lilypondBin = process.env.LILYPOND ?? `${process.env.HOME}/.cache/musecode/lilypond/bin/lilypond`
const engine = (await WebAssembly.instantiate(await Bun.file(`${here}/muse.wasm`).arrayBuffer(), {})).instance.exports as any
engine.__wasm_call_ctors?.()

/** Hands the engine some text and reads back what it writes. */
function ask(door: string, notation: string, view?: number): string {
  const input = new TextEncoder().encode(notation + "\n")
  const size = 200_000
  const from = engine.blood_alloc(input.length, 16) >>> 0
  const to = engine.blood_alloc(size, 16) >>> 0
  const seat = engine.blood_alloc(1, 16) >>> 0
  new Uint8Array(engine.memory.buffer).set(input, from)
  new Uint8Array(engine.memory.buffer)[seat] = view ?? 0
  const length = (view === undefined ? engine[door](from, input.length, to, size) : engine[door](from, input.length, seat, 1, to, size)) >>> 0
  const text = new TextDecoder().decode(new Uint8Array(engine.memory.buffer).slice(to, to + length))
  engine.blood_free(from, input.length)
  engine.blood_free(to, size)
  engine.blood_free(seat, 1)
  return text
}

export const toLilyPond = (notation: string) => ask("muse_lilypond", notation)

/** 255 is the whole band, otherwise one seat (see app/score.blood). */
export const SEATS = [255, 0, 1, 2, 3, 4, 5, 8]

/** Every note as [eighth it starts on, eighths, pitch, seat]. */
export const events = (notation: string) => ask("muse_events", notation).trim().split("\n").map((line) => line.split(" ").map(Number))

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
    const [, step, length] = lines[Number(line) - 1]?.match(/% step (\d+)(?: for (\d+))?/) ?? []
    return step === undefined ? "<a>" : `<a data-step="${step}" data-length="${length ?? 1}">`
  })
}

export const engrave = (request: Request_) => engraveNotation(score(request.grid, request.bpm, request.echo))

/** The last scores engraved, so a page that asks again, or two pages, wait once. */
const engraved = new Map<string, Promise<string>>()
function engraveNotation(notation: string, mark = "Swing", view?: number): Promise<string> {
  const key = JSON.stringify([notation, mark, view])
  const known = engraved.get(key)
  if (known) return known
  const svg = runLilyPond(notation, mark, view)
  engraved.set(key, svg)
  svg.catch(() => engraved.delete(key))
  if (engraved.size > 80) engraved.delete(engraved.keys().next().value!)
  return svg
}

/** One page as tall as its music. LilyPond's own cropping engraves everything twice. */
const PAPER = String.raw`\paper { page-breaking = #ly:one-page-breaking paper-width = 188\mm
  top-margin = 2\mm bottom-margin = 2\mm left-margin = 3\mm right-margin = 3\mm }`

/** Only for notation this server wrote itself (from a grid or a seed). */
async function runLilyPond(notation: string, mark: string, view?: number): Promise<string> {
  const written = view === undefined ? toLilyPond(notation) : ask("muse_score", notation, view)
  const source = written.replaceAll('"Swing"', JSON.stringify(mark))
  const folder = (await Bun.$`mktemp -d`.text()).trim()
  try {
    await Bun.write(`${folder}/score.ly`, `${source}\n${PAPER}\n`)
    await Bun.$`${lilypondBin} --svg -o ${folder}/score ${folder}/score.ly`.quiet()
    return tagSteps(await Bun.file(`${folder}/score.svg`).text(), source)
  } finally {
    await Bun.$`rm -rf ${folder}`
  }
}

/** A phrase someone typed. Only what the MuseCode parser accepts goes further: the score is
    written from the parsed notes, never from the text. Without a view the score is left for
    later, so the phrase can be heard at once. */
export async function engraveOwn(phrase: string, bpm: number, view: number | null = 255) {
  const notation = `tempo(${bpm}) {\n  time(4/4) {\n    key(F minor) {\n${phrase}\n    }\n  }\n}`
  const notes = events(notation).filter((note) => note.length === 4)
  const end = Math.max(0, ...notes.map(([from, length]) => from + length))
  if (!notes.length || end > 400) return null
  const parts: { text: string; voice?: string; at?: number; length?: number }[] = []
  const lengths: Record<string, number> = { e: 1, q: 2, "q.": 3, h: 4, "h.": 6, w: 8 }
  let at = 0
  for (const text of phrase.split(/(\s+)/)) {
    const length = lengths[text.split("!")[0].split(":")[1]]
    if (length === undefined) parts.push({ text })
    else {
      parts.push({ text, voice: "sax", at, length })
      at += length
    }
  }
  return { notation, parts, bpm, bars: Math.ceil(end / 8), events: notes, view, svg: view === null ? "" : await engraveNotation(notation, "Laboratoire", view) }
}

export async function engravePiece(seed: number, style = "jazz", view: number | null = 255, form: { chapter?: number; song?: number } = {}) {
  const written = piece(seed, style, form)
  return { ...written, events: events(written.notation), view, svg: view === null ? "" : await engraveNotation(written.notation, written.mark, view) }
}

if (import.meta.main) {
  // Written before the first page asks for it: it takes half a minute, once.
  await bank().catch((error) => console.error(`bank: ${error.message}`))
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
      if (request.method === "POST" && pathname === "/mine") {
        const { phrase, bpm, view = 255 } = (await request.json().catch(() => null)) ?? {}
        const sound = typeof phrase === "string" && phrase.length <= 2000 && Number.isInteger(bpm) && bpm >= 40 && bpm <= 220
        const own = sound && (view === null || SEATS.includes(view)) ? await engraveOwn(phrase, bpm, view) : null
        return own ? Response.json(own) : new Response("not a phrase", { status: 400 })
      }
      if (request.method === "POST" && pathname === "/piece") {
        if (request.headers.get("content-type") !== "application/json") return new Response("json only", { status: 415 })
        const { seed, style, view = 255, chapter = 0, song = seed } = (await request.json().catch(() => null)) ?? {}
        if (!Number.isInteger(seed) || !Number.isInteger(song) || !Number.isInteger(chapter) || chapter < 0 || !Object.hasOwn(STYLES, style) || !(view === null || SEATS.includes(view)))
          return new Response("not a seed, a style and a seat", { status: 400 })
        return Response.json(await engravePiece(seed, style, view, { chapter, song }))
      }
      if (pathname === "/") return new Response(Bun.file(`${here}/radio.built.html`))
      // The recorded saxophone; a clone without the recordings plays the synthetic one.
      if (pathname === "/bank") {
        const file = await bank()
        return file ? new Response(Bun.file(file), { headers: { "cache-control": "no-cache" } }) : new Response("no recordings", { status: 404 })
      }
      if (pathname === "/exercice") return new Response(Bun.file(`${here}/sax.html`))
      return new Response("not found", { status: 404 })
    },
  })
  console.log(`http://127.0.0.1:${port}/`)
}
