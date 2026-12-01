import type { ReactNode } from "react"
import { ChevronRight } from "lucide-react"

export function ThinkingDisclosure({
  title = "Activity summary",
  children,
}: {
  title?: string
  children: ReactNode
}) {
  return (
    <details className="group rounded-xl border border-border bg-muted/35 px-4 text-foreground">
      <summary className="flex cursor-pointer list-none items-center gap-2 py-3 text-sm font-medium focus-visible:outline-2">
        <ChevronRight
          className="size-4 group-open:rotate-90 motion-safe:transition-transform"
          aria-hidden="true"
        />
        {title}
      </summary>
      <div className="pb-4 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </details>
  )
}
