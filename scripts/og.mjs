import { chromium } from 'playwright'
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  page.on('pageerror', console.error)
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error(msg.text())
  })
  await page.goto(process.env.URL || 'http://127.0.0.1:4173/')
  await page.waitForSelector('.ready #metal[data-progress]', { timeout: 12000 })
  await page.addStyleTag({
    content: `
    .pin > :not(.composition,.lead,.word,.credit){display:none}
    .composition{width:560px;margin-left:26px}
    .pin > .word,.credit,.lead{position:absolute;left:630px}
    .pin > .word{top:130px;font-size:86px;letter-spacing:.015em}
    .lead{top:269px;font-size:62px;max-width:480px;text-wrap:balance}
    .credit{top:446px;color:var(--blue);font-size:26px;letter-spacing:.04em}`,
  })
  await page.evaluate(async () => {
    const pin = document.querySelector('.pin')
    pin.append(document.querySelector('.word'))
    const credit = document.createElement('div')
    credit.className = 'credit'
    credit.textContent = document.querySelector('footer a').textContent
    pin.append(credit)
    await document.fonts.ready
  })
  await page.waitForTimeout(850)
  await page.screenshot({ path: 'public/og.png' })
} finally {
  await browser.close()
}
