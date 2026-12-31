export const clamp = (n: number) => Math.min(1, Math.max(0, n))
export function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
