"use client"

import { FileText, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export type ContextFile = { id: string; label: string }
export function ContextChips({
  items,
  onRemove,
  disabled = false,
}: {
  items: ContextFile[]
  onRemove: (id: string) => void
  disabled?: boolean
}) {
  if (!items.length) return null
  return (
    <ul
      aria-label="Attached context"
      className="m-0 flex list-none flex-wrap gap-2 p-0"
    >
      {items.map((item) => (
        <li
          key={item.id}
          className="inline-flex max-w-full items-center gap-1 rounded-full border border-border bg-muted/70 py-0.5 ps-2.5 text-xs text-foreground"
        >
          <FileText size={14} aria-hidden="true" />
          <span className="truncate" title={item.label}>
            {item.label}
          </span>
          <Button
            disabled={disabled}
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 rounded-full"
            aria-label={`Remove ${item.label}`}
            onClick={() => onRemove(item.id)}
          >
            <X className="size-3" />
          </Button>
        </li>
      ))}
    </ul>
  )
}
