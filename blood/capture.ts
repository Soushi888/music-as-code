/**
 * Capture an instrument: play single notes of a General MIDI soundfont, measure the level of
 * each harmonic once the note has settled, and write them as a Blood table.
 */
const soundfont = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
// General MIDI programs, counted from 0.
const INSTRUMENTS = { alto: 65, bandoneon: 23 }
const RATE = 48000
const HARMONICS = 20
const NOTES = [53, 60, 65]

/** A one-note standard MIDI file, 96 ticks to the quarter at 60 bpm. */
function midi(program: number, note: number): Uint8Array {
  const track = [0, 0xff, 0x51, 3, 0x0f, 0x42, 0x40, 0, 0xc0, program, 0, 0x90, note, 100, 0x81, 0x40, 0x80, note, 0, 0, 0xff, 0x2f, 0]
  return Uint8Array.from([..."MThd"].map((c) => c.charCodeAt(0)).concat([0, 0, 0, 6, 0, 0, 0, 1, 0, 96],
    [..."MTrk"].map((c) => c.charCodeAt(0)), [0, 0, 0, track.length], track))
}

async function harmonics(program: number, note: number): Promise<number[]> {
  const folder = (await Bun.$`mktemp -d`.text()).trim()
  await Bun.write(`${folder}/note.mid`, midi(program, note))
  await Bun.$`fluidsynth -ni -R 0 -C 0 -r ${RATE} -g 0.6 -F ${folder}/note.wav ${soundfont} ${folder}/note.mid`.quiet()
  const pcm = new Int16Array(await Bun.$`ffmpeg -v error -i ${folder}/note.wav -ac 1 -f s16le -`.arrayBuffer())
  await Bun.$`rm -rf ${folder}`
  const window = pcm.slice(RATE * 0.5, RATE * 1.3)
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
  const near = (hz: number) => Math.max(...Array.from({ length: 41 }, (_, i) => amplitude(hz * (1 + (i - 20) * 0.0007))))
  const base = 440 * 2 ** ((note - 69) / 12)
  const levels = Array.from({ length: HARMONICS }, (_, h) => (base * (h + 1) < RATE / 2 ? near(base * (h + 1)) : 0))
  const top = Math.max(...levels)
  return levels.map((v) => v / top)
}

const captured = await Promise.all(
  Object.entries(INSTRUMENTS).map(async ([name, program]) => ({ name, tables: await Promise.all(NOTES.map((note) => harmonics(program, note))) })),
)
const functions = captured
  .map(({ name, tables }) => {
    const rows = tables.map((t) => `        [${t.map((v) => v.toFixed(3)).join(", ")}]`).join("\n")
    return `pub fn captured_${name}() -> [[f64; ${HARMONICS}]; ${NOTES.length}] {
    [
${rows}
    ]
}
`
  })
  .join("\n")
await Bun.write(`${import.meta.dir}/app/captured.blood`, `/// Written by \`capture.ts\` from FluidR3 GM: do not edit by hand.
/// The level of 20 harmonics at F3, C4 and F4.
namespace muse

${functions}
/// The harmonic's level at a pitch, between the two captured notes around it.
fn captured_level(table: [[f64; ${HARMONICS}]; ${NOTES.length}], midi: i32, h: u64) -> f64 {
    let at: [i32; ${NOTES.length}] = [${NOTES.join(", ")}]
    if midi <= at[0] { return table[0][h] }
    for i in 1..${NOTES.length} {
        if midi <= at[i] {
            let part = (midi - at[i - 1]).to_f64() / (at[i] - at[i - 1]).to_f64()
            return table[i - 1][h] * (1.0 - part) + table[i][h] * part
        }
    }
    table[${NOTES.length - 1}][h]
}
`)
for (const { name, tables } of captured) console.log(name, tables[1].slice(0, 8).map((v) => v.toFixed(2)).join(" "))
