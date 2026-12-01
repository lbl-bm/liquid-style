"use client"

import { CornerDownLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export function SuggestedPrompts({
  prompts,
  onSelect,
}: {
  prompts: string[]
  onSelect: (prompt: string) => void
}) {
  return (
    <div
      aria-label="Suggested prompts"
      role="group"
      className="flex flex-wrap gap-2"
    >
      {prompts.map((prompt) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-auto max-w-full whitespace-normal text-left"
          key={prompt}
          onClick={() => onSelect(prompt)}
        >
          {prompt}
          <CornerDownLeft />
        </Button>
      ))}
    </div>
  )
}
