import data from './decodes.json'

type Decode = [number, number, number, string]
const rows = data as Decode[]
const bins = 750,
  rate = 20,
  duration = 60,
  history = 30
const pad = (n: number) => String(n).padStart(2, '0')
const wrap = (n: number) => (n + duration) % duration

export async function setup(root: HTMLElement, motion: MediaQueryList) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!
  const play = find<HTMLButtonElement>('#play'),
    speed = find('#speed')
  const elapsed = find('#elapsed'),
    seek = find<HTMLInputElement>('#seek')
  const canvas = find<HTMLCanvasElement>('#water'),
    context = canvas.getContext('2d')!
  const log = find('#decodes'),
    box = find('.selection'),
    tip = find('.tooltip')
  const response = await fetch(import.meta.env.BASE_URL + 'spectrum.bin')
  const frames = new Uint8Array(await response.arrayBuffer())
  if (frames.length !== bins * rate * duration) throw Error('Incomplete spectrum')
  // One precoloured strip. Newest samples enter at the top, including across the loop.
  const strip = document.createElement('canvas')
  strip.width = bins
  strip.height = rate * duration
  const ctx = strip.getContext('2d')!
  const pixels = ctx.createImageData(bins, strip.height)
  for (let i = 0; i < frames.length; i++) {
    const offset = ((strip.height - 1 - Math.floor(i / bins)) * bins + (i % bins)) * 4
    const power = frames[i] / 255
    const light = power ** 2
    pixels.data[offset] = 6 + 90 * light + 145 * light ** 3
    pixels.data[offset + 1] = 10 + 185 * light + 55 * light ** 3
    pixels.data[offset + 2] = 15 + 263 * light
    pixels.data[offset + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
  let time = Number(seek.value),
    running = !motion.matches,
    visible = false,
    factor = 1
  let slot = -1,
    selected: Decode | undefined,
    hovered: Decode | undefined
  let pointer: { x: number; y: number } | undefined
  let raf = 0,
    last = 0
  function highlight() {
    const row = hovered ?? selected
    box.hidden = tip.hidden = !row
    for (const item of log.children) {
      const active = !!row && Number(item.getAttribute('data-hz')) === row[1] && slot === row[0]
      item.toggleAttribute('data-active', active)
      item.setAttribute('aria-pressed', String(active && row === selected))
    }
    if (!row) return
    const [start, hz, , message] = row
    const x = ((hz + 22) / 3000) * 100
    const age = wrap(time - start)
    const top = Math.max(0, (age - 13.15) / history)
    const bottom = Math.min(1, (age - 0.5) / history)
    box.style.left = x + '%'
    box.style.top = top * 100 + '%'
    box.style.height = Math.max(0, bottom - top) * 100 + '%'
    tip.style.left = Math.min(100, Math.max(0, x)) + '%'
    tip.style.transform = 'translateX(-' + x + '%)'
    tip.style.top = top > 0.28 ? '5%' : '78%'
    tip.textContent = hz + ' Hz · ' + message
  }
  function hit() {
    if (!pointer) return
    const t = wrap(time - pointer.y * history)
    const hz = pointer.x * 3000
    const candidate = rows
      .filter((r) => r[0] === Math.floor(t / 15) * 15)
      .sort((a, b) => Math.abs(a[1] + 22 - hz) - Math.abs(b[1] + 22 - hz))[0]
    const next =
      Math.abs(candidate[1] + 22 - hz) < Math.max(36, 32000 / canvas.clientWidth) ? candidate : undefined
    if (next !== hovered) {
      hovered = next
      highlight()
    }
  }
  function pauseAt(row: Decode) {
    setPlaying(false)
    selected = row
    pointer = hovered = undefined
    if (slot !== row[0]) time = row[0] + 15
    render()
  }
  function messages() {
    const completed = wrap(Math.floor(time / 15) * 15 - 15)
    if (slot === completed) return
    slot = completed
    log.replaceChildren()
    for (const row of rows.filter((r) => r[0] === slot)) {
      const [, hz, snr, message] = row
      const button = document.createElement('button')
      button.className = 'row'
      button.dataset.hz = String(hz)
      for (const value of ['12:00:' + pad(slot), hz, (snr > 0 ? '+' : '') + snr, message]) {
        const cell = document.createElement('span')
        cell.textContent = String(value)
        button.append(cell)
      }
      button.onclick = () => pauseAt(row)
      button.onpointerenter = (e) => {
        if (e.pointerType === 'mouse') {
          hovered = row
          highlight()
        }
      }
      button.onpointerleave = () => {
        hovered = undefined
        highlight()
      }
      log.append(button)
    }
    log.scrollTop = 0
    if (!pointer) hovered = undefined
    highlight()
  }
  function render() {
    const w = canvas.width,
      h = canvas.height,
      line = Math.round(h * 0.21)
    const y = (duration - time) * rate
    const part = Math.min(history * rate, strip.height - y)
    const split = ((h - line) * part) / (history * rate)
    if (part > 0) context.drawImage(strip, 0, y, bins, part, 0, line, w, split)
    if (part < history * rate)
      context.drawImage(strip, 0, 0, bins, history * rate - part, 0, line + split, w, h - line - split)
    context.fillStyle = '#090d12'
    context.fillRect(0, 0, w, line)
    context.beginPath()
    const offset = (Math.floor(time * rate) % strip.height) * bins
    for (let i = 0; i < bins; i++) context.lineTo((i * w) / bins, line * (1 - frames[offset + i] / 260))
    context.strokeStyle = '#a0cfff'
    context.lineWidth = Math.max(1, w / canvas.clientWidth)
    context.stroke()
    context.lineTo(w, line)
    context.lineTo(0, line)
    context.fillStyle = '#82bcff20'
    context.fill()
    seek.value = String(time)
    seek.style.setProperty('--fill', (time / duration) * 100 + '%')
    elapsed.textContent = time === 60 ? '01:00' : '00:' + pad(Math.floor(time))
    messages()
    hit()
    if (hovered || selected) highlight()
  }
  function tick(now: number) {
    if (last) time = wrap(time + Math.min(0.1, (now - last) / 1000) * factor)
    last = now
    render()
    raf = requestAnimationFrame(tick)
  }
  function setPlaying(value: boolean) {
    running = value
    play.setAttribute('aria-label', running ? 'Pause replay' : 'Play replay')
    play.classList.toggle('playing', running)
    cancelAnimationFrame(raf)
    last = 0
    if (running && visible && !document.hidden) {
      selected = undefined
      highlight()
      raf = requestAnimationFrame(tick)
    }
  }
  new ResizeObserver(() => {
    canvas.width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio))
    canvas.height = Math.round(canvas.clientHeight * Math.min(2, devicePixelRatio))
    render()
  }).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    setPlaying(running)
  }).observe(root)
  document.addEventListener('visibilitychange', () => setPlaying(running))
  motion.addEventListener('change', () => setPlaying(false))
  play.disabled = false
  play.onclick = () => setPlaying(!running)
  speed.onclick = () => {
    factor = factor === 4 ? 1 : factor * 2
    speed.textContent = factor + '×'
  }
  seek.oninput = () => {
    setPlaying(false)
    time = Number(seek.value)
    selected = hovered = pointer = undefined
    render()
  }
  function locate(event: MouseEvent) {
    const rect = canvas.getBoundingClientRect()
    pointer = {
      x: (event.clientX - rect.left) / rect.width,
      y: Math.max(0, ((event.clientY - rect.top) / rect.height - 0.21) / 0.79),
    }
    hit()
  }
  canvas.onpointermove = locate
  canvas.onpointerleave = () => {
    pointer = hovered = undefined
    highlight()
  }
  canvas.onclick = (event) => {
    locate(event)
    if (hovered) pauseAt(hovered)
  }
  setPlaying(running)
  render()
}
