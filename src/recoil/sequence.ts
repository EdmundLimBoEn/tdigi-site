import type { Stage } from './index'
import { program, full, texture } from './gl'
import { upload } from './upload'
import { catchment, choreography } from './transfer'
import type { paths } from './paths'
import common from './common.glsl?raw'
import fluid from './fluid.glsl?raw'
import chrome from './chrome.glsl?raw'
import printer from './printer.glsl?raw'
import sequence from './sequence.glsl?raw'
import koedl from '../plates/k0edl-a.webp'
import link from '../plates/by-p2.webp'
import portrait from '../plates/beat4.webp'
import phone from '../plates/phone.webp'
import landscape from '../plates/desktop.webp'

export async function createSequence(
  gl: WebGL2RenderingContext,
  sim: ReturnType<typeof paths>,
  stage: Stage,
) {
  const { assets } = stage
  const by = stage.view.chromeBy
  const { filled, waves } = catchment(sim)
  const lastDrop = filled.indexOf(1)
  // A restored scroll can begin here before Draw has bound its particle attributes.
  const screen = gl.createVertexArray()
  const { p, u } = program(
    gl,
    full,
    '#define MODE 1\n#define ROUTE 1\n' +
      (by ? '#define CHROME_BY\n' : '') +
      common +
      chrome +
      printer +
      'const vec2 extent=vec2(1440.,2400.);\n' +
      fluid.replace('.025*pixel', '.025*pixel.x') +
      sequence,
  )
  const units = [
    'field',
    'tdigi',
    'film',
    'master',
    'shape',
    'die',
    'letter',
    'stamp',
    'impacts',
    'vertical',
    'horizontal',
    'narrow',
  ]
  units.forEach((s, i) => gl.uniform1i(u[s], i))
  texture(gl, 8)
  const waveMap = Uint8Array.from(waves, (x) => Math.max(0, Math.min(255, 128 + x * 13)))
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 128, sim.frames, 0, gl.RED, gl.UNSIGNED_BYTE, waveMap)
  const [cast] = await Promise.all([
    fetch(assets + 'cast.json').then((res) => res.json() as Promise<number[]>),
    upload(gl, 3, koedl),
    upload(gl, 4, assets + 'k0edl-a-shape.png'),
    by && upload(gl, 6, link, true),
    upload(gl, 9, portrait),
    upload(gl, 10, landscape),
    upload(gl, 11, phone),
  ])
  function draw(t: number, f: number, w: number, h: number, scale: number, last: number) {
    // On tall screens the last drop reaches the bath well before it would
    // leave the viewport. Start heating the die just ahead of that impact.
    const start = by ? 6 : 410 * (lastDrop / last - 1) - 14
    const { rise, closing, arrange, recast } = choreography(1, t, start)
    const i = Math.floor(f),
      j = Math.floor(rise * 1188)
    const collected = t >= 0 ? 1 : filled[i] + (filled[i + 1] - filled[i]) * (f - i)
    const used = (cast[j] + (cast[Math.min(j + 1, 1188)] - cast[j]) * (rise * 1188 - j)) / cast[1188]
    const width = w / scale,
      height = h / scale
    const wide = w / h > 1.23,
      slim = w / h < 0.54
    const baseW = wide ? 2457.6 : 1024,
      baseH = wide || !slim ? 1536 : (844 * 1024) / 390
    const fit = Math.min(width / baseW, height / baseH)
    const size = (wide ? 0.95 : slim ? 0.627 : 1536 / 2700) * fit
    gl.bindVertexArray(screen)
    gl.useProgram(p)
    gl.viewport(0, 0, w, h)
    gl.uniform2f(u.frame, width, height)
    gl.uniform2f(u.pixel, 1 / scale, 1 / scale)
    if (by) gl.uniform1i(u.showBy, 1)
    gl.uniform1f(u.time, t)
    gl.uniform1f(u.rise, rise)
    gl.uniform1f(u.fill, collected * (1 - used))
    gl.uniform1f(u.row, (f + 0.5) / sim.frames)
    gl.uniform1f(u.closing, closing)
    gl.uniform1f(u.arrange, arrange)
    gl.uniform1f(u.recast, recast)
    gl.uniform3f(u.layoutInfo, baseW * fit, baseH * fit, size)
    gl.uniform1i(u.formatID, wide ? 1 : slim ? 2 : 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
    gl.blendFunc(gl.ONE, gl.ONE)
  }
  return { draw, reverse: (t: number) => 1 - choreography(1, t).recast }
}
