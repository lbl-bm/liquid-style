import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
const registry = JSON.parse(await readFile("registry.json", "utf8"))
const items = new Map(registry.items.map((item) => [item.name, item]))
test("each item has installable component source and the dependencies its imports need", async () => {
  assert.equal(items.size, 10)
  for (const item of items.values()) {
    assert.equal(item.type, "registry:ui")
    assert.equal(item.files.length, 1)
    assert.equal(item.files[0].path.split("/").pop(), item.name + ".tsx")
    const source = await readFile(item.files[0].path, "utf8")
    assert.match(source, /export function /)
    for (const [, name] of source.matchAll(
      /from "@\/components\/ui\/([^"]+)"/g,
    )) {
      const dependency =
        name === "button"
          ? name
          : registry.homepage.replace(/\/$/, "") + "/r/" + name + ".json"
      assert.ok(
        item.registryDependencies?.includes(dependency),
        item.name + " must list " + name,
      )
      assert.ok(name === "button" || items.has(name))
    }
    if (item.registryDependencies?.includes("button"))
      assert.ok(item.dependencies.includes("class-variance-authority"))
    if (source.includes('"glisse"'))
      assert.ok(item.dependencies?.includes("glisse@1.0.1"))
    if (source.includes('"lucide-react"'))
      assert.ok(item.dependencies?.includes("lucide-react"))
  }
})
test("public item addresses and sample metadata are complete", () => {
  for (const item of items.values()) {
    assert.match(item.name, /^[a-z]+(?:-[a-z]+)*$/)
    assert.ok(item.description && item.title && item.meta?.example)
    if (item.name !== "glass-surface")
      assert.ok(item.meta.vocabulary.endsWith("?term=" + item.name))
  }
})
