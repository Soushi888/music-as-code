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
  ["r:q", "n:e", "n:e", "n:q.", "n:e"],
  ["n:e", "n:q", "n:e", "r:q", "n:q"],
  ["n:h.", "n:e", "n:e"],
  ["r:e", "n:q", "n:e", "n:e", "n:q."],
  ["n:e", "n:e", "r:e", "n:e", "n:e", "n:e", "n:q"],
  ["n:q", "r:e", "n:e", "n:q.", "r:e"],
  ["n:e", "n:e", "n:e", "n:q.", "r:q"],
  ["r:q", "n:q.", "n:e", "n:q"],
]
// Ways home: the last word of the dominant bar, a step or two from the tonic.
const APPROACHES = [["2,"], ["#7,"], ["3,", "2,"], ["2,", "#7,"], ["4,", "2,"]]
// The last bar: the tonic on the downbeat, then very different ways to call the next phrase.
const HOMES = [
  ["1,:h", "r:q", "3,:e", "4,:e"],
  ["1,:q.", "r:e", "r:q", "r:e", "4,:e"],
  ["1,:h.", "r:e", "b5,:e"],
  ["1,:q", "r:q", "3,:e", "4,:e", "b5,:q"],
  ["1,:h", "r:h"],
  ["1,:e", "3,:e", "5,:q", "r:q", "7,:e", "b5,:e"],
  ["1,:h", "r:e", "7,:e", "b5,:e", "4,:e"],
  ["1,:w"],
]
// i iv V i, and three other ways around it: one bass root a bar.
const PROGRESSIONS = [["F2", "Bb2", "C2", "F2"], ["F2", "Db2", "C2", "F2"], ["Bb2", "F2", "C2", "F2"], ["Db2", "Eb2", "C2", "F2"]]
const WALKS = [
  (root) => [`${root}:q.`, `${root}:q.`, `${root}:q`],
  (root) => [`${root}:q`, `${root}:q`, `${root}:q`, `${root}:q`],
  (root) => [`${root}:h`, `${root}:q.`, `${root}:e`],
]

// Replaces the pitches of the last sounding notes of a bar, keeping their lengths.
const leadInto = (notes, degrees) => {
  const sounding = notes.map((note, i) => (note.startsWith("r") ? -1 : i)).filter((i) => i >= 0).slice(-degrees.length)
  const wanted = degrees.slice(-sounding.length)
  return notes.map((note, i) => (sounding.includes(i) ? `${wanted[sounding.indexOf(i)]}:${note.split(":")[1]}` : note))
}

/**
 * A question, an answer of one of several kinds, a turn over the dominant that heads home,
 * then the tonic on the downbeat and a call to the next phrase.
 */
function jazz(next, pick) {
  const bar = (from) => {
    let at = from
    const notes = pick(BARS).map((cell) => {
      if (cell.startsWith("r")) return cell
      at = Math.max(0, Math.min(SCALE.length - 1, at + pick([-3, -2, -1, -1, 1, 1, 2, 3])))
      return cell.replace("n", SCALE[at])
    })
    return [notes, at]
  }
  const bpm = pick([84, 92, 96, 104, 112])
  const [question, after] = bar(pick([2, 3, 4, 5, 6]))
  const [turn] = bar(after)
  const answer = pick([
    () => ({ notes: question, before: "transpose_diatonic(-1) { ", after: " }" }),
    () => ({ notes: question, before: "transpose_diatonic(1) { ", after: " }" }),
    () => ({ notes: bar(after)[0] }),
    () => ({ notes: bar(pick([5, 6, 7]))[0] }),
  ])()
  const walk = pick(WALKS)
  return {
    bpm,
    bars: 4,
    mark: "Swing",
    voices: [
      { voice: "bass", lines: pick(PROGRESSIONS).map((root) => ({ notes: walk(root) })) },
      { voice: "lead", lines: [{ notes: question }, answer, { notes: leadInto(turn, pick(APPROACHES)) }, { notes: pick(HOMES) }] },
    ],
  }
}
if (typeof module !== "undefined") module.exports = { jazz }
