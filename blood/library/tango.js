// Original nuevo tango phrases, after the manner of Piazzolla and never quoting him.
// Theory in README.md.

// A chord: its tones as scale degrees (a sharp is the raised one), the bass root and
// fifth, and the bandoneón's three notes.
// Three bandoneón notes, most with a half step rubbing inside, and one for the violin.
const chord = (tones, root, fifth, high, top) => ({ tones: tones.split(" "), root, fifth, high: high.split(" "), top })

// Down the circle of fifths: every bar the harmony climbs a fourth.
const CIRCLE = [
  chord("1 3 5", "F2", "C2", "G3 Ab3 C4", "C5"),
  chord("4 6 1", "Bb1", "F2", "C4 Db4 F4", "Bb4"),
  chord("7 2 4", "Eb2", "Bb1", "G3 Db4 E4", "Bb4"),
  chord("3 5 7", "Ab1", "Eb2", "G3 Ab3 C4", "G4"),
  chord("6 1 3", "Db2", "Ab1", "C4 Db4 F4", "F4"),
  chord("2 4 6", "G1", "Db2", "F3 Bb3 Db4", "F4"),
  chord("5 #7 2", "C2", "G1", "E3 Bb3 Db4", "E4"),
  chord("1 3 5", "F2", "C2", "G3 Ab3 C4", "F4"),
]
// The lament: the bass walks down by half steps while the violin climbs against it.
const LAMENT = [
  chord("1 3 5", "F2", "C2", "G3 Ab3 C4", "C5"),
  chord("5 #7 2", "E2", "C2", "G3 C4 E4", "C5"),
  chord("3 5 1", "Eb2", "C2", "Ab3 C4 Eb4", "C5"),
  chord("4 #6 1", "D2", "Bb1", "F3 Bb3 D4", "D5"),
  chord("6 1 3", "Db2", "Ab1", "F3 Ab3 C4", "F5"),
  chord("1 3 5", "C2", "F2", "F3 Ab3 C4", "F5"),
  chord("5 #7 2", "C2", "G1", "E3 Bb3 Db4", "E5"),
  chord("1 3 5", "F2", "C2", "G3 Ab3 C4", "F5"),
]

// Heights count scale steps from the low tonic: 0 is "1," and 11 is "5".
const TOP = 11
const degreeAt = (height) => String((height % 7) + 1)
const named = (height, chordNow) => {
  const degree = degreeAt(height)
  const raised = chordNow.tones.includes(`#${degree}`) ? "#" : ""
  return `${raised}${degree}${height < 7 ? "," : ""}`
}
const inChord = (height, chordNow) => chordNow.tones.some((tone) => tone.replace("#", "") === degreeAt(height))
const nearest = (height, chordNow) =>
  [0, 1, -1, 2, -2, 3, -3].map((step) => height + step).find((h) => h >= 0 && h <= TOP && inChord(h, chordNow))
const clamp = (height) => Math.max(0, Math.min(TOP, height))

// Marked cells: accents fall on 1, on the "and" of 2, and on 4 (3 + 3 + 2).
const RITMICO = [
  ["n:e", "n:e", "n:e", "n:e", "n:e", "n:e", "n:q"],
  ["n:q.", "n:q.", "n:q"],
  ["r:e", "n:q", "n:e", "n:q", "n:q"],
  ["n:e", "n:q", "n:e", "n:h"],
  ["n:q.", "n:e", "n:e", "n:e", "n:q"],
  ["r:e", "n:e", "n:e", "n:q.", "n:q"],
  ["n:e", "n:e", "r:e", "n:e", "r:e", "n:e", "n:q"],
  ["n:h", "r:e", "n:e", "n:e", "n:e"],
  ["r:q", "n:e", "n:q", "n:e", "n:q"],
  ["n:q", "n:e", "n:e", "n:e", "n:e", "n:q"],
]
const CANTABILE = [
  ["n:h.", "n:q"], ["n:q", "n:h."], ["n:h", "n:q.", "n:e"], ["n:q.", "n:e", "n:h"], ["r:e", "n:e", "n:q", "n:h"],
  ["n:h", "r:e", "n:e", "n:e", "n:e"], ["n:q.", "n:q.", "n:q"], ["r:q", "n:q", "n:h"], ["n:w"],
]
// What the last bar does after landing, each a different call to the next phrase.
const PICKUPS = [["5,:e", "#7,:e"], ["r:e", "5,:e"], ["#7,:q"], ["r:q"], ["3:e", "2:e"], ["4:e", "#7,:e"], ["5:e", "3:e"]]

function melody(cells, chords, pick) {
  // Every phrase starts on the tonic: the pickup before it leads there.
  let height = 7
  return cells.map((cell, bar) => {
    const now = chords[bar]
    let at = 0
    return cell.cells.map((written, i) => {
      const length = { e: 1, q: 2, "q.": 3, h: 4, "h.": 6, w: 8 }[written.split(":")[1]]
      const strong = at === 0 || at === 3 || at === 6
      at += length
      if (written.startsWith("r")) return written
      const wanted = clamp(height + cell.contour[i % cell.contour.length])
      // A long note that opens a bar leans first on the step above, then resolves.
      let landed = strong || length >= 2 ? nearest(wanted, now) : wanted
      // A marked line does not stutter: move on when the snap came back to the same note.
      if (landed === height && i) landed = nearest(clamp(height + (cell.contour[i % cell.contour.length] < 0 ? -2 : 2)), now)
      height = landed
      return written.replace("n", named(height, now))
    })
  })
}

// The sung line is planned before it is written: an arch over the eight bars, one chord
// tone a bar, never the same twice running.
const ARCHES = [
  [7, 8, 9, 10, 11, 9, 8, 7], [7, 8, 7, 9, 10, 11, 9, 7], [7, 5, 7, 9, 11, 10, 8, 7],
  [9, 7, 5, 4, 6, 8, 9, 7], [4, 5, 7, 9, 11, 9, 8, 7], [11, 10, 9, 8, 6, 5, 8, 7],
]

function singing(cells, chords, pick) {
  const arch = pick(ARCHES)
  let previous = -1
  const targets = chords.map((now, bar) => {
    let target = nearest(arch[bar], now)
    if (target === previous) target = nearest(clamp(target + (arch[bar] >= arch[bar - 1] ? 2 : -2)), now)
    return (previous = target)
  })
  return cells.map((cell, bar) => {
    const lengths = cell.cells.map((written) => ({ e: 1, q: 2, "q.": 3, h: 4, "h.": 6, w: 8 })[written.split(":")[1]])
    const longest = lengths.indexOf(Math.max(...lengths))
    const towards = Math.sign((targets[bar + 1] ?? targets[bar]) - targets[bar]) || -1
    return cell.cells.map((written, i) => {
      // Before the long note: lean from the step above, then resolve onto it. After it:
      // walk towards the next bar.
      const height = i === longest ? targets[bar] : i < longest ? targets[bar] + 1 : targets[bar] + towards * (i - longest)
      return written.replace("n", named(clamp(height), chords[bar]))
    })
  })
}

// The cadence: the dominant bar ends a step from the tonic, the last bar lands on the
// downbeat, and something different each time calls the next phrase.
function cadence(sung, sharp, pick) {
  const last = sung[6].findLastIndex((note) => !note.startsWith("r"))
  sung[6][last] = `${pick(["2", "2", "#7,"])}:${sung[6][last].split(":")[1]}`
  const call = pick(PICKUPS)
  const taken = call.reduce((sum, note) => sum + (note.endsWith(":q") ? 2 : 1), 0)
  // Land on 1 (marked phrases strike it twice), then breathe until the pickup.
  if (sharp) sung[7] = ["2:q", "1:q", ...(taken === 2 ? ["r:q"] : ["r:q", "r:e"]), ...call]
  else sung[7] = [taken === 2 ? "1:h." : "1:q.", ...(taken === 2 ? [] : ["r:q", "r:e"]), ...call]
  return sung
}

// Accompaniments, a bar each (library/piazzolla.md, sections 1 and 5). Chosen per phrase.
const REST = ["r:w"]
const GOLPE = "C2"
const CHICHARRA = "C5"
const BASS = {
  // Four even quarters under the 3 + 3 + 2 above: the friction of the two metres.
  marcato: (c) => [`${c.root}:q`, `${c.fifth}:q`, `${c.root}:q`, `${c.fifth}:q`],
  sincopa: (c) => [`${c.root}:e`, `${c.root}:e`, "r:e", `${c.root}:e`, `${c.fifth}:q`, "r:e", `${c.root}:e`],
  milonga: (c) => [`${c.root}:q.`, `${c.root}:e`, `${c.fifth}:q`, `${c.fifth}:q`],
}
const stab = (note) => [`${note}:e`, "r:q", `${note}:e`, "r:q", `${note}:e`, "r:e"]
const BANDONEON = {
  marcato: stab,
  sincopa: (note) => [`${note}:e`, `${note}:e`, "r:q", `${note}:e`, `${note}:q`, "r:e"],
  milonga: (note) => [`${note}:w`],
}
const PIANO = {
  marcato: (note) => [`${note}:e`, "r:e", `${note}:e`, "r:e", `${note}:e`, "r:e", `${note}:e`, "r:e"],
  sincopa: (note) => [`${note}:e`, "r:e", "r:e", `${note}:e`, "r:q", "r:e", `${note}:e`],
  milonga: (note) => ["r:q", `${note}:q`, "r:q", `${note}:q`],
}
// The right hand an octave above the bandoneón.
const higher = (note) => note.replace(/\d/, (octave) => Number(octave) + 1)
const arpeggio = ([a, b, c]) => ["r:e", ...[a, b, c, b, a, b, c].map((n) => `${higher(n)}:e`)]

/** A voice over eight bars; `bar` answers for each of the first seven, `end` for the last. */
const eight = (chords, bar, end) => chords.map((c, i) => (i === 7 ? end(c) : bar(c, i)))
const inFours = (bars) => [bars.slice(0, 4), bars.slice(4)].map((half) => ({ notes: half.flat() }))

function orchestra(chords, sung, sharp, pick) {
  const before = chords[6]
  const pattern = sharp ? [pick(["marcato", "sincopa"]), pick(["marcato", "sincopa"])] : ["milonga", "milonga"]
  const half = (i) => pattern[i < 4 ? 0 : 1]
  // The close: the dominant and the tonic struck twice (chan-chan), or one long chord.
  const close = (from, to) => (sharp ? [`${from}:q`, `${to}:q`, "r:h"] : [`${to}:w`])

  const bass = eight(chords, (c, i) => BASS[half(i)](c), (c) => [`${before.root}:q`, `${c.root}:q`, "r:h"])
  // The violin waits, then sings a long line against the saxophone.
  const violin = eight(
    chords,
    (c, i) => (sharp && i < 4 ? REST : !sharp && i < 2 ? REST : [`${c.top}:h.`, `${chords[i + 1].top}:q`]),
    (c) => close(before.top, c.top),
  )
  const piano = eight(
    chords,
    (c, i) => (!sharp && i < 4 ? REST : PIANO[half(i)](higher(c.high[0]))),
    (c) => close(higher(before.high[0]), higher(c.high[0])),
  )
  // Arpeggios under the song; in the marked tango, only a run at the end of each half.
  const guitar = eight(
    chords,
    (c, i) => (!sharp ? arpeggio(c.high) : i === 3 ? arpeggio(c.high) : REST),
    (c) => close(before.high[2], c.high[2]),
  )
  const bandoneon = [0, 1, 2].map((voice) =>
    eight(
      chords,
      // In the song the bellows stay shut until the second half.
      (c, i) => (!sharp && i < 4 ? REST : BANDONEON[half(i)](c.high[voice])),
      (c) => close(before.high[voice], c.high[voice]),
    ),
  )
  const percussion = eight(
    chords,
    (c, i) => {
      if (!sharp) return REST
      if (i < 2) return ["r:q", `${CHICHARRA}:e`, `${CHICHARRA}:e`, "r:q", `${CHICHARRA}:e`, `${CHICHARRA}:e`]
      return i % 2 ? ["r:q", `${GOLPE}:e`, "r:e", "r:q", `${GOLPE}:e`, `${GOLPE}:e`] : REST
    },
    () => [`${GOLPE}:q`, `${GOLPE}:q`, "r:h"],
  )
  return [
    { voice: "bass", label: "contrebasse", lines: bass.map((notes) => ({ notes })) },
    { voice: "lead", label: "saxophone alto", lines: sung.map((notes) => ({ notes })) },
    { voice: "violin", label: "violon", lines: inFours(violin) },
    { voice: "piano", label: "piano", lines: inFours(piano) },
    { voice: "guitar", label: "guitare électrique", lines: inFours(guitar) },
    ...bandoneon.map((bars, i) => ({ voice: `chord${i + 1}`, label: i ? undefined : "bandonéon", lines: inFours(bars) })),
    { voice: "percussion", label: "golpe et chicharra", lines: inFours(percussion) },
  ]
}

function tango(next, pick) {
  const sharp = next() < 0.55
  const chords = sharp ? CIRCLE : LAMENT
  // One rhythm and one shape, carried down the harmony: that is the sequence.
  const move = () => pick([-3, -2, -1, 1, 2, 3])
  const shape = () => ({ cells: pick(sharp ? RITMICO : CANTABILE), contour: [0, move(), move(), move(), move()] })
  const first = shape()
  const second = shape()
  const ending = { cells: sharp ? ["n:q", "n:q", "r:h"] : ["n:w"], contour: [0, -3] }
  const third = shape()
  // Three ways to build eight bars out of those ideas.
  const plan = [
    ...pick([
      [first, first, first, first, second, second, third],
      [first, second, first, second, third, third, first],
      [first, first, second, third, first, first, second],
    ]),
    ending,
  ]
  const sung = cadence(sharp ? melody(plan, chords, pick) : singing(plan, chords, pick), sharp, pick)
  return {
    bpm: sharp ? pick([120, 126, 132]) : pick([84, 92]),
    bars: 8,
    mark: sharp ? "Nuevo tango, marcato" : "Nuevo tango, cantabile",
    voices: orchestra(chords, sung, sharp, pick),
  }
}
if (typeof module !== "undefined") module.exports = { tango }
