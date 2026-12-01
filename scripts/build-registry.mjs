import { mkdir, readFile, writeFile } from "node:fs/promises"
import { resolve } from "node:path"

const registry = JSON.parse(await readFile("registry.json", "utf8"))
const output = resolve("public/r")
await mkdir(output, { recursive: true })
await writeFile(resolve(output, "registry.json"), JSON.stringify(registry))
for (const item of registry.items) {
  const files = await Promise.all(
    item.files.map(async (file) => ({
      ...file,
      content: await readFile(file.path, "utf8"),
    })),
  )
  await writeFile(
    resolve(output, item.name + ".json"),
    JSON.stringify({
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      ...item,
      files,
    }),
  )
}
