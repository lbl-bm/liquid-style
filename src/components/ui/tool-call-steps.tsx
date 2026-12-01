import { Check, Circle, CircleAlert, LoaderCircle } from "lucide-react"

export type ToolStep = {
  id: string
  title: string
  status: "queued" | "running" | "done" | "error"
  detail?: string
}
const states = {
  queued: ["Queued", Circle],
  running: ["Running", LoaderCircle],
  done: ["Done", Check],
  error: ["Failed", CircleAlert],
} as const
export function ToolCallSteps({ steps }: { steps: ToolStep[] }) {
  return (
    <ol
      aria-label="Tool call steps"
      className="m-0 list-none divide-y divide-border p-0"
    >
      {steps.map((step) => {
        const [label, Icon] = states[step.status]
        const row = (
          <>
            <Icon
              className={`size-4 shrink-0 ${step.status === "running" ? "motion-safe:animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span className="min-w-0 grow [overflow-wrap:anywhere]">
              {step.title}
            </span>
            <span className="text-xs text-muted-foreground">{label}</span>
          </>
        )
        return (
          <li key={step.id} className="text-sm text-foreground">
            {step.detail ? (
              <details>
                <summary className="flex cursor-pointer items-center gap-2 py-3 focus-visible:outline-2">
                  {row}
                  <span aria-hidden="true">⌄</span>
                </summary>
                <p className="pb-3 ps-6 text-sm text-muted-foreground">
                  {step.detail}
                </p>
              </details>
            ) : (
              <div className="flex items-center gap-2 py-3">{row}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
