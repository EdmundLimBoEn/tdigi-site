import { repo } from './content'

export const platforms = [
  {
    name: 'macOS',
    arch: 'Apple Silicon',
    files: [
      ['Disk image', 'aarch64.dmg'],
      ['App ZIP', 'aarch64.app.zip'],
    ],
  },
  {
    name: 'Windows',
    arch: 'x64',
    files: [
      ['Installer', 'x64-setup.exe'],
      ['Portable ZIP', 'x64_portable.zip'],
    ],
  },
  { name: 'Linux', arch: 'x86_64', files: [['AppImage', 'x86_64.AppImage']] },
]
export const fallback = { tag: 'v0.1.0-field.2', version: '0.1.0', prerelease: true }
type Build = typeof fallback
export const releaseLabel = (build: Build) =>
  (build.prerelease ? 'Pre-release' : 'Release') + ' · ' + build.tag
export const fileURL = (build: Build, suffix: string) =>
  repo +
  '/releases/download/' +
  build.tag +
  '/' +
  (suffix === 'SHA256SUMS' ? suffix : 'TDIGI_' + build.version + '_' + suffix)

interface Release {
  tag_name: string
  draft: boolean
  prerelease: boolean
  published_at: string
  assets: { browser_download_url: string }[]
}

// /releases/latest excludes pre-releases. Switch the whole set together so checksums stay paired.
export function newest(releases: Release[]) {
  const files = [...platforms.flatMap((p) => p.files.map(([, suffix]) => suffix)), 'SHA256SUMS']
  for (const item of releases.sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))) {
    if (item.draft || !item.published_at || !Array.isArray(item.assets)) continue
    if (item.tag_name === fallback.tag) break
    const match = /^v(\d+\.\d+\.\d+)(?:-[\w.-]+)?$/.exec(item.tag_name)
    if (!match) continue
    const build = { tag: item.tag_name, version: match[1], prerelease: item.prerelease }
    if (files.every((file) => item.assets.some((a) => a.browser_download_url === fileURL(build, file))))
      return build
  }
  return fallback
}

async function refresh() {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 4500)
  try {
    const response = await fetch('https://api.github.com/repos/EdmundLimBoEn/tdigi/releases?per_page=10', {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    })
    if (!response.ok) return
    const build = newest(await response.json())
    if (build === fallback) return
    const notes = document.querySelector<HTMLAnchorElement>('#release')!
    notes.href = repo + '/releases/tag/' + build.tag
    notes.textContent = releaseLabel(build)
    document.querySelectorAll<HTMLAnchorElement>('a[data-file]').forEach((a) => {
      a.href = fileURL(build, a.dataset.file!)
    })
  } catch {
    // Static links remain usable offline, during rate limiting or if the response is invalid.
  } finally {
    clearTimeout(timeout)
  }
}

export function setupDownloads() {
  const ua = navigator.userAgent
  const mobile = /Android|iPhone|iPad|iPod|CrOS/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)
  const os = mobile
    ? ''
    : /Windows/.test(ua)
      ? 'Windows'
      : /Macintosh/.test(ua)
        ? 'macOS'
        : /Linux/.test(ua)
          ? 'Linux'
          : ''
  const row = document.querySelector<HTMLElement>('[data-os="' + os + '"]')
  if (row) {
    row.parentElement!.prepend(row)
    row.querySelector('small')!.textContent = 'Detected'
    row.querySelector('a')!.classList.add('primary')
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      void refresh()
    },
    { rootMargin: '900px' },
  )
  observer.observe(document.querySelector('#download')!)
}
