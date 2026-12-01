"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

// The red and green channels encode a two-dimensional offset along the rim normal.
function edgeMap(width: number, height: number, radius: number) {
  const scale = Math.min(1, 280 / Math.max(width, height))
  const canvas = document.createElement("canvas")
  const w = (canvas.width = Math.max(1, Math.round(width * scale)))
  const h = (canvas.height = Math.max(1, Math.round(height * scale)))
  const ctx = canvas.getContext("2d")
  if (!ctx) return ""
  const pixels = ctx.createImageData(w, h)
  const r = Math.min(radius * scale, w / 2, h / 2)
  const bevel = Math.max(1, Math.min(r, 10 * scale))
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - w / 2,
        dy = y + 0.5 - h / 2
      const qx = Math.abs(dx) - w / 2 + r,
        qy = Math.abs(dy) - h / 2 + r
      const ax = Math.max(qx, 0),
        ay = Math.max(qy, 0),
        length = Math.hypot(ax, ay)
      const depth = r - length - Math.min(Math.max(qx, qy), 0)
      const t = Math.max(0, Math.min(1, depth / bevel))
      const slope = depth < 0 ? 0 : Math.cos((t * Math.PI) / 2) ** 2
      const nx = Math.sign(dx) * (length > 0 ? ax / length : Number(qx > qy))
      const ny = Math.sign(dy) * (length > 0 ? ay / length : Number(qy >= qx))
      const offset = 4 * (y * w + x)
      pixels.data.set(
        [128 + 100 * nx * slope, 128 + 100 * ny * slope, 128, 255],
        offset,
      )
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return canvas.toDataURL()
}

export function GlassSurface({
  refract = false,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { refract?: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const id = "liquid-" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const [map, setMap] = React.useState("")
  React.useEffect(() => {
    const el = ref.current
    if (!refract || !el || !CSS.supports("backdrop-filter", 'url("#lens")'))
      return
    const pref = matchMedia(
      "(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)",
    )
    let frame = 0
    const sync = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const { width, height } = el.getBoundingClientRect()
        setMap(
          pref.matches || !width || !height
            ? ""
            : edgeMap(
                width,
                height,
                parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
              ),
        )
      })
    }
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    pref.addEventListener("change", sync)
    sync()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      pref.removeEventListener("change", sync)
    }
  }, [refract])
  return (
    <div
      ref={ref}
      data-slot="glass-surface"
      className={cn(
        "relative isolate rounded-2xl border border-border text-foreground",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-background shadow-[inset_0_1px_1px_#ffffffa8] supports-[backdrop-filter]:bg-background/75 supports-[backdrop-filter]:backdrop-blur-lg contrast-more:bg-background motion-reduce:transition-none [@media(prefers-reduced-transparency:reduce)]:bg-background"
        style={
          map && refract
            ? { backdropFilter: `url(#${id}) blur(1px) saturate(1.2)` }
            : undefined
        }
      />
      {map && refract && (
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="pointer-events-none absolute"
        >
          <filter
            id={id}
            x="0%"
            y="0%"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={map}
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="rim"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="rim"
              scale="16"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
      {children}
    </div>
  )
}
