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
  })
  const page = await browser.newPage()
  await page.goto(server.resolvedUrls.local[0] + "#prompt-composer")
  const prompt = page.getByRole("textbox", { name: "Prompt" })
  const send = page.getByRole("button", { name: "Send prompt" })
  await prompt.fill("Keep this draft")
  await prompt.press("Control+Enter")
  await page.getByRole("button", { name: "Stop", exact: true }).click()
  assert.equal(await prompt.inputValue(), "Keep this draft")
  await send.click({ timeout: 2500 })
  await page
    .getByText("Received locally · Keep this draft", { exact: true })
    .waitFor()
  assert.equal(await prompt.inputValue(), "")
  console.log(
    "Stop preserves the draft, cancels delivery and allows an explicit resubmission.",
  )
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
