/**
 * Capture instruments: play single notes of a General MIDI soundfont, measure the level of
 * each harmonic during the attack and once the note has settled, and write Blood tables.
 */
const soundfont = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
const RATE = 48000
const HARMONICS = 20

// General MIDI programs counted from 0; where each is measured, in seconds.
// `stiff`: a thick string sounds its upper partials sharp, more and more.
const INSTRUMENTS: Record<string, { program: number; notes: number[]; attack: number[]; sustain: number[]; stiff?: number }> = {
  alto: { program: 65, notes: [53, 58, 63, 68, 72], attack: [0, 0.09], sustain: [0.5, 1.3] },
  bandoneon: { program: 23, notes: [52, 57, 62, 67, 72], attack: [0, 0.09], sustain: [0.5, 1.3] },
  bass: { program: 32, notes: [31, 34, 38, 41, 45], attack: [0, 0.09], sustain: [0.15, 0.7] },
  violin: { program: 40, notes: [55, 62, 69, 76, 83], attack: [0, 0.12], sustain: [0.5, 1.3] },
  piano: { program: 0, stiff: 0.0012, notes: [36, 48, 60, 67, 72], attack: [0, 0.06], sustain: [0.1, 0.6] },
  guitar: { program: 27, notes: [48, 55, 60, 67, 72], attack: [0, 0.06], sustain: [0.1, 0.6] },
}

/** A one-note standard MIDI file, 96 ticks to the quarter at 60 bpm. */
function midi(program: number, note: number): Uint8Array {
  const track = [0, 0xff, 0x51, 3, 0x0f, 0x42, 0x40, 0, 0xc0, program, 0, 0x90, note, 100, 0x81, 0x40, 0x80, note, 0, 0, 0xff, 0x2f, 0]
  return Uint8Array.from([..."MThd"].map((c) => c.charCodeAt(0)).concat([0, 0, 0, 6, 0, 0, 0, 1, 0, 96],
    [..."MTrk"].map((c) => c.charCodeAt(0)), [0, 0, 0, track.length], track))
}

function harmonics(window: Int16Array, note: number, stiff = 0): number[] {
  const amplitude = (hz: number) => {
    let real = 0, imaginary = 0
    for (let i = 0; i < window.length; i++) {
      const hann = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / window.length)
      real += window[i] * hann * Math.cos((2 * Math.PI * hz * i) / RATE)
      imaginary += window[i] * hann * Math.sin((2 * Math.PI * hz * i) / RATE)
    }
    return Math.hypot(real, imaginary)
  }
  // A sample is rarely exactly in tune: each harmonic is sought a little around its place.
  const near = (hz: number, sharp: number) => Math.max(...Array.from({ length: 29 + Math.round(sharp * 1000) }, (_, i) => amplitude(hz * (1 + (i - 14) * 0.001))))
  const base = 440 * 2 ** ((note - 69) / 12)
  const levels = Array.from({ length: HARMONICS }, (_, h) => (base * (h + 1) < RATE / 2 ? near(base * (h + 1), Math.min((stiff * (h + 1) ** 2) / 2, 0.4 / (h + 1))) : 0))
  const top = Math.max(...levels) || 1
  return levels.map((v) => v / top)
}

async function captured(program: number, note: number, windows: number[][], stiff?: number): Promise<number[][]> {
  const folder = (await Bun.$`mktemp -d`.text()).trim()
  await Bun.write(`${folder}/note.mid`, midi(program, note))
  await Bun.$`fluidsynth -ni -R 0 -C 0 -r ${RATE} -g 0.6 -F ${folder}/note.wav ${soundfont} ${folder}/note.mid`.quiet()
  const pcm = new Int16Array(await Bun.$`ffmpeg -v error -i ${folder}/note.wav -ac 1 -f s16le -`.arrayBuffer())
  await Bun.$`rm -rf ${folder}`
  return windows.map(([from, to]) => harmonics(pcm.slice(RATE * from, RATE * to), note, stiff))
}

const rows = (tables: number[][]) => tables.map((t) => `        [${t.map((v) => v.toFixed(3)).join(", ")}]`).join("\n")
const table = (name: string, tables: number[][]) => `pub fn captured_${name}() -> [[f64; ${HARMONICS}]; 5] {
    [
${rows(tables)}
    ]
}
`
const functions: string[] = []
for (const [name, { program, notes, attack, sustain, stiff }] of Object.entries(INSTRUMENTS)) {
  const measured = await Promise.all(notes.map((note) => captured(program, note, [attack, sustain], stiff)))
  functions.push(`pub fn ${name}_notes() -> [i32; 5] { [${notes.join(", ")}] }\n`)
  functions.push(table(`${name}_attack`, measured.map((m) => m[0])), table(name, measured.map((m) => m[1])))
  console.log(name, measured[2][1].slice(0, 8).map((v) => v.toFixed(2)).join(" "))
}
await Bun.write(`${import.meta.dir}/app/captured.blood`, `/// Written by \`capture.ts\` from FluidR3 GM: do not edit by hand.
/// The level of 20 harmonics at five pitches, in the attack and in the held note.
namespace muse

${functions.join("\n")}
/// The harmonic's level at a pitch, between the two captured notes around it.
fn captured_level(table: [[f64; ${HARMONICS}]; 5], at: [i32; 5], midi: i32, h: u64) -> f64 {
    if midi <= at[0] { return table[0][h] }
    for i in 1..5 {
        if midi <= at[i] {
            let part = (midi - at[i - 1]).to_f64() / (at[i] - at[i - 1]).to_f64()
            return table[i - 1][h] * (1.0 - part) + table[i][h] * part
        }
    }
    table[4][h]
}
`)
