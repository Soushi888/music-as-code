// The grid is data; this is the only translation from it to MuseCode notation.
const STEPS = 16
const ROWS = [
  { degree: "1", label: "1 aigu" }, { degree: "7,", label: "7" }, { degree: "5,", label: "5" },
  { degree: "b5,", label: "b5 (bleue)" }, { degree: "4,", label: "4" }, { degree: "3,", label: "3" },
  { degree: "2,", label: "2" }, { degree: "1,", label: "1" },
]
const bar = (notes) => notes.map((n) => (n === null ? "r:e" : `${ROWS[n].degree}:e`)).join(" ")
const bass = ["F2", "C2"].map((p) => `${p}:q. ${p}:q. ${p}:q`).join(" ")
const silence = "r:w r:w"

/** `echo` adds two bars where the bass plays alone: your turn on your own saxophone. */
function score(grid, bpm, echo) {
  const lead = `${bar(grid.slice(0, 8))} ${bar(grid.slice(8, STEPS))}`
  const call = `{ ${bass} | ${lead} }`
  const body = echo ? `${call} { ${bass} | ${silence} }` : call
  return `tempo(${bpm}) { time(4/4) { key(F minor) { ${body} } } }`
}
if (typeof module !== "undefined") module.exports = { score, ROWS, STEPS }
