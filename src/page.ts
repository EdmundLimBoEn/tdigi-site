import { docs, repo, modes, tour } from './content'
import { platforms, fallback, fileURL, releaseLabel } from './downloads'

const arrow = (path: string) =>
  `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true"><path d="${path}"/></svg>`
const out = arrow('M4 16 16 4M5 4h11v11')
const down = arrow('M10 2v16m-7-7 7 7 7-7')
const link = (url: string, text: string) => `<a class="external" href="${url}">${text}${out}</a>`
const nav = `<nav aria-label="Main">
  <a class="word" href="#top">TDIGI</a>
  <a href="#replay">Waterfall</a><a href="#tour">Tour</a><a href="#radios">Radios</a><a href="#download">Get TDIGI</a>
</nav>`
const cta = `<div class="actions"><a class="primary" href="#download">Get TDIGI ${down}</a>${link(repo, 'GitHub')}</div>`
const replay = `<section id="replay" class="feature">
  <div class="copy"><h2>One minute on 20 metres</h2>
  <p>Drag through the recording or point to a signal to read it. Select a decode to pause on its trace.</p>
  <p class="note">Synthetic IQ from TDIGI’s tests. FT8 decodes arrive in 15-second slots.</p></div>
  <div class="receiver">
    <div class="scope-head"><strong>14.074 <span>MHz</span></strong><span>FT8 · Test replay</span></div>
    <div class="instrument">
      <div class="spectrum">
        <div class="ticks" aria-hidden="true">${['0', '500', '1000', '1500', '2000', '2500', '3000 Hz'].map((t) => `<span>${t}</span>`).join('')}</div>
        <div class="plot">
          <canvas id="water" aria-label="FT8 signal waterfall, 0 to 3000 Hz"></canvas>
          <div class="overlay"><div class="selection" hidden></div><div class="tooltip" hidden></div></div>
        </div>
      </div>
      <div class="transport">
        <button id="play" aria-label="Play replay" disabled><svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M4 2 16 9 4 16Z"/><path d="M4 2h3v14H4zm7 0h3v14h-3z"/></svg></button>
        <output id="elapsed">00:22</output><input aria-label="Replay position" type="range" id="seek" min="0" max="60" value="22" step=".05">
        <span>01:00</span><button id="speed" title="Playback speed">1×</button>
      </div>
      <div class="log"><div class="row"><span>UTC</span><span>Hz</span><span>dB</span><span>Message</span></div>
      <div id="decodes" role="group" aria-label="Decoded messages"></div></div>
    </div>
  </div>
</section>`
const guide = `<section id="tour" class="feature">
  <div class="copy"><h2>At the receiver</h2>
    <p>Select a point to look closer at the desktop app.</p>
    <div class="steps">${tour.map(({ name }, i) => `<button data-step="${i}"><span>${i + 1}</span>${name}</button>`).join('')}</div>
  </div>
  <div class="viewer">
    <div class="screen">
      <div class="desktop">
        <img loading="lazy" src="/desktop.webp" width="1440" height="900" alt="TDIGI with a waterfall, a decode list and call history">
        <div class="record" aria-hidden="true">Start receive <span>Record</span></div>
        ${tour.map(({ name, x, y }, i) => `<button class="point" aria-label="${i + 1} ${name}" data-step="${i}" style="left:${x}%;top:${y}%">${i + 1}</button>`).join('')}
      </div>
      <button id="reset" hidden>Full view</button>
    </div>
    <div class="caption" aria-live="polite"><strong>Pro Mac layout</strong><span>20 m · Test replay</span></div>
  </div>
</section>`
const modeList = `<section id="modes">
  <div><h2>Seven modes, one input</h2><p>Feed several decoders from one wideband receiver. Turn on Listen and tune the scope without moving their dials.</p></div>
  <div><div class="modes">${modes.map(([name], i) => `<button aria-pressed="${!i}">${name}</button>`).join('')}</div>
  <p id="mode-note" aria-live="polite">${modes[0][1]}</p>
  <small>JS8Call requires a separately installed decoder.</small></div>
</section>`
const picker = `<section id="radios">
  <div><h2>What do you have?</h2><p>Find a radio, network receiver or IQ recording and see how to connect it.</p></div>
  <div class="picker">
    <label>${arrow('M14 8a6 6 0 1 1-12 0 6 6 0 1 1 12 0Zm-2 4 6 6')}<input id="search" type="search" aria-label="Search radios and SDRs" placeholder="Search radios and SDRs"></label>
    <div class="equipment"><div id="results"></div><div id="connection" aria-live="polite"></div></div>
  </div>
</section>`
const asset = (suffix: string, label: string, os = '') =>
  `<a data-file="${suffix}" href="${fileURL(fallback, suffix)}"${os ? ` aria-label="Download ${os} ${label}"` : ''}>${label}${down}</a>`
const download = `<section id="download">
  <div><h2>Get TDIGI</h2>
    <p><a id="release" href="${repo}/releases/tag/${fallback.tag}">${releaseLabel(fallback)}</a></p>
    <small>Check the release notes for installation instructions and known issues.</small>
  </div>
  <div class="build">
    <div class="platforms">${platforms
      .map(
        ({ name, arch, files }) =>
          `<div data-os="${name}">
        <div><strong>${name}</strong> <small></small><span>${arch}</span></div>
        <div class="files">${files.map(([label, suffix]) => asset(suffix, label, name)).join('')}</div>
      </div>`,
      )
      .join('')}</div>
    <div class="links">${asset('SHA256SUMS', 'SHA256SUMS')}${link(repo + '/releases', 'All downloads')}</div>
  </div>
</section>`
const source = `<section id="source">
  <div><h2>Open source</h2><p>TDIGI is free software under the GPL-3.0-or-later licence.</p></div>
  <div class="links">${link(repo, 'Source on GitHub')}${link(docs + 'RADIOS.md', 'Radio notes')}${link(repo + '/issues', 'Issues')}</div>
</section>`
export const page = `<header id="top"><div class="pin">
  ${nav}
  <div class="composition"><div class="art" role="img" aria-label="Liquid chrome TDIGI and KØEDL">
    <img id="poster" fetchpriority="high" src="/src/plates/poster.webp" alt="">
    <canvas id="metal"></canvas>
  </div></div>
  <div class="lead">Digital modes for amateur radio</div>
  <a class="skip" href="#replay">${down} Try the waterfall</a>
  <div class="progress"></div>
</div></header>
<main>
  <div class="intro"><h1>TDIGI</h1>
    <p>A free, open-source decoder for licensed radio amateurs.</p>
    <small>Receive from an SDR, a radio or a recorded IQ file. Transmit is off by default.</small>${cta}
  </div>
  ${guide}${replay}${modeList}<div class="specs">${picker}${download}${source}</div>
</main>
<footer><span>TDIGI by Edmund Lim, <a href="https://k0edl.com">KØEDL</a></span>
  <a href="${repo}/blob/main/LICENSE">GPL-3.0-or-later</a><a href="#top">Back to top ↑</a></footer>`
