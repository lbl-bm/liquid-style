"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { GlassSurface } from "@/components/ui/glass-surface"

export type GateState =
  "pending" | "submitting" | "approved" | "declined" | "error"
type Props = {
  title: string
  description: React.ReactNode
  status: GateState
  onDecision: (decision: "approve" | "decline") => void
  error?: string
}
export function ApprovalGate({
  title,
  description,
  status,
  onDecision,
  error,
}: Props) {
  const titleId = React.useId()
  const active = status === "pending" || status === "error"
  return (
    <GlassSurface role="group" aria-labelledby={titleId} className="p-5">
      <strong id={titleId} className="text-sm">
        {title}
      </strong>
      <div className="mt-2 text-sm text-muted-foreground">{description}</div>
      <p role="status" className="mt-2 text-sm">
        {
          {
            pending: "Awaiting approval",
            submitting: "Saving decision…",
            approved: "Approved",
            declined: "Declined",
            error: error || "Could not save your decision. Try again.",
          }[status]
        }
      </p>
      {active && (
        <div className="mt-4 flex gap-2">
          <Button type="button" size="sm" onClick={() => onDecision("approve")}>
            Approve
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onDecision("decline")}
          >
            Decline
          </Button>
        </div>
      )}
    </GlassSurface>
  )
}
