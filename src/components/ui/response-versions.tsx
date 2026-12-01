"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { GlassSurface } from "@/components/ui/glass-surface"

export type ResponseDraft = { id: string; content: React.ReactNode }
type Props = {
  drafts: ResponseDraft[]
  value: string
  onValueChange: (id: string) => void
  label?: string
}
export function ResponseVersions({
  drafts,
  value,
  onValueChange,
  label = "Response",
}: Props) {
  if (!drafts.length) return null
  const index = Math.max(
    0,
    drafts.findIndex((draft) => draft.id === value),
  )
  return (
    <GlassSurface
      refract
      data-pattern="response-versions"
      role="region"
      aria-label={label}
      className="p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-sm">{label}</strong>
        {drafts.length > 1 && (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Previous version"
              disabled={index === 0}
              onClick={() => onValueChange(drafts[index - 1].id)}
            >
              <ChevronLeft />
            </Button>
            <span
              className="min-w-10 text-center text-xs tabular-nums"
              aria-live="polite"
              aria-atomic="true"
            >
              {index + 1} / {drafts.length}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Next version"
              disabled={index === drafts.length - 1}
              onClick={() => onValueChange(drafts[index + 1].id)}
            >
              <ChevronRight />
            </Button>
          </div>
        )}
      </div>
      <div className="mt-3 whitespace-pre-wrap text-sm leading-7 [overflow-wrap:anywhere]">
        {drafts[index].content}
      </div>
    </GlassSurface>
  )
}
