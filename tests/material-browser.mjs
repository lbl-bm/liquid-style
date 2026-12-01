import assert from "node:assert/strict"
import { chromium } from "playwright"
import { preview } from "vite"

const server = await preview({
  preview: { host: "127.0.0.1", port: 0, open: false },
})
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: process.env.CI
      ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
      : [],
  })
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
  })
  const cdp = await page.context().newCDPSession(page)
  const setPreferences = (transparency, motion = "no-preference") =>
    cdp.send("Emulation.setEmulatedMedia", {
      features: [
        { name: "prefers-reduced-transparency", value: transparency },
        { name: "prefers-reduced-motion", value: motion },
      ],
    })
  await setPreferences("no-preference")
  const filmRequests = []
  page.on("request", (request) => {
    if (request.url().endsWith("/response-versions-demo.mp4"))
      filmRequests.push(request.url())
  })
  const glErrors = []
  page.on("console", (message) => {
    if (/INVALID_VALUE|bad image data/i.test(message.text()))
      glErrors.push(message.text())
  })
  const stripes =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480"><defs><pattern id="p" width="120" height="60" patternUnits="userSpaceOnUse"><rect width="120" height="60" fill="#d8e5be"/><path d="M0 0L120 60M40 0l80 40" fill="none" stroke="#185270" stroke-width="8"/></pattern></defs><rect width="600" height="480" fill="url(#p)"/></svg>'
  await page.route("**/estuary-day.svg", (route) =>
    route.fulfill({ contentType: "image/svg+xml", body: stripes }),
  )
  await page.goto(server.resolvedUrls.local[0] + "#response-versions")
  const previewLink = page.getByRole("link", { name: "Preview glass effect" })
  assert.equal(await previewLink.count(), 0)
  const panel = page.locator('[data-pattern="response-versions"]')
  const lens = panel
    .locator("[data-material=image][data-drawn=whole] canvas")
    .first()
  await lens.waitFor({ state: "attached" })
  const source = page.locator("img[data-glisse-backdrop]")
  assert.ok(Number(await source.getAttribute("width")) > 0)
  assert.ok(Number(await source.getAttribute("height")) > 0)

  const original = await lens.evaluate((canvas) => {
    const { data } = canvas.getContext("2d").getImageData(20, 20, 60, 50)
    return Array.from(data)
  })
  // Move the marked image in its own real scroll container while keeping the panel fixed.
  await source.evaluate((image) => {
    const scene = image.parentElement
    const scroller = document.createElement("div")
    Object.assign(scroller.style, {
      position: "absolute",
      inset: "0",
      overflow: "auto",
      zIndex: "-1",
    })
    const track = document.createElement("div")
    Object.assign(track.style, { height: "200%", position: "relative" })
    scene.insertBefore(scroller, image)
    scroller.append(track)
    track.append(image)
    scroller.scrollTop = 49
  })
  await page.waitForFunction((original) => {
    const canvas = document.querySelector(
      '[data-pattern="response-versions"] [data-material=image][data-drawn=whole] canvas',
    )
    if (!canvas) return false
    const { data } = canvas.getContext("2d").getImageData(20, 20, 60, 50)
    let variation = 0,
      change = 0
    for (let i = 4; i < data.length; i += 4) {
      variation += Math.abs(data[i] - data[i - 4])
      change += Math.abs(data[i] - original[i])
    }
    return variation > 1200 && change > 8000
  }, original)
  assert.deepEqual(glErrors, [])
  const next = page.getByRole("button", { name: "Next version", exact: true })
  const bounds = await next.boundingBox()
  const cardBounds = await panel.boundingBox()
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  )
  await page.mouse.down()
  await page.waitForFunction(
    (w) =>
      document
        .querySelector('button[aria-label="Next version"]')
        .getBoundingClientRect().width >
      w + 1,
    bounds.width,
  )
  await page.mouse.move(
    bounds.x + bounds.width / 2 + 3,
    bounds.y + bounds.height / 2 + 1,
  )
  await page.mouse.up()
  assert.equal(await next.isDisabled(), true)
  assert.equal(
    Math.round((await panel.boundingBox()).width),
    Math.round(cardBounds.width),
  )
  await page
    .getByRole("button", { name: "Previous version", exact: true })
    .press("Enter")
  assert.ok(await next.isEnabled())
  await setPreferences("reduce", "reduce")
  await panel.locator("[data-material=frost]").waitFor()
  assert.equal(await lens.count(), 0)
  const settled = await next.boundingBox()
  await page.mouse.move(
    settled.x + settled.width / 2,
    settled.y + settled.height / 2,
  )
  await page.mouse.down()
  await page.waitForTimeout(160)
  assert.ok(Math.abs((await next.boundingBox()).width - settled.width) < 0.25)
  await page.mouse.up()
  await previewLink.waitFor()
  assert.equal(filmRequests.length, 0)
  await previewLink.press("Enter")
  const dialog = page.getByRole("dialog", {
    name: "Response versions · recorded demo",
  })
  await dialog.waitFor()
  await page.waitForFunction(() => {
    const video = document.querySelector("dialog video")
    return video && video.currentTime > 0.2 && video.videoWidth > 0
  })
  await page.keyboard.press("Escape")
  await dialog.waitFor({ state: "hidden" })
  // The native close event runs after the dialog has already left the top layer.
  await page.waitForFunction(() => {
    const video = document.querySelector("dialog video")
    return video?.paused && !video.hasAttribute("src")
  })
  assert.ok(await previewLink.evaluate((el) => el === document.activeElement))
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-transparency", value: "reduce" },
      { name: "prefers-contrast", value: "more" },
    ],
  })
  await previewLink.waitFor({ state: "detached" })
  console.log(
    "ViewBox-only source produces changing image pixels. Version buttons preserve native actions, press/release and reduced-motion behavior.",
  )
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
