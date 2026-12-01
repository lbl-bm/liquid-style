import { createRequire } from "node:module"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

export function inspectPage() {
  const findings = []
  if (document.documentElement.scrollWidth > innerWidth + 1) {
    findings.push({
      check: "page-overflow",
      element: "html",
      evidence: {
        viewport: innerWidth,
        content: document.documentElement.scrollWidth,
      },
      fix: "Inspect the widest element and constrain its intrinsic width or allow wrapping.",
    })
  }
  const visible = (el) =>
    el.getClientRects().length &&
    !el.closest('[inert], [aria-hidden="true"]') &&
    getComputedStyle(el).visibility !== "hidden"
  const name = (el) => {
    const refs = el
      .getAttribute("aria-labelledby")
      ?.trim()
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent || "")
      .join(" ")
      .trim()
    return (
      refs ||
      el.getAttribute("aria-label")?.trim() ||
      el.innerText.trim() ||
      el.querySelector("img[alt]")?.alt?.trim() ||
      el.querySelector("svg title")?.textContent?.trim() ||
      el.getAttribute("title")?.trim()
    )
  }
  const address = (el) =>
    el.id
      ? "#" + CSS.escape(el.id)
      : Array.from(document.querySelectorAll(el.tagName)).indexOf(el) + 1
  for (const button of document.querySelectorAll('button, [role="button"]')) {
    if (visible(button) && !name(button))
      findings.push({
        check: "button-name",
        element: button.id
          ? address(button)
          : button.localName + " at document index " + address(button),
        evidence: "Visible button has no detected accessible name.",
        fix: "Name its action with visible text, aria-label or aria-labelledby.",
      })
  }
  for (const group of document.querySelectorAll(
    '[data-pattern="response-versions"], [role="region"]',
  )) {
    const match = group.innerText.match(/(?:^|\s)(\d+)\s*\/\s*(\d+)(?:\s|$)/)
    if (!match || !visible(group)) continue
    const positions = match.slice(1).map(Number)
    for (const button of group.querySelectorAll("button")) {
      const label = name(button) || ""
      const first = positions[0] === 1 && /previous version/i.test(label)
      const last = positions[0] === positions[1] && /next version/i.test(label)
      if (
        (first || last) &&
        visible(button) &&
        !button.disabled &&
        button.getAttribute("aria-disabled") !== "true"
      )
        findings.push({
          check: "version-boundary",
          element: label,
          evidence: "Enabled control at " + positions.join(" / "),
          fix: "Read the counter and disabled state from the same selected draft index.",
        })
    }
  }
  return findings
}

async function run() {
  const [url, ...args] = process.argv.slice(2)
  if (!url || !/^https?:\/\//i.test(url))
    throw Error(
      "Usage: node review.mjs <http(s) URL> [--browser PATH] [--ready SELECTOR]",
    )
  const options = {}
  for (let i = 0; i < args.length; i += 2) {
    if (!["--browser", "--ready"].includes(args[i]) || !args[i + 1])
      throw Error("Unknown or incomplete option: " + args[i])
    options[args[i].slice(2)] = args[i + 1]
  }
  const require = createRequire(resolve("package.json"))
  let pw
  for (const lib of ["playwright", "@playwright/test"]) {
    try {
      pw = require(lib)
      break
    } catch (err) {
      if (err.code !== "MODULE_NOT_FOUND") throw err
    }
  }
  if (!pw)
    throw Error(
      "Install Playwright in the current project and its Chromium browser, or supply --browser PATH.",
    )
  const browser = await pw.chromium.launch({ executablePath: options.browser })
  try {
    const reports = []
    for (const width of [1440, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
      })
      const response = await page.goto(url, { waitUntil: "load" })
      if (!response?.ok())
        throw Error("Page returned HTTP " + response?.status())
      if (options.ready)
        await page.locator(options.ready).first().waitFor({ state: "visible" })
      await page.evaluate(() => document.fonts.ready)
      reports.push({ width, findings: await page.evaluate(inspectPage) })
      await page.close()
    }
    console.log(JSON.stringify(reports, null, 2))
    return reports.some((r) => r.findings.length) ? 1 : 0
  } finally {
    await browser.close()
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  try {
    process.exitCode = await run()
  } catch (err) {
    console.error(err.message)
    process.exitCode = 2
  }
}
