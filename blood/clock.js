// Where the music is, as the listener hears it. The picture takes its time from the audio
// output itself, so there is no delay to tune by hand and nothing to drift.

/** The audio-context time coming out of the speaker (or headset) at `now` (performance.now). */
export function heard(audio, now) {
  const stamp = audio.getOutputTimestamp?.()
  if (stamp?.performanceTime > 0) return stamp.contextTime + (now - stamp.performanceTime) / 1000
  return audio.currentTime - (audio.outputLatency || audio.baseLatency || 0)
}

/** The eighth being heard. With swing, an off-beat eighth starts `late` seconds after the grid. */
export function stepAt(seconds, bpm, late = 0) {
  const eighth = 30 / bpm
  const step = Math.floor(seconds / eighth)
  return step % 2 === 1 && seconds - step * eighth < late ? step - 1 : step
}
