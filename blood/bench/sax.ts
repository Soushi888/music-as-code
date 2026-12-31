/**
 * How far is our synthetic saxophone from a real one? `bun bench/sax.ts` renders single notes
 * with the engine in ../muse.wasm, measures them and any recording found in
 * ../.local/reference-sax, and writes ../.local/sax-bench/index.html.
 */
import { bank } from "../bank.ts"
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs"
import { measure, note, RATE, split, type Measures } from "./measure"

const root = `${import.meta.dir}/..`
const references = `${root}/.local/reference-sax`
const output = `${root}/.local/sax-bench`
const work = `${output}/tmp`

/** breath, growl, vibrato, brightness, swing, room, voice (0 = sax), fancy, take.
 * The radio's jazz dials with the room at 0, to compare with a dry recording. */
const DIALS = [0, 0, 40, 45, 45, 0, 0, 50, 0]

const single = (id: string, label: string, pitch: string, midi: number, level: number, tempo = 60) =>
  ({ id, label, midi, text: `tempo(${tempo}) { level(${level}) { ${pitch}:w } }` })

export const SOUNDS = [
  single("grave-doux", "Grave, doux (fa 3 entendu)", "F3", 53, 40),
  single("grave-fort", "Grave, fort (fa 3 entendu)", "F3", 53, 100),
  single("medium-doux", "Médium, doux (fa 4 entendu)", "F4", 65, 40),
  single("medium-fort", "Médium, fort (fa 4 entendu)", "F4", 65, 100),
  single("aigu-doux", "Aigu, doux (fa 5 entendu)", "F5", 77, 40),
  single("aigu-fort", "Aigu, fort (fa 5 entendu)", "F5", 77, 100),
  single("vibrato", "Note longue avec vibrato (la 4 entendu)", "A4", 69, 70, 40),
]

/** The bench sounds a University of Iowa file can answer, by its name: pp is soft, ff is
 * loud, and the mf file with vibrato answers the vibrato note. null for any other name. */
export function answered(file: string) {
  const found = /\.(NoVib|Vib)\.(pp|mf|ff)\./i.exec(file)
  if (!found) return null
  const [, vib, dynamic] = found.map((v) => v.toLowerCase())
  return SOUNDS.filter(({ id }) =>
    vib === "vib" ? id === "vibrato" && dynamic === "mf" : id.endsWith({ pp: "-doux", ff: "-fort" }[dynamic] ?? "none"))
}

const README = `# Enregistrer ton alto : deux minutes

**Réglage** : pièce calme, micro à environ 50 cm, un peu de côté par rapport au pavillon, **mono 48 kHz**, sans réverbération, sans réduction de bruit ni gain automatique. Règle le gain sur ta note la plus forte et n'y touche plus.

**Une note par fichier**, tenue environ 4 secondes, un silence avant et après. Dépose les fichiers ici (wav, flac, mp3, m4a ou aiff) avec ces noms. Les notes sont celles que tu **lis** à l'alto.

| Fichier | Note écrite | Comment |
|---|---|---|
| grave-doux | ré grave (sous la portée) | doux, sans vibrato |
| grave-fort | ré grave | fort, sans vibrato |
| medium-doux | ré 4e ligne (avec la clé d'octave) | doux, sans vibrato |
| medium-fort | ré 4e ligne | fort, sans vibrato |
| aigu-doux | ré au-dessus de la portée (clés de paume) | doux, sans vibrato |
| aigu-fort | ré au-dessus de la portée | fort, sans vibrato |
| vibrato | fa dièse 5e ligne | 8 secondes, ton vibrato habituel |
| scoop | fa dièse 5e ligne | attaque par en dessous |
| growl | fa dièse 5e ligne | growl |

Le jeu d'alto de l'université d'Iowa (AltoSax.*.aiff, gammes de notes séparées par des silences) peut rester à côté : le banc y prend lui-même les notes qu'il lui faut.

Une deuxième prise : ajoute « -2 » (grave-doux-2.wav). Puis : \`bun bench/sax.ts\`.
`

/** `answers` names the bench sound a recording was picked for. */
type Sound = { id: string; label: string; wav: Uint8Array; picture: string; measures: Measures; answers?: string }

/** The recorded notes in the engine's memory, once; empty (the synthetic voice) without them or with SYNTHETIC=1. */
let loaded: Promise<{ at: number; length: number }> | undefined
const recorded = (engine: any) => (loaded ??= (async () => {
  const file = process.env.SYNTHETIC ? null : await bank()
  const bytes = file ? await Bun.file(file).bytes() : new Uint8Array(0)
  const at = engine.blood_alloc(Math.max(bytes.length, 1), 16) >>> 0
  new Uint8Array(engine.memory.buffer).set(bytes, at)
  return { at, length: bytes.length }
})())

async function render(engine: any, text: string): Promise<Uint8Array> {
  const input = new TextEncoder().encode(text + "\n"), size = 16_000_000
  const [from, at, to] = [input.length, DIALS.length, size].map((n) => engine.blood_alloc(n, 16) >>> 0)
  new Uint8Array(engine.memory.buffer).set(input, from)
  new Uint8Array(engine.memory.buffer).set(DIALS, at)
  const recordings = await recorded(engine)
  const length = engine.muse_play(from, input.length, at, DIALS.length, recordings.at, recordings.length, to, size) >>> 0
  const wav = new Uint8Array(engine.memory.buffer).slice(to, to + length)
  engine.blood_free(from, input.length); engine.blood_free(at, DIALS.length); engine.blood_free(to, size)
  if (!length) throw new Error(`le moteur n'a rien rendu pour ${text}`)
  return wav
}

async function decode(file: string): Promise<Float32Array> {
  return new Float32Array(await Bun.$`ffmpeg -v error -i ${file} -ac 1 -ar ${RATE} -f f32le -`.arrayBuffer())
}

/** Measures one note and makes its player and spectrogram (peak at -1 dB). */
async function study(id: string, label: string, samples: Float32Array): Promise<Sound> {
  const measures = measure(samples)
  const peak = samples.reduce((top, v) => Math.max(top, Math.abs(v)), 1e-9)
  await Bun.write(`${work}/clip.f32`, samples.map((v) => (v * 0.89) / peak))
  await Bun.$`ffmpeg -v error -y -f f32le -ar ${RATE} -ac 1 -i ${work}/clip.f32 -c:a pcm_s16le ${work}/clip.wav`
  await Bun.$`ffmpeg -v error -y -i ${work}/clip.wav -lavfi showspectrumpic=s=640x300:stop=10000:drange=90:color=magma ${work}/clip.png`
  return {
    id, label, measures,
    wav: await Bun.file(`${work}/clip.wav`).bytes(),
    picture: Buffer.from(await Bun.file(`${work}/clip.png`).bytes()).toString("base64"),
  }
}

/** The bench sound a recording answers: by its name, else by pitch for an unnamed one. */
function partner(reference: Sound, ours: Sound[]): Sound | undefined {
  if (reference.answers) return ours.find((s) => s.id === reference.answers)
  const named = ours.find((s) => new RegExp(`^${s.id}([-_ ]?\\d+)?$`, "i").test(reference.id))
  if (named || /scoop|growl/i.test(reference.id)) return named
  const distance = (s: Sound) => Math.abs(Math.log2(reference.measures.pitch / s.measures.pitch))
  const close = ours.filter((s) => s.id !== "vibrato").sort((a, b) => distance(a) - distance(b))[0]
  return close && distance(close) < 0.3 ? close : undefined
}

const fixed = (value: number, digits = 1) => value.toFixed(digits).replace(".", ",")

/** Each row of the table; `unit` is a difference an ear notices, used to rank the gaps. */
const ROWS: { name: string; unit: number; show: (m: Measures) => string; value: (m: Measures) => number | null; scale?: "ratio"; say: (ours: number, real: number) => string }[] = [
  { name: "Centroïde spectral (Hz)", unit: 0.25, scale: "ratio", show: (m) => fixed(m.centroid, 0), value: (m) => m.centroid,
    say: (a, b) => `Notre timbre est trop ${a > b ? "brillant" : "sombre"} : centre du spectre à ${fixed(a, 0)} Hz contre ${fixed(b, 0)} Hz.` },
  { name: "Bruit entre les harmoniques (dB)", unit: 6, show: (m) => fixed(m.noise), value: (m) => m.noise,
    say: (a, b) => `${a < b ? "Il manque du souffle" : "Il y a trop de souffle"} : ${fixed(a)} dB chez nous contre ${fixed(b)} dB.` },
  { name: "Attaque (ms, 10-90 % des 250 premières ms)", unit: 0.6, scale: "ratio", show: (m) => fixed(m.attack * 1000, 0), value: (m) => Math.max(m.attack, 0.005),
    say: (a, b) => `Notre attaque est trop ${a > b ? "lente" : "brusque"} : ${fixed(a * 1000, 0)} ms contre ${fixed(b * 1000, 0)} ms.` },
  { name: "Vibrato, vitesse (Hz)", unit: 0.6, show: (m) => (m.vibratoRate == null ? "aucun" : fixed(m.vibratoRate)), value: (m) => m.vibratoRate,
    say: (a, b) => `Notre vibrato est trop ${a > b ? "rapide" : "lent"} : ${fixed(a)} Hz contre ${fixed(b)} Hz.` },
  { name: "Vibrato, profondeur (± cents)", unit: 8, show: (m) => (m.vibratoRate == null ? "—" : fixed(m.vibratoDepth, 0)), value: (m) => (m.vibratoRate == null ? 0 : m.vibratoDepth),
    say: (a, b) => `Notre vibrato est trop ${a > b ? "large" : "étroit"} : ± ${fixed(a, 0)} cents contre ± ${fixed(b, 0)}.` },
  { name: "Fluctuation d'amplitude (dB)", unit: 0.4, show: (m) => fixed(m.fluctuation, 2), value: (m) => m.fluctuation,
    say: (a, b) => `Notre volume est trop ${a < b ? "lisse" : "agité"} : il bouge de ${fixed(a, 2)} dB contre ${fixed(b, 2)} dB.` },
  { name: "Mouvement du spectre (dB)", unit: 0.8, show: (m) => fixed(m.movement), value: (m) => m.movement,
    say: (a, b) => `Notre timbre ${a < b ? "est trop figé (ce qui sonne MIDI)" : "bouge trop"} : les harmoniques varient de ${fixed(a)} dB contre ${fixed(b)} dB.` },
]

function gaps(pairs: [Sound, Sound][]): string[] {
  const found = ROWS.flatMap((row) => {
    const values = pairs.flatMap(([ours, real]) => {
      if (row.name.startsWith("Vibrato") && ours.id !== "vibrato") return []
      const a = row.value(ours.measures), b = row.value(real.measures)
      return a == null || b == null ? [] : [[a, b, ours.label] as const]
    })
    if (!values.length) return []
    const apart = values.map(([a, b]) => (row.scale === "ratio" ? Math.abs(Math.log2(a / b)) : Math.abs(a - b)) / row.unit)
    const average = (i: 0 | 1) => values.reduce((s, v) => s + v[i], 0) / values.length
    const [a, b] = [average(0), average(1)]
    // Errors in both directions cancel in an average: then the worst note is quoted instead.
    const overall = (row.scale === "ratio" ? Math.abs(Math.log2(a / b)) : Math.abs(a - b)) / row.unit
    const worst = apart.indexOf(Math.max(...apart))
    const text = overall >= 1 ? row.say(a, b) : `Selon la note, dans un sens ou dans l'autre. Le pire cas, ${values[worst][2]} : ${row.say(values[worst][0], values[worst][1])}`
    return [{ score: apart.reduce((s, v) => s + v, 0) / apart.length, text }]
  })
  const harmonics = Array.from({ length: 16 }, (_, h) => {
    const d = pairs.flatMap(([a, b]) => {
      const x = a.measures.harmonics[h], y = b.measures.harmonics[h]
      // Two harmonics both far under the strongest cannot be told apart by ear.
      return x == null || y == null ? [] : [Math.max(x, -50) - Math.max(y, -50)]
    })
    return { h: h + 1, d: d.reduce((s, v) => s + v, 0) / (d.length || 1), size: d.reduce((s, v) => s + Math.abs(v), 0) / (d.length || 1) }
  })
  const worst = [...harmonics].sort((a, b) => b.size - a.size).slice(0, 3)
  found.push({
    score: harmonics.reduce((s, x) => s + x.size, 0) / 16 / 5,
    text: `L'équilibre des harmoniques diffère : ${worst.map((x) => `l'harmonique ${x.h} est ${fixed(Math.abs(x.d), 0)} dB trop ${x.d > 0 ? "forte" : "faible"}`).join(", ")}.`,
  })
  // Under one unit, an ear would not tell: it is not called a gap.
  return found.filter((g) => g.score >= 1).sort((a, b) => b.score - a.score).slice(0, 3).map((g) => g.text)
}

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)

function column(title: string, sound: Sound): string {
  return `<figure><figcaption>${escape(title)} · ${fixed(sound.measures.pitch)} Hz · ${fixed(sound.measures.seconds)} s</figcaption>
<img alt="Spectrogramme, 0 à 10 kHz" src="data:image/png;base64,${sound.picture}">
<audio controls preload="none" src="data:audio/wav;base64,${Buffer.from(sound.wav).toString("base64")}"></audio></figure>`
}

function section(title: string, sounds: [string, Sound][]): string {
  const cells = (show: (m: Measures) => string) => sounds.map(([, s]) => `<td>${show(s.measures)}</td>`).join("")
  return `<section><h2>${escape(title)}</h2><div class="pair">${sounds.map(([name, s]) => column(name, s)).join("")}</div>
<div><table><tr><th>Mesure</th>${sounds.map(([name]) => `<th>${escape(name)}</th>`).join("")}</tr>
${ROWS.map((row) => `<tr><th>${row.name}</th>${cells(row.show)}</tr>`).join("\n")}</table>
<table class="harmonics"><tr><th>Harmonique (dB)</th>${Array.from({ length: 16 }, (_, h) => `<th>${h + 1}</th>`).join("")}</tr>
${sounds.map(([name, s]) => `<tr><th>${escape(name)}</th>${s.measures.harmonics.map((v) => `<td>${v == null ? "—" : fixed(v, 0)}</td>`).join("")}</tr>`).join("\n")}</table></div></section>`
}

function page(ours: Sound[], real: Sound[]): string {
  const pairs = real.flatMap((r) => {
    const o = partner(r, ours)
    return o ? [[o, r] as [Sound, Sound]] : []
  })
  const alone = real.filter((r) => !pairs.some(([, p]) => p === r))
  const found = pairs.length ? gaps(pairs) : []
  const verdict = pairs.length
    ? `<h2>Les trois plus grands écarts</h2>${found.length ? `<ol>${found.map((g) => `<li>${escape(g)}</li>`).join("")}</ol>` : "<p>Aucun écart audible sur ces mesures.</p>"}<p>Moyenne sur ${pairs.length} paire(s).</p>`
    : `<h2>Aucune référence à comparer</h2><p>Seule notre voix est mesurée. Enregistre ton alto en suivant <code>.local/reference-sax/LISEZMOI.md</code>, puis relance <code>bun bench/sax.ts</code>.</p>`
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Banc du saxophone</title>
<style>
:root { color-scheme: dark } body { background: #14110f; color: #eadfce; font: 15px/1.5 system-ui, sans-serif; margin: 0 auto; max-width: 1400px; padding: 24px }
h1, h2 { color: #f2b66d } section { border-top: 1px solid #3a3029; margin-top: 32px }
.pair { display: flex; flex-wrap: wrap; gap: 16px } figure { margin: 0; flex: 1 1 420px; max-width: 680px } img, audio { width: 100% }
table { border-collapse: collapse; margin-top: 14px } th, td { border: 1px solid #3a3029; padding: 4px 9px; text-align: right } th:first-child { text-align: left }
.harmonics { font-size: 13px }
</style></head><body>
<h1>Banc du saxophone</h1>
<p>Notre voix : <code>muse_play</code>, réglages ${DIALS.join(" ")} (jazz de la radio, sans réverbération). Spectrogrammes de 0 à 10 kHz, chaque son ramené au même pic.</p>
${verdict}
${ours.map((o) => section(o.label, [["Nous", o], ...pairs.filter(([a]) => a === o).map(([, r]) => [r.id, r] as [string, Sound])])).join("\n")}
${alone.map((r) => section(`Référence sans vis-à-vis : ${r.id}`, [[r.id, r]])).join("\n")}
</body></html>
`
}

if (import.meta.main) {
  mkdirSync(references, { recursive: true })
  mkdirSync(work, { recursive: true })
  if (!existsSync(`${references}/LISEZMOI.md`)) await Bun.write(`${references}/LISEZMOI.md`, README)

  const engine = (await WebAssembly.instantiate(await Bun.file(`${root}/muse.wasm`).arrayBuffer(), {})).instance.exports as any
  const ours: Sound[] = []
  for (const { id, label, text } of SOUNDS) {
    await Bun.write(`${work}/ours.wav`, await render(engine, text))
    ours.push(await study(id, label, note(await decode(`${work}/ours.wav`))))
  }

  const real: Sound[] = []
  for (const file of readdirSync(references).filter((f) => /\.(wav|flac|mp3|m4a|aif|aiff)$/i.test(f)).sort()) {
    const id = file.replace(/\.[^.]+$/, "")
    const wanted = answered(file)
    if (wanted && !wanted.length) continue
    const samples = await decode(`${references}/${file}`)
    // One of our own recordings holds one note; an Iowa file holds a chromatic run.
    if (!wanted) {
      await study(id, id, note(samples)).then((s) => real.push(s), (e) => console.warn(`ignoré : ${file} (${e.message})`))
      continue
    }
    const notes = split(samples).filter((n) => n.length > RATE * 0.5)
    const heard = notes.map((n) => ({ n, midi: Math.round(69 + 12 * Math.log2(measure(n).pitch / 440)) }))
    for (const sound of wanted) {
      const found = heard.find((h) => h.midi === sound.midi)
      if (!found) continue
      const name = `Iowa ${id.replace(/^AltoSax\./, "").replace(/\.[^.]+$/, "")}`
      real.push({ ...(await study(name, name, found.n)), answers: sound.id })
    }
  }

  await Bun.write(`${output}/index.html`, page(ours, real))
  rmSync(work, { recursive: true })
  for (const s of ours) {
    const m = s.measures
    console.log(s.id.padEnd(12), ROWS.map((r) => r.show(m)).join(" | "), "| H1-16", m.harmonics.map((v) => v?.toFixed(0) ?? "-").join(" "), `| ${m.pitch.toFixed(1)} Hz`)
  }
  for (const r of real) {
    const m = r.measures
    console.log(r.id.padEnd(16), r.answers ?? "", ROWS.map((row) => row.show(m)).join(" | "), "| H1-16", m.harmonics.map((v) => v?.toFixed(0) ?? "-").join(" "), `| ${m.pitch.toFixed(1)} Hz ${m.seconds.toFixed(1)} s`)
  }
  const pairs = real.flatMap((r) => (partner(r, ours) ? [[partner(r, ours)!, r] as [Sound, Sound]] : []))
  if (pairs.length) console.log(gaps(pairs).join("\n"))
  console.log(real.length ? `${real.length} référence(s) comparée(s)` : "aucune référence dans .local/reference-sax : seule notre voix est mesurée")
  console.log(`${output}/index.html`)
}
