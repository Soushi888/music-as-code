// A radio phrase, fully decided by its seed: the server engraves and the page plays the
// same text, and no free text ever reaches LilyPond.
const SCALE = ["1,", "3,", "4,", "b5,", "5,", "7,", "1", "3"]
// One bar each, in eighths or longer (the score is written in eighths): n a note, r a rest.
const BARS = [
  ["n:e", "n:e", "n:e", "n:e", "n:q", "r:q"],
  ["n:q.", "n:q.", "n:q"],
  ["r:e", "n:e", "n:e", "n:e", "n:h"],
  ["n:q", "n:e", "n:e", "r:e", "n:e", "n:q"],
  ["n:h", "r:e", "n:e", "n:e", "n:e"],
  ["n:q.", "n:e", "n:e", "n:e", "n:q"],
]
const BASS = ["F2", "Bb2", "Db2", "C2"]

function random(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// A length in eighths, from the duration as written after the colon.
const EIGHTHS = { e: 1, q: 2, "q.": 3, h: 4 }

/**
 * Question, the same a step lower, a new idea, then home.
 * The text comes as parts: a note or rest also says which voice sounds it, from which
 * eighth and for how long, so a page can follow the music through the code.
 */
function piece(seed) {
  const next = random(seed)
  const pick = (from) => from[Math.floor(next() * from.length)]
  const bar = (from) => {
    let at = from
    const notes = pick(BARS).map((cell) => {
      if (cell.startsWith("r")) return cell
      at = Math.max(0, Math.min(SCALE.length - 1, at + pick([-2, -1, -1, 1, 1, 2])))
      return cell.replace("n", SCALE[at])
    })
    return [notes, at]
  }
  const bpm = pick([84, 92, 96, 104])
  const [question, after] = bar(pick([1, 4, 6]))
  const [turn] = bar(after)

  const parts = []
  const clock = { bass: 0, lead: 0 }
  const code = (text) => parts.push({ text })
  const notes = (voice, list) =>
    list.forEach((note, i) => {
      if (i) code(" ")
      const length = EIGHTHS[note.split(":")[1]]
      parts.push({ text: note, voice, at: clock[voice], length })
      clock[voice] += length
    })
  const line = (indent, voice, list, before = "", after = "") => {
    code(`${" ".repeat(indent)}${before}`)
    notes(voice, list)
    code(`${after}\n`)
  }
  code(`tempo(${bpm}) {\n  time(4/4) {\n    key(F minor) {\n      {\n`)
  for (const root of BASS) line(8, "bass", [`${root}:q.`, `${root}:q.`, `${root}:q`])
  code("      |\n")
  line(8, "lead", question)
  line(8, "lead", question, "transpose_diatonic(-1) { ", " }")
  line(8, "lead", turn)
  line(8, "lead", ["1,:h", "r:h"])
  code("      }\n    }\n  }\n}")
  return { bpm, parts, notation: parts.map((part) => part.text).join("") }
}
if (typeof module !== "undefined") module.exports = { piece }
