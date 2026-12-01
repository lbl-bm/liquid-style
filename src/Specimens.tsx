import { useEffect, useRef, useState } from "react"
import { Layers, Paperclip, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ResponseVersions } from "@/components/ui/response-versions"
import { PromptComposer } from "@/components/ui/prompt-composer"
import { ContextChips } from "@/components/ui/context-chips"
import { CitationPill } from "@/components/ui/citation-pill"
import { ToolCallSteps, type ToolStep } from "@/components/ui/tool-call-steps"
import { ThinkingDisclosure } from "@/components/ui/thinking-disclosure"
import { ApprovalGate, type GateState } from "@/components/ui/approval-gate"
import { SuggestedPrompts } from "@/components/ui/suggested-prompts"
import { StreamingText } from "@/components/ui/streaming-text"
import { GlassSurface } from "@/components/ui/glass-surface"

const note = import.meta.env.BASE_URL + "field-note.txt"
const drafts = [
  {
    id: "v1",
    content:
      "At first light, fog softened the eastern bank. By 07:35 the shoreline came back into view.",
  },
  {
    id: "v2",
    content:
      "Visibility improved between 07:10 and 07:35. Water levels held steady through the final observation at 08:00.",
  },
  {
    id: "v3",
    content:
      "07:10 — Fog on the eastern bank.\n07:35 — Visibility improving.\n08:00 — No change in water level.",
  },
]
const files = [
  { id: "log", label: "station-07.txt" },
  { id: "map", label: "basin-map.svg" },
]
const starters = ["Summarize the morning log", "List the observations"]
function VersionsDemo() {
  const [version, setVersion] = useState("v2")
  return (
    <ResponseVersions
      label="Morning field report"
      drafts={drafts}
      value={version}
      onValueChange={setVersion}
    />
  )
}
function ComposerDemo({ mode }: { mode: string }) {
  const [prompt, setPrompt] = useState("")
  const [attached, setAttached] = useState(
    mode === "context-chips" ? files : [],
  )
  const [last, setLast] = useState("")
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  function send(text: string) {
    setBusy(true)
    setLast("")
    timer.current = setTimeout(() => {
      setLast(text)
      setBusy(false)
      setPrompt("")
    }, 1000)
  }
  const next = files.find((f) => !attached.some((a) => a.id === f.id))
  return (
    <div className="specimen-stack">
      {mode === "suggested-prompts" && (
        <SuggestedPrompts prompts={starters} onSelect={setPrompt} />
      )}
      <PromptComposer
        value={prompt}
        onValueChange={setPrompt}
        onSend={send}
        busy={busy}
        onStop={() => {
          clearTimeout(timer.current)
          setBusy(false)
        }}
        context={
          <ContextChips
            items={attached}
            disabled={busy}
            onRemove={(id) => setAttached(attached.filter((f) => f.id !== id))}
          />
        }
        tools={
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={!next || busy}
            onClick={() => {
              if (next) setAttached([...attached, next])
            }}
          >
            <Paperclip />
            Attach sample
          </Button>
        }
        placeholder="Ask about the field notes…"
      />
      {last && (
        <p className="demo-receipt" role="status">
          Received locally · {last}
        </p>
      )}
    </div>
  )
}
function CitationDemo() {
  return (
    <GlassSurface className="p-5">
      <strong className="text-sm">Evidence from station 07</strong>
      <p className="mt-3 text-sm leading-7">
        Visibility had improved by 07:35.
        <CitationPill
          number={1}
          title="Morning log · Station 07"
          excerpt="07:35 · Visibility improves; surface wind remains light."
          href={note}
        />
      </p>
    </GlassSurface>
  )
}
const events: ToolStep[] = [
  {
    id: "read",
    title: "Read station log",
    status: "done",
    detail: "Loaded three timestamped observations.",
  },
  {
    id: "match",
    title: "Match observations",
    status: "running",
    detail: "Checking the observations against the report.",
  },
  {
    id: "write",
    title: "Prepare field report",
    status: "queued",
    detail: "The report is prepared after the observations are matched.",
  },
]
function TraceDemo({ summary }: { summary: boolean }) {
  const [finished, setFinished] = useState(false)
  const steps = finished
    ? events.map((s) => ({ ...s, status: "done" as const }))
    : events
  const content = <ToolCallSteps steps={steps} />
  return (
    <GlassSurface className="p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <strong className="text-sm">Review field notes</strong>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setFinished(!finished)}
        >
          {finished ? "Replay" : "Finish run"}
        </Button>
      </div>
      {summary ? (
        <ThinkingDisclosure title="Activity summary">
          {content}
        </ThinkingDisclosure>
      ) : (
        content
      )}
    </GlassSurface>
  )
}
function GateDemo() {
  const [state, setState] = useState<GateState>("pending")
  return (
    <div className="specimen-stack">
      <ApprovalGate
        title="Export the field report?"
        description="Save the three observations to a local report. This demo only records your choice."
        status={state}
        onDecision={(d) => setState(d === "approve" ? "approved" : "declined")}
      />
      {state !== "pending" && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setState("pending")}
        >
          <RotateCcw />
          Reset decision
        </Button>
      )}
    </div>
  )
}
function StreamDemo() {
  const text = drafts[1].content
  const [length, setLength] = useState(text.length)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running) return
    let n = length
    const timer = setInterval(() => {
      n = Math.min(n + 3, text.length)
      setLength(n)
      if (n === text.length) setRunning(false)
    }, 50)
    return () => clearInterval(timer)
  }, [running])
  return (
    <GlassSurface className="p-5">
      <strong className="text-sm">Station summary</strong>
      <div className="my-4 min-h-16">
        <StreamingText text={text.slice(0, length)} streaming={running} />
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          if (running) setRunning(false)
          else {
            setLength(0)
            setRunning(true)
          }
        }}
      >
        {running ? "Stop stream" : "Replay stream"}
      </Button>
    </GlassSurface>
  )
}
export function Specimen({
  name,
  surfaceGlass,
}: { name: string; surfaceGlass: boolean }) {
  switch (name) {
    case "response-versions":
      return <VersionsDemo />
    case "prompt-composer":
    case "context-chips":
    case "suggested-prompts":
      return <ComposerDemo mode={name} />
    case "citation-pill":
      return <CitationDemo />
    case "approval-gate":
      return <GateDemo />
    case "thinking-disclosure":
    case "tool-call-steps":
      return <TraceDemo summary={name === "thinking-disclosure"} />
    case "streaming-text":
      return <StreamDemo />
    default:
      return (
        <GlassSurface
          id="glass-surface-demo"
          refract={surfaceGlass}
          previewTransparency={surfaceGlass}
          className="p-6"
        >
          <Layers className="mb-6" size={26} />
          <strong>Optical surface</strong>
          <p className="mt-2 text-sm text-muted-foreground">
            {surfaceGlass
              ? "The edge bends the contour lines behind the panel."
              : "Edge refraction is off."}
          </p>
        </GlassSurface>
      )
  }
}
