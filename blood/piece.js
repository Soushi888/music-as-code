// A radio phrase, fully decided by its seed and style: the server engraves and the page
// plays the same text, and no free text ever reaches LilyPond.
const { jazz } = require("./library/jazz.js")
const { tango } = require("./library/tango.js")

const STYLES = { jazz, tango }
// A length in eighths, from the duration as written after the colon.
const EIGHTHS = { e: 1, q: 2, "q.": 3, h: 4, "h.": 6, w: 8 }

function random(seed) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * The text comes as parts: a note or rest also says which voice sounds it, from which
 * eighth and for how long, so a page can follow the music through the code.
 */
function writer() {
  const parts = [], clock = {}
  const code = (text) => parts.push({ text })
  const line = (indent, voice, notes, before = "", after = "") => {
    code(`${" ".repeat(indent)}${before}`)
    notes.forEach((text, i) => {
      if (i) code(" ")
      const length = EIGHTHS[text.split("!")[0].split(":")[1]]
      const at = clock[voice] ?? 0
      parts.push({ text, voice, at, length })
      clock[voice] = at + length
    })
    code(`${after}\n`)
  }
  return { parts, code, line }
}

/** Voices in order: bass, saxophone, then as many bandoneón lines as the style wants. */
function piece(seed, style = "jazz", { chapter = 1, song = seed } = {}) {
  const next = random(seed)
  const out = writer()
  const { bpm, bars, mark, name, voices } = STYLES[style](next, (from) => from[Math.floor(next() * from.length)], {
    chapter,
    theme: random(song),
  })
  out.code(`tempo(${bpm}) {\n  time(4/4) {\n    key(F minor) {\n      {\n`)
  voices.forEach(({ voice, label, lines }, i) => {
    if (i) out.code("      |\n")
    // A name for the reader: it shows on the page and is no part of the text played.
    if (label) out.parts.push({ text: "", label })
    for (const { notes, before, after } of lines) out.line(8, voice, notes, before, after)
  })
  out.code("      }\n    }\n  }\n}")
  return { style, bpm, bars, mark, name, chapter, song, parts: out.parts, notation: out.parts.map((part) => part.text).join("") }
}
if (typeof module !== "undefined") module.exports = { piece, STYLES }
