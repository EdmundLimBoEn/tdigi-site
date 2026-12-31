import { program, texture, full } from './gl'
import master from '../plates/tdigi-p2.webp'
import { createSequence } from './sequence'
import { paths, outflow } from './paths'
import surface from './silver'
import blur from './smooth.glsl?raw'

export interface View {
  width: number
  height: number
  ratio: number
  progress: number
  chromeBy: boolean
}
export interface Stage {
  canvas: HTMLCanvasElement | OffscreenCanvas
  assets: string
  view: View
}

export async function createRecoil(stage: Stage) {
  const canvas = stage.canvas
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    depth: false,
    antialias: false,
  }) as WebGL2RenderingContext
  if (!gl) throw Error('WebGL2 unavailable')
  const resolution: [number, number] = [576, 960]
  const mass = program(
    gl,
    `
    layout(location=0) in vec2 current;
    layout(location=1) in vec2 nextPos;
    layout(location=2) in float start;
    uniform float frame, warmup;
    out float solid;
    void main(){
      vec2 xy=mix(current,nextPos,fract(frame))/8.;
      gl_Position=vec4((xy+vec2(208.,0.))/vec2(720.,1200.)-1.,0.,1.);
      gl_PointSize=11.;
      solid=1.-smoothstep(start,start+warmup*.84,frame*3.);
    }`,
    `
    in float solid;
    out vec4 frag;
    void main(){
      vec2 delta=(gl_PointCoord-.5)*27.5;
      float m=.126*exp(-dot(delta,delta)/27.38);
      frag=vec4(m,m,m,m*solid);
    }`,
  )
  const smooth = program(gl, full, blur)
  const draw = program(gl, full, surface)
  gl.uniform1i(draw.u.poster, 1)
  gl.uniform1i(draw.u.paper, 2)
  gl.uniform2f(draw.u.finish, 0, 0.62)

  function target(hdr = false) {
    const tex = texture(gl, 0)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      hdr ? gl.RGBA16F : gl.RGBA8,
      ...resolution,
      0,
      gl.RGBA,
      hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
      null,
    )
    const fb = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    return { fb, tex }
  }
  const hdr = !!gl.getExtension('EXT_color_buffer_float')
  const a = target(),
    b = target(hdr),
    c = hdr ? target(true) : a
  async function bitmap(url: string, unit: number) {
    const img = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none' })
    texture(gl, unit)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    img.close()
  }
  async function simulation() {
    const response = await fetch(stage.assets + 'draw.bin')
    const raw = response.body!.pipeThrough(new DecompressionStream('gzip'))
    return paths(await new Response(raw).arrayBuffer())
  }
  const [sim] = await Promise.all([simulation(), bitmap(master, 1), bitmap(stage.assets + 'film.webp', 2)])
  const sequence = await createSequence(gl, sim, stage)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, sim.release, gl.STATIC_DRAW)
  gl.vertexAttribPointer(2, 1, gl.UNSIGNED_SHORT, false, 0, 0)
  gl.enableVertexAttribArray(2)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, sim.xy, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.enableVertexAttribArray(1)
  gl.blendFunc(gl.ONE, gl.ONE)

  let flux: ReturnType<typeof outflow> | undefined
  return function render() {
    const { width, height, ratio: density, progress: scroll } = stage.view
    if (!width || !height) return
    const ratio = Math.min(density, 2, Math.sqrt(1800000 / (width * height)))
    const w = Math.round(width * ratio),
      h = Math.round(height * ratio)
    const scale = Math.min(w / 1024, h / 1536)
    if (!flux || canvas.width !== w || canvas.height !== h) {
      flux = outflow(sim, 768 + h / (2 * scale))
      canvas.width = w
      canvas.height = h
    }
    // Draw spans the first 410 of Recoil's 920 scroll units.
    const y = scroll * 920
    const t = y - 410
    const progress = t > 0 ? sequence.reverse(t) : y / 410
    if ('dataset' in canvas) canvas.dataset.progress = scroll.toFixed(6)
    if (t >= 0 && progress === 1) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      sequence.draw(t, flux.last, w, h, scale, flux.last)
      return
    }
    const frame = Math.min(sim.frames - 1.0001, progress * flux.last)
    const offset = Math.floor(frame) * sim.count * 4
    gl.viewport(0, 0, resolution[0], resolution[1])
    gl.bindFramebuffer(gl.FRAMEBUFFER, a.fb)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(mass.p)
    gl.vertexAttribPointer(0, 2, gl.SHORT, false, 0, offset)
    gl.vertexAttribPointer(1, 2, gl.SHORT, false, 0, offset + sim.count * 4)
    gl.uniform1f(mass.u.frame, frame)
    gl.uniform1f(mass.u.warmup, sim.warmup)
    gl.enable(gl.BLEND)
    gl.drawArrays(gl.POINTS, 0, sim.count)
    gl.disable(gl.BLEND)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(0, 0, resolution[0], Math.ceil((822 + h / (2 * scale)) / 2.5))
    gl.useProgram(smooth.p)
    for (const axis of [0, 1]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, axis ? c.fb : b.fb)
      gl.bindTexture(gl.TEXTURE_2D, axis ? b.tex : a.tex)
      gl.uniform1i(smooth.u.vertical, axis)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.disable(gl.SCISSOR_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    gl.bindTexture(gl.TEXTURE_2D, c.tex)
    if (t >= 0) {
      sequence.draw(t, frame, w, h, scale, flux.last)
      return
    }
    gl.useProgram(draw.p)
    gl.uniform2f(draw.u.frame, w / scale, h / scale)
    gl.uniform1f(draw.u.pixel, 1 / scale)
    gl.uniform1f(draw.u.progress, progress)
    const i = Math.floor(frame)
    const amount = flux.escaped[i] + (flux.escaped[i + 1] - flux.escaped[i]) * (frame - i)
    gl.uniform1f(draw.u.escaped, amount)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    if (progress > 0) sequence.draw(t, frame, w, h, scale, flux.last)
  }
}
