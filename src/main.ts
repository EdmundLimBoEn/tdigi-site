import { setupDownloads } from './downloads'
import { docs, modes, radios, tour } from './content'

const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!
const all = (selector: string) => Array.from(document.querySelectorAll<HTMLButtonElement>(selector))
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let canvas = get<HTMLCanvasElement>('#metal')
const hero = get('header')
const pin = get('.pin')
const poster = get<HTMLImageElement>('#poster')
const base = import.meta.env.BASE_URL
const by = new URLSearchParams(location.search).get('by') === '1'
let draw: (() => void) | undefined
let worker: Worker | undefined
let busy = false
let pending = false
let moving = false
let settle = 0
let previous = ''
function view() {
  return {
    width: canvas.clientWidth,
    height: canvas.clientHeight,
    ratio: moving
      ? Math.min(devicePixelRatio, Math.sqrt(720000 / (canvas.clientWidth * canvas.clientHeight)))
      : devicePixelRatio,
    progress,
    chromeBy: by,
  }
}
let progress = 0
let failed = false
let scheduled = false
const distance = () => hero.offsetHeight - pin.offsetHeight
function paint() {
  scheduled = false
  if (failed || motion.matches) return
  const next = Math.max(0, Math.min(1, scrollY / distance()))
  if (scrollY >= hero.offsetHeight) return
  progress = next
  pin.style.setProperty('--progress', String(progress))
  const frame = view()
  const key = [frame.width, frame.height, frame.ratio, progress, by].join('/')
  if (key === previous) return
  if (worker) {
    // Keep at most one frame queued while the GPU catches up with a flick.
    if (busy) pending = true
    else {
      busy = true
      previous = key
      worker.postMessage(frame)
    }
  } else if (draw) {
    previous = key
    draw()
    if (!failed) hero.classList.add('ready')
  }
}
function queue() {
  if (!scheduled) requestAnimationFrame(paint)
  scheduled = true
}
function still() {
  const ratio = canvas.clientWidth / canvas.clientHeight
  poster.src =
    base + 'lock-' + (ratio > 1.23 ? 'wide' : ratio < 0.54 ? 'phone' : 'tall') + '-' + Number(by) + '.webp'
}
function fallback() {
  worker?.terminate()
  worker = undefined
  failed = true
  hero.classList.add('still')
  still()
}
const resize = new ResizeObserver(() => (failed ? still() : queue()))
async function local() {
  previous = ''
  if (worker || canvas.dataset.transferred) {
    worker?.terminate()
    worker = undefined
    resize.disconnect()
    const fresh = canvas.cloneNode(false) as HTMLCanvasElement
    delete fresh.dataset.transferred
    canvas.replaceWith(fresh)
    canvas = fresh
    resize.observe(canvas)
  }
  try {
    canvas.addEventListener('webglcontextlost', fallback)
    const { createRecoil } = await import('./recoil')
    const stage = { canvas, assets: base, view: view() }
    const render = await createRecoil(stage)
    draw = () => {
      stage.view = view()
      render()
    }
    paint()
  } catch {
    fallback()
  }
}
function start() {
  if (motion.matches) return fallback()
  if (!canvas.transferControlToOffscreen) return local()
  try {
    worker = new Worker(new URL('./metal.worker.ts', import.meta.url), { type: 'module' })
    worker.onerror = () => local()
    worker.onmessage = ({ data }) => {
      if (data === 'unsupported') return local()
      if (data === 'lost') return fallback()
      busy = false
      canvas.dataset.progress = String(data)
      hero.classList.add('ready')
      if (pending) {
        pending = false
        queue()
      }
    }
    const offscreen = canvas.transferControlToOffscreen()
    canvas.dataset.transferred = 'true'
    busy = true
    worker.postMessage({ canvas: offscreen, assets: base, view: view() }, [offscreen])
  } catch {
    local()
  }
}
motion.addEventListener('change', () => {
  if (motion.matches) fallback()
  else {
    failed = false
    hero.classList.remove('still', 'ready')
    if (draw) {
      previous = ''
      queue()
    } else local()
  }
})
addEventListener(
  'scroll',
  () => {
    if (failed || scrollY >= hero.offsetHeight) return
    moving = true
    clearTimeout(settle)
    settle = window.setTimeout(() => {
      moving = false
      queue()
    }, 140)
    queue()
  },
  { passive: true },
)
resize.observe(canvas)
requestAnimationFrame(() => requestAnimationFrame(start))
function group(selector: string, onSelect: (index: number) => void) {
  const buttons = all(selector)
  const select = (index: number) => {
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    onSelect(index)
  }
  buttons.forEach((button, i) => (button.onclick = () => select(i)))
}
group('.modes button', (i) => (get('#mode-note').textContent = modes[i][1]))
const desktop = get('.desktop')
const screenshot = get<HTMLImageElement>('.desktop img')
const caption = get('.caption')
const overview = caption.innerHTML
const reset = get('#reset')
const steps = all('[data-step]')
function inspect(index: number) {
  const step = tour[index]
  reset.hidden = !step
  desktop.classList.toggle('zoom', !!step)
  if (step) desktop.style.transformOrigin = step.focus.map((x) => x + '%').join(' ')
  const image = base + (index === 4 ? 'panes' : 'desktop') + '.webp'
  if (screenshot.getAttribute('src') !== image) screenshot.src = image
  steps.forEach((button) => {
    const active = Number(button.dataset.step) === index
    button.setAttribute('aria-pressed', String(active))
    if (button.classList.contains('point')) button.hidden = !!step
  })
  caption.innerHTML = step ? `<strong>${step.name}</strong><span>${step.text}</span>` : overview
}
steps.forEach(
  (button) =>
    (button.onclick = () => {
      inspect(Number(button.dataset.step))
      if (button.classList.contains('point')) reset.focus({ preventScroll: true })
      if (caption.getBoundingClientRect().bottom > innerHeight || desktop.getBoundingClientRect().bottom < 0)
        get('.viewer').scrollIntoView({ block: 'center' })
    }),
)
reset.onclick = () => {
  const active = get('.point[aria-pressed=true]')
  inspect(-1)
  active?.focus({ preventScroll: true })
}
desktop.addEventListener('click', (event) => {
  if (event.target === screenshot && !reset.hidden) inspect(-1)
})
get('#tour').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') inspect(-1)
})

const search = get<HTMLInputElement>('#search')
const results = get('#results')
const connection = get('#connection')
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
function filter() {
  const matches = radios.filter(([name, kind]) => clean(name + ' ' + kind).includes(clean(search.value)))
  results.replaceChildren()
  connection.textContent = matches.length ? '' : 'No match. Try a brand, USB audio or recorded IQ.'
  for (const [name, kind, how, limit, path] of matches) {
    const button = document.createElement('button')
    button.textContent = name
    button.onclick = () => {
      for (const row of results.children) row.setAttribute('aria-pressed', String(row === button))
      connection.innerHTML = `<strong>${name}</strong><small>${kind}</small><p>${how}</p><small>${limit}</small>
        <a href="${docs + path}">Connection guide ↗</a>`
    }
    results.append(button)
  }
  results.scrollTop = 0
  results.querySelector('button')?.click()
}
search.oninput = filter
filter()
setupDownloads()

const replay = get('.receiver')
const lazy = new IntersectionObserver(
  (entries) => {
    if (!entries[0].isIntersecting) return
    lazy.disconnect()
    import('./replay')
      .then((m) => m.setup(replay, motion))
      .catch(() => {
        get('#decodes').textContent = 'Couldn’t load the replay. Reload to try again.'
      })
  },
  { rootMargin: '500px' },
)
lazy.observe(replay)
