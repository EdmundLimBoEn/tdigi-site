// Signed 16-bit second differences, interleaved XY in eighths of a poster pixel.
export function paths(buffer: ArrayBuffer) {
  const [count, frames, warmup, pitch] = new Uint16Array(buffer, 0, 4)
  const release = new Uint16Array(buffer, 8, count)
  const xy = new Int16Array(buffer, 8 + 2 * count)
  const stride = 2 * count
  if (xy.length !== frames * stride || frames < 2 || !pitch) throw Error('Invalid particle cache')
  for (let i = stride; i < xy.length; i++) xy[i] += xy[i - stride]
  for (let i = stride; i < xy.length; i++) xy[i] += xy[i - stride]
  return { count, frames, warmup, pitch, release, xy }
}

// The same drop clears the bottom earlier on a wide screen. Stop scrubbing
// once the final kernel is clear, including its antialias margin.
export function outflow(sim: ReturnType<typeof paths>, bottom: number) {
  const { frames, count, xy } = sim
  const escaped = new Float32Array(frames)
  const limit = 8 * Math.min(2390, bottom + 14)
  let last = frames - 1
  for (let t = 0; t < frames; t++) {
    const offset = t * count * 2
    let gone = 0
    for (let i = 0; i < count; i++) {
      if (xy[offset + i * 2 + 1] >= limit) gone++
    }
    escaped[t] = gone / count
    if (gone === count) {
      last = t
      break
    }
  }
  return { escaped, last }
}
