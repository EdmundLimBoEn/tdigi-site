import { expect, test } from 'bun:test'
import { fallback, fileURL, newest, platforms, releaseLabel } from '../src/downloads'

const build = { tag: 'v0.2.0-field.3', version: '0.2.0', prerelease: true }
const files = [...platforms.flatMap((p) => p.files.map(([, file]) => file)), 'SHA256SUMS']
const current = {
  tag_name: build.tag,
  published_at: '2027-02-03',
  draft: false,
  prerelease: true,
  assets: files.map((name) => ({ browser_download_url: fileURL(build, name) })),
}
const previous = { ...current, tag_name: fallback.tag, published_at: '2026-12-30' }

test('newest complete release wins, including field builds', () => {
  expect(newest([previous, current])).toEqual(build)
  expect(releaseLabel(newest([current]))).toBe('Pre-release · v0.2.0-field.3')
  const stable = { ...build, tag: 'v0.2.0', prerelease: false }
  expect(
    newest([
      current,
      {
        ...current,
        tag_name: stable.tag,
        published_at: '2027-02-05',
        prerelease: false,
        assets: files.map((file) => ({ browser_download_url: fileURL(stable, file) })),
      },
    ]),
  ).toEqual(stable)
})
test('keep pinned binaries and checksums together on partial, draft or incompatible responses', () => {
  for (const release of [
    { ...current, draft: true },
    { ...current, assets: current.assets.slice(0, -1) },
    { ...current, assets: current.assets.slice(1) },
    {
      ...current,
      assets: current.assets.map((a) => ({
        browser_download_url: a.browser_download_url.replace('github.com', 'other.invalid'),
      })),
    },
    { ...current, published_at: '2026-12-01' },
  ])
    expect(newest([release, previous])).toEqual(fallback)
  expect(newest([])).toEqual(fallback)
})
