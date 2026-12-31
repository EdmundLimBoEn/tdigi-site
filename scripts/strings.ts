import { page } from '../src/page'
import { modes, radios, tour } from '../src/content'
import decodes from '../src/decodes.json'

const sections: string[] = [
  '# TDIGI site copy',
  'Draft text for Edmund to rewrite. Shared strings are listed once. Text inside desktop captures belongs to the app.',
]
function list(name: string, values: string[]) {
  sections.push('## ' + name, [...new Set(values)].map((s) => '- ' + s).join('\n'))
}
const meta = await Bun.file('index.html').text()
const missing = await Bun.file('404.html').text()
const html = page + missing
list('Page and share metadata', [
  meta.match(/<title>(.+)<\/title>/)![1],
  ...Array.from(
    meta.matchAll(/(?:description|og:title|og:image:alt|og:site_name)" content="([^"]+)"/g),
    (m) => m[1],
  ),
])
list('Headings, labels, controls and body copy', [
  ...html
    .split(/<[^>]+>/)
    .map((v) => v.trim())
    .filter(Boolean),
  '1×',
  '2×',
  '4×',
  'Detected',
  'Connection guide ↗',
  'No match. Try a brand, USB audio or recorded IQ.',
  'Pre-release · {tag}',
  'Release · {tag}',
  'Couldn’t load the replay. Reload to try again.',
])
list('Accessible names, hints and image descriptions', [
  ...Array.from(html.matchAll(/(?:aria-label|title|placeholder|alt)="([^"]+)"/g), (m) => m[1]),
  'Pause replay',
])
list(
  'Tour',
  tour.map((v) => v.name + ' — ' + v.text),
)
list(
  'Modes',
  modes.map((pair) => pair.join(' — ')),
)
list(
  'Receiver picker',
  radios.map((row) => row.slice(0, 4).join(' — ')),
)
sections.push(
  '## Replay data',
  'Elapsed time uses mm:ss. UTC uses hh:mm:ss. Signal labels use “{offset} Hz · {message}”. The 58 FT8 rows below come from the synthetic Call history replay.',
  '| UTC | Hz | dB | Message |\n|---|---:|---:|---|\n' +
    decodes
      .map(
        ([slot, hz, snr, message]) =>
          `| 12:00:${String(slot).padStart(2, '0')} | ${hz} | ${Number(snr) > 0 ? '+' : ''}${snr} | ${message} |`,
      )
      .join('\n'),
)
await Bun.write('STRINGS.md', sections.join('\n\n') + '\n')
