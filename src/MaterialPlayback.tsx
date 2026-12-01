import { useEffect, useRef, useState, type MouseEvent } from "react"
import { Play, X } from "lucide-react"

const film = import.meta.env.BASE_URL + "response-versions-demo.mp4"

function stopVideo(video: HTMLVideoElement | null) {
  if (!video?.hasAttribute("src")) return
  video.pause()
  video.removeAttribute("src")
  video.load()
}

export function MaterialPlayback() {
  const [visible, setVisible] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const player = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-transparency: reduce)")
    const contrast = matchMedia(
      "(prefers-contrast: more), (forced-colors: active)",
    )
    const update = () => setVisible(reduced.matches && !contrast.matches)
    update()
    reduced.addEventListener("change", update)
    contrast.addEventListener("change", update)
    return () => {
      reduced.removeEventListener("change", update)
      contrast.removeEventListener("change", update)
    }
  }, [])

  function open(event: MouseEvent<HTMLAnchorElement>) {
    const modal = dialog.current
    const video = player.current
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      !modal?.showModal ||
      !video
    )
      return
    event.preventDefault()
    modal.showModal()
    video.src = film
    // Native controls remain available if the browser requires a separate play gesture.
    void video.play().catch(() => {})
  }

  useEffect(() => {
    const video = player.current
    return () => stopVideo(video)
  }, [visible])

  if (!visible) return null
  return (
    <div className="playback-notice">
      <span>Reduced transparency is on.</span>
      <a href={film} onClick={open} aria-haspopup="dialog">
        <Play aria-hidden="true" size={13} /> Preview glass effect
      </a>
      <dialog
        ref={dialog}
        className="playback-dialog"
        aria-labelledby="playback-title"
        onClose={() => stopVideo(player.current)}
      >
        <header>
          <h1 id="playback-title">Response versions · recorded demo</h1>
          <button
            type="button"
            aria-label="Close video"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" size={18} />
          </button>
        </header>
        <video
          ref={player}
          controls
          playsInline
          muted
          preload="none"
          aria-label="Recorded glass refraction and version button interactions"
          aria-describedby="playback-description"
        />
        <p id="playback-description" className="sr-only">
          Map contours bend at the card edges as the version buttons lift, move
          and spring back.
        </p>
      </dialog>
    </div>
  )
}
