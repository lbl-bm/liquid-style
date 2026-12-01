export function StreamingText({
  text,
  streaming,
  label = "Response",
}: {
  text: string
  streaming: boolean
  label?: string
}) {
  return (
    <div aria-label={label} role="group">
      <div
        aria-busy={streaming}
        className="whitespace-pre-wrap text-sm leading-7 text-foreground [overflow-wrap:anywhere]"
      >
        {text}
        {streaming && (
          <span
            aria-hidden="true"
            className="ms-1 inline-block h-3 w-1 bg-current motion-safe:animate-pulse"
          />
        )}
      </div>
      <span role="status" aria-atomic="true" className="sr-only">
        {streaming ? "Receiving response" : text ? "Response available" : ""}
      </span>
    </div>
  )
}
