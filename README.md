# TDIGI

Static site for [tdigi.k0edl.com](https://tdigi.k0edl.com/). This directory is the complete repository root for `EdmundLimBoEn/tdigi-site`. Copy its tracked contents including dotfiles. No parent checkout, app build, repository credentials or asset bake is needed.

## Build locally

Use Bun 1.3 and Node.js 22.12 or newer. From this directory run

```sh
bun install --frozen-lockfile
bun run dev
```

For the production HTML and assets, run

```sh
bun run build
bun run preview --host 127.0.0.1
```

The preview normally runs at http://127.0.0.1:4173/. The deployable directory is `dist/`. To serve a private review under a subdirectory, build separately with `bunx vite build --base=/landing/site/ --outDir=review/site`. Keep the production build at the domain root.

## Content and graphics

- Edit the page in `src/page.ts`, the receiver, mode and tour notes in `src/content.ts`, and metadata in `index.html`. Update the dynamic labels in `scripts/strings.ts` alongside changes to the controls. Run `bun run strings` to refresh [STRINGS.md](STRINGS.md).
- The Recoil renderer comes from the TDIGI liquid header at commit `001468d`. It uses native scroll progress, WebGL2 and a worker when OffscreenCanvas supports it. Open `/?by=1` for the chrome credit. The default and `/?by=0` omit it. Reduced motion, missing WebGL2 and context loss use stills. The precomputed Draw stream in `public/draw.bin` is gzip data decompressed by the renderer. Serve it without an extra gzip content encoding.
- `public/og.png` is a 1200 × 630 capture of the live header. Run `bun run og` against the local preview after changing the artwork or headline, then rebuild. Fonts and licence texts are served locally.
- The tour uses TDIGI’s Pro Mac Call history review captures with a styled Record control over the older transport. The replay uses the synthetic Call history IQ fixture and its 58 decode rows. It needs no microphone, radio or live feed.
- The HTML contains five binaries and SHA256SUMS pinned to [v0.1.0-field.2](https://github.com/EdmundLimBoEn/tdigi/releases/tag/v0.1.0-field.2). As the download section approaches, the browser makes one credential-free request to the public GitHub releases list. It includes pre-releases. A newer build replaces the links only when all six filenames match the expected repository and tag. Timeouts, errors and incomplete builds leave the fallback available. Update the pinned version and filename patterns in `src/downloads.ts`, the documentation tag in `src/content.ts` and the release tests together. There are no analytics or tracking scripts.

## Verify

With the production preview running, use a second terminal in this directory.

```sh
bunx playwright install chromium webkit
bun test
bun run verify
WEBKIT=1 bun run verify
bash scripts/lighthouse.sh
```

Set `URL` to another preview URL with a trailing slash and `OUTPUT` to choose a review directory. The defaults are `http://127.0.0.1:4173/` and `review/`. The browser checks include live GitHub HEAD requests. `WEBKIT_BIN` can select a local Playwright WebKit executable. To test the custom 404 response and cache headers locally, run `bunx wrangler dev --local --ip 127.0.0.1` after building.

## Deploy after Edmund approves

The deploy bot runs these commands from the standalone checkout root with Cloudflare credentials for the account hosting the active `k0edl.com` zone.

```sh
bun install --frozen-lockfile
bun test
bun run build
bunx wrangler deploy --config wrangler.jsonc
```

[wrangler.jsonc](wrangler.jsonc) publishes only the static files from `dist/` as Worker `tdigi-site`. The configuration declares the [custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) `tdigi.k0edl.com` with workers.dev and preview URLs disabled. The deploy provisions the domain and certificate. No separate DNS step is needed. The site never writes to GitHub.

After deployment, check the homepage, share image and a missing path. Expect HTTP 200, 200 and 404 respectively.

```sh
curl -I https://tdigi.k0edl.com/
curl -I https://tdigi.k0edl.com/og.png
curl -I https://tdigi.k0edl.com/missing-page
```

Written by gpt-6.3-astra in Codex on behalf of Edmund
