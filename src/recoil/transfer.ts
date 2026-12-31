import type { paths } from './paths'
import { clamp, smooth } from './motion'

// Record each particle's first crossing of the lip, including its horizontal
// position. A table makes a backwards scrub identical to a forward one.
export function catchment(sim: ReturnType<typeof paths>) {
  const { count, frames, xy } = sim
  const filled = new Float32Array(frames)
  const waves = new Float32Array(128 * frames)
  const caught = new Uint8Array(count)
  // Coordinates are integer eighth-pixels. Cache each possible impact
  // offset instead of re-evaluating the ripple for every particle.
  const kernels = Array.from({ length: 18 }, (_, k) =>
    Float32Array.from({ length: 19 * 64 }, (_, dx) => {
      const r = (dx / 64 - k * 0.87) / 2.5
      return 0.022 * Math.exp(-r * r - k * 0.18) * Math.cos(r * 2.4)
    }),
  )
  let total = 0
  for (let f = 1; f < frames; f++) {
    for (let i = 0; i < count; i++) {
      const j = (f * count + i) * 2
      if (caught[i] || xy[j + 1] < 1288 * 8) continue
      caught[i] = 1
      total++
      const x = xy[j] / 64
      for (let k = 0; k < 18 && f + k < frames; k++) {
        const centre = Math.floor(x)
        for (let bin = Math.max(0, centre - 18); bin <= Math.min(127, centre + 18); bin++) {
          waves[(f + k) * 128 + bin] += kernels[k][Math.abs(64 * bin - xy[j])]
        }
      }
    }
    filled[f] = total / count
  }
  return { filled, waves }
}

// A short, constant-acceleration lead and brake with a linear middle.
export function travel(value: number, ramp = 0.16) {
  const x = clamp(value)
  const a = Math.min(x, 1 - x)
  const s = (a < ramp ? (a * a) / (2 * ramp) : a - ramp / 2) / (1 - ramp)
  return x < 0.5 ? s : 1 - s
}

export function choreography(seq: number, t: number, recoilStart = 6) {
  const start = [0, recoilStart, 0, 2][seq]
  const finish = [0, 281, 268, 275][seq]
  // Give the nearest scroll pixel the exact solo plate on every viewport.
  if (Math.abs(t - finish) < 0.16) t = finish
  const rise = travel((t - start) / (finish - start), 0.12)
  const closing = clamp((t - finish) / (510 - finish))
  const arrange = smooth(0, seq === 1 ? 0.69 : 0.76, closing)
  const recast = travel((closing - 0.31) / 0.69, 0.15)
  return { rise, closing, arrange, recast }
}
