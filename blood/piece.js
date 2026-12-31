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
const BASS = ["F2", "Bb2", "Db2", "C2"].map((p) => `${p}:q. ${p}:q. ${p}:q`).join(" ")

function random(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Question, the same a step lower, a new idea, then home. */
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
    return [notes.join(" "), at]
  }
  const bpm = pick([84, 92, 96, 104])
  const [question, after] = bar(pick([1, 4, 6]))
  const [turn] = bar(after)
  const lead = `${question} transpose_diatonic(-1) { ${question} } ${turn} 1,:h r:h`
  return { bpm, notation: `tempo(${bpm}) { time(4/4) { key(F minor) { { ${BASS} | ${lead} } } } }` }
}
if (typeof module !== "undefined") module.exports = { piece }
