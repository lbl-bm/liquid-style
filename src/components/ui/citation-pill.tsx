"use client"

import * as React from "react"
import { BookOpen, ExternalLink } from "lucide-react"

type Props = { number: number; title: string; excerpt: string; href: string }
export function CitationPill({ number, title, excerpt, href }: Props) {
  const [open, setOpen] = React.useState(false)
  const id = React.useId()
  const trigger = React.useRef<HTMLButtonElement>(null)
  return (
    <span
      className="inline"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Source ${number}: ${title}`}
        onClick={() => setOpen(!open)}
        className="mx-1 inline-flex min-h-6 items-center gap-1 rounded-full border border-border bg-muted px-2 align-middle text-xs font-medium text-foreground focus-visible:outline-2"
      >
        <BookOpen size={12} aria-hidden="true" />
        {number}
      </button>
      <span
        id={id}
        hidden={!open}
        className="my-2 block rounded-lg border border-border bg-background p-3 text-left text-sm text-foreground"
      >
        <strong className="block">{title}</strong>
        <span className="my-1 block leading-relaxed">{excerpt}</span>
        <a
          className="inline-flex items-center gap-1 underline underline-offset-4"
          href={href}
        >
          Open source <ExternalLink size={12} aria-hidden="true" />
        </a>
      </span>
    </span>
  )
}
