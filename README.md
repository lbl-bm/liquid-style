# Liquid Glass

A shadcn/ui source registry for AI interfaces. Browse ten interactive specimens, try their keyboard controls, and copy a single component into a React project.

[Open the library](https://lbl-bm.github.io/liquid-style/) · [Registry index](https://lbl-bm.github.io/liquid-style/r/registry.json) · [Optical material lab](https://lbl-bm.github.io/liquid-style/lab/) · [AI UI review skill](skills/ai-ui-review/SKILL.md)

## Install a component

Start in a React project configured for Tailwind CSS and [shadcn/ui](https://ui.shadcn.com/docs/installation). For a new setup, finish `npx shadcn@latest init` first. The registry uses shadcn's semantic color tokens and resolves its Button dependency through the official registry.

```sh
npx shadcn@latest add https://lbl-bm.github.io/liquid-style/r/response-versions.json
```

```tsx
"use client"

import { useState } from "react"
import { ResponseVersions } from "@/components/ui/response-versions"

const drafts = [
  { id: "original", content: "Fog obscured the eastern bank at 07:10." },
  { id: "summary", content: "By 07:35 the shoreline was visible." },
]
export default function Report() {
  const [id, setId] = useState("original")
  return <ResponseVersions drafts={drafts} value={id} onValueChange={setId} />
}
```

Select any specimen for its source URL, install command and usage example. The component source lives in your project after installation. Your app owns request handling, tool execution, persistent versions, uploaded sources and authorization. The gallery uses local sample data and makes no model calls.

| Component | Try in the gallery |
| --- | --- |
| [Response Versions](https://lbl-bm.github.io/liquid-style/#response-versions) | Compare drafts and reach either boundary. |
| [Prompt Composer](https://lbl-bm.github.io/liquid-style/#prompt-composer) | Type, attach a sample, send with Ctrl/Cmd+Enter or stop. |
| [Context Chips](https://lbl-bm.github.io/liquid-style/#context-chips) | Remove one attachment and keep the others. |
| [Suggested Prompts](https://lbl-bm.github.io/liquid-style/#suggested-prompts) | Insert a suggestion into the editable composer. |
| [Citation Pill](https://lbl-bm.github.io/liquid-style/#citation-pill) | Inspect an excerpt and open its corresponding source. |
| [Tool Call Steps](https://lbl-bm.github.io/liquid-style/#tool-call-steps) | Inspect public tool events, then finish or replay the run. |
| [Thinking Disclosure](https://lbl-bm.github.io/liquid-style/#thinking-disclosure) | Expand a summary of observable activity. |
| [Approval Gate](https://lbl-bm.github.io/liquid-style/#approval-gate) | Approve or decline a local example action. |
| [Streaming Text](https://lbl-bm.github.io/liquid-style/#streaming-text) | Stop and replay an incremental response. |
| [Glass Surface](https://lbl-bm.github.io/liquid-style/#glass-surface) | Inspect the responsive refracting surface on light and dark contours. |

Pattern terminology links to its corresponding [TopInspo Design Vocabulary](https://www.topinspo.design/vocabulary?term=response-versions) entry on each specimen. Liquid Glass implements its own React components and sample interactions.

## Use an image-backed glass scene

Wrap a panel in the exported `GlassScene` and supply a same-origin background image. The published Response Versions example uses this path. The `Glass` surface and the version arrows' `Button` come from Kelvin Zhang's MIT-licensed [Glisse 1.0.1](https://github.com/0kzh/glisse/tree/c559d0960810486c8e5badc90014807658fd7aa4). The arrows use its native button, pointer/keyboard press physics and release spring. The response text stays still.

```tsx
import { GlassScene, GlassSurface } from "@/components/ui/glass-surface"

<GlassScene src="/assets/estuary.svg" className="grid min-h-72 place-items-center overflow-hidden rounded-3xl p-6">
  <GlassSurface refract className="p-6">Morning field report</GlassSurface>
</GlassScene>
```

Use a PNG, WebP, JPEG or self-contained SVG served by your own origin. Explicit width/height and a viewBox are recommended in SVG artwork. The scene also writes measured HTML image dimensions before exposing a viewBox-only SVG to WebGL. If the image fails, is cross-origin, or transparency preferences request a solid surface, the foreground stays readable. An application can omit the scene to keep the standalone material. On reduced motion, the version controls keep their keyboard and pointer actions and suppress the visual stretch. In the Glass surface demo, **Live glass** switches refraction on or off in place. The switch initially follows the system and resets when you leave the specimen. Higher contrast and forced colors keep the surface solid. Response versions offers a recording when reduced transparency alone is on. [Play the recorded demo](https://lbl-bm.github.io/liquid-style/response-versions-demo.mp4).

## Review and repair an existing UI

Copy the full [ai-ui-review directory](skills/ai-ui-review) to `.agents/skills/ai-ui-review` in the target project. Ask the coding agent to use the skill on a specific flow, for example: “Use ai-ui-review to check the response selector in /chat. Fix boundary and keyboard issues and rerun the same flow.”

The skill includes a pattern checklist and a standalone browser inspection command. With Playwright and Chromium installed in the target project, run:

```sh
node .agents/skills/ai-ui-review/scripts/review.mjs http://localhost:5173/chat
```

## Local development

Use Node 24. Run `npm ci`, `npm test`, then `npm run build`. Start `npm run preview` and open `/liquid-style/` on the printed local origin. The build embeds component files in `dist/r/*.json`; GitHub Actions publishes `dist` to Pages.

The original standalone optical simulator and guide live in [public/lab](public/lab). The simulator remains available independently of the React components. Glass Surface keeps a lightweight SVG rim for standalone refracting panels and uses Glisse for image-backed scenes. Contrast and transparency preferences select an opaque surface.

The new registry source, examples and review skill are provided under the [MIT license](LICENSE). The shadcn Button retains its [original license](public/notices/shadcn.txt). Glisse retains its [MIT license](public/notices/glisse.txt). Third-party packages retain their upstream licenses.
