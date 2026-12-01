"use client"

import * as React from "react"
import { Glass } from "glisse"
import { cn } from "@/lib/utils"

const Scene = React.createContext<"none" | "loading" | "ready">("none")
const reducedTransparency = "(prefers-reduced-transparency: reduce)"
const highContrast = "(prefers-contrast: more), (forced-colors: active)"
function watchPreference(update: () => void) {
  const queries = [reducedTransparency, highContrast].map((query) =>
    window.matchMedia(query),
  )
  for (const query of queries) query.addEventListener("change", update)
  return () => {
    for (const query of queries) query.removeEventListener("change", update)
  }
}
function glassPreference() {
  if (window.matchMedia(highContrast).matches) return "contrast"
  return window.matchMedia(reducedTransparency).matches ? "reduced" : "standard"
}
export function useGlassPreference() {
  return React.useSyncExternalStore(
    watchPreference, glassPreference, () => "reduced" as const,
  )
}

/** Put one local decorative image behind any number of refracting surfaces. */
export function GlassScene({
  src,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { src: string }) {
  const imageRef = React.useRef<HTMLImageElement>(null)
  const [readySrc, setReadySrc] = React.useState("")
  const check = React.useCallback(() => {
    const image = imageRef.current
    const url = image?.currentSrc
    const ready =
      image?.complete &&
      image.naturalWidth > 0 &&
      url &&
      new URL(url).origin === location.origin
    // SVGs with only a viewBox need explicit image dimensions before WebGL can upload them.
    if (ready && image.naturalHeight > 0) {
      const box = image.getBoundingClientRect()
      const scale = Math.max(
        1,
        box.width / image.naturalWidth,
        box.height / image.naturalHeight,
      )
      image.width = Math.round(image.naturalWidth * scale)
      image.height = Math.round(image.naturalHeight * scale)
    }
    setReadySrc(ready ? src : "")
  }, [src])
  React.useEffect(check, [check])
  const ready = Boolean(src) && src === readySrc
  return (
    <Scene.Provider value={ready ? "ready" : "loading"}>
      <div
        data-slot="glass-scene"
        className={cn("relative isolate", className)}
        {...props}
      >
        {src && (
          <img
            key={src}
            ref={imageRef}
            alt=""
            aria-hidden="true"
            draggable={false}
            src={src}
            onLoad={check}
            onError={() => setReadySrc("")}
            data-glisse-backdrop={ready ? "" : undefined}
            className="pointer-events-none absolute inset-0 -z-10 size-full select-none object-cover forced-colors:hidden"
          />
        )}
        {children}
      </div>
    </Scene.Provider>
  )
}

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

const lensStyle = {
  position: "absolute",
  inset: 0,
  zIndex: -1,
  pointerEvents: "none",
  borderRadius: "inherit",
  "--lg-glass-clear":
    "color-mix(in srgb, var(--background, #fafbf7) 46%, transparent)",
  "--lg-glass-dispersion": ".85",
} as React.CSSProperties

export function GlassSurface({
  refract = false,
  previewTransparency = false,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  refract?: boolean
  /** Set only after the viewer explicitly enables live glass on this surface. */
  previewTransparency?: boolean
}) {
  const scene = React.useContext(Scene)
  const preference = useGlassPreference()
  const preview = previewTransparency && preference === "reduced"
  const withImage =
    refract && scene === "ready" && (preference === "standard" || preview)
  return (
    <div
      data-slot="glass-surface"
      className={cn(
        "relative isolate border border-border text-foreground",
        withImage ? "rounded-3xl" : "rounded-2xl",
        className,
      )}
      {...props}
    >
      {withImage ? (
        <Glass
          variant="clear"
          aria-hidden="true"
          data-material="image"
          className={preview ? "[&>.lg-drawn]:block!" : undefined}
          style={lensStyle}
        />
      ) : (
        <LocalBacking refract={refract && preference === "standard" && scene === "none"} />
      )}
      {children}
    </div>
  )
}

function LocalBacking({ refract }: { refract: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const id = "liquid-" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const [map, setMap] = React.useState("")
  React.useEffect(() => {
    const el = ref.current
    if (!refract || !el || !CSS.supports("backdrop-filter", 'url("#lens")'))
      return
    let frame = 0
    const sync = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const { width, height } = el.getBoundingClientRect()
        setMap(
          width && height
            ? edgeMap(
                width,
                height,
                parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
              )
            : "",
        )
      })
    }
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    sync()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [refract])
  const mapped = refract && Boolean(map)
  return (
    <>
      <div
        ref={ref}
        aria-hidden="true"
        data-material={mapped ? "local" : "frost"}
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-background shadow-[inset_0_1px_1px_#ffffffa8] supports-[backdrop-filter]:bg-background/75 supports-[backdrop-filter]:backdrop-blur-lg contrast-more:bg-background forced-colors:bg-[Canvas] [@media(prefers-reduced-transparency:reduce)]:bg-background"
        style={
          mapped
            ? { backdropFilter: `url(#${id}) blur(1px) saturate(1.2)` }
            : undefined
        }
      />
      {mapped && (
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
    </>
  )
}
