// Swinging blues phrases over i, iv, bVI, V. Theory in README.md.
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
// i, iv, V, i: the phrase comes home.
const ROOTS = ["F2", "Bb2", "C2", "F2"]

// Replaces the pitch of the last sounding note of a bar.
const leadInto = (notes, degree) => {
  const last = notes.findLastIndex((note) => !note.startsWith("r"))
  return notes.map((note, i) => (i === last ? `${degree}:${note.split(":")[1]}` : note))
}

/**
 * Question, the same a step lower, a new idea over the dominant that leans on the second
 * degree, then home on the downbeat and a pickup into the next phrase.
 */
function jazz(next, pick) {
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
  // Every phrase starts around the fifth, where the pickup before it was heading.
  const [question, after] = bar(4)
  const [turn] = bar(after)
  return {
    bpm,
    bars: 4,
    mark: "Swing",
    voices: [
      { voice: "bass", lines: ROOTS.map((root) => ({ notes: [`${root}:q.`, `${root}:q.`, `${root}:q`] })) },
      {
        voice: "lead",
        lines: [
          { notes: question },
          { notes: question, before: "transpose_diatonic(-1) { ", after: " }" },
          { notes: leadInto(turn, "2,") },
          { notes: ["1,:h", "r:q", "3,:e", "4,:e"] },
        ],
      },
    ],
  }
}
if (typeof module !== "undefined") module.exports = { jazz }
