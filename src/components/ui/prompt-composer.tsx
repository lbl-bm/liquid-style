"use client"

import * as React from "react"
import { ArrowUp, Square } from "lucide-react"
import { Button } from "@/components/ui/button"
import { GlassSurface } from "@/components/ui/glass-surface"

type Props = {
  value: string
  onValueChange: (text: string) => void
  onSend: (text: string) => void
  busy?: boolean
  onStop?: () => void
  tools?: React.ReactNode
  context?: React.ReactNode
  label?: string
  placeholder?: string
}
export function PromptComposer({
  value,
  onValueChange,
  onSend,
  busy = false,
  onStop,
  tools,
  context,
  label = "Prompt",
  placeholder = "Ask a question…",
}: Props) {
  const id = React.useId()
  const send = () => {
    if (!busy && value.trim()) onSend(value.trim())
  }
  return (
    <GlassSurface className="p-3">
      <form
        aria-label="Prompt composer"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        {context && <div className="mb-2">{context}</div>}
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <textarea
          id={id}
          rows={2}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={(e) => {
            if (
              (e.ctrlKey || e.metaKey) &&
              e.key === "Enter" &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault()
              send()
            }
          }}
          className="block min-h-16 w-full resize-y rounded-md bg-transparent px-2 py-1 text-sm text-foreground outline-offset-2 placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {tools ?? <span />}
          {busy && onStop ? (
            <Button
              key="stop"
              type="button"
              size="sm"
              onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                event.preventDefault()
                onStop()
              }}
            >
              <Square />
              Stop
            </Button>
          ) : (
            <Button
              key="send"
              type="submit"
              size="sm"
              disabled={busy || !value.trim()}
              aria-label="Send prompt"
            >
              <ArrowUp />
              Send
            </Button>
          )}
        </div>
      </form>
    </GlassSurface>
  )
}
