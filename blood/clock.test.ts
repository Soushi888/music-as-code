import { expect, test } from "bun:test"
import { heard, stepAt } from "./clock.js"

test("the heard time follows the output device, between two of its stamps too", () => {
  const headset = { currentTime: 10, getOutputTimestamp: () => ({ contextTime: 9.7, performanceTime: 5000 }) }
  expect(heard(headset, 5016)).toBeCloseTo(9.716)
})

test("without a stamp, the reported latency is taken off the context time", () => {
  expect(heard({ currentTime: 10, outputLatency: 0.25, getOutputTimestamp: () => ({ contextTime: 0, performanceTime: 0 }) }, 1)).toBeCloseTo(9.75)
})

test("a swung off-beat lights when it sounds, not on the grid", () => {
  expect(stepAt(0.26, 120)).toBe(1)
  expect(stepAt(0.26, 120, 0.04)).toBe(0)
  expect(stepAt(0.3, 120, 0.04)).toBe(1)
  expect(stepAt(0.51, 120, 0.04)).toBe(2)
})
