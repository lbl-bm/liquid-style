import React, { useEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import { ArrowUpRight, BookOpenText, Check, Copy, Layers2 } from "lucide-react"
import catalog from "../registry.json"
import { Specimen } from "./Specimens"
import "@fontsource-variable/geist/wght.css"
import "./app.css"

const rootURL = "https://lbl-bm.github.io/liquid-style/"
const groups = [...new Set(catalog.items.map((item) => item.meta.group))]
function selected() {
  return (
    catalog.items.find((item) => item.name === location.hash.slice(1)) ||
    catalog.items[0]
  )
}
function Contours() {
  return (
    <svg
      className="contours"
      aria-hidden="true"
      viewBox="0 0 920 420"
      preserveAspectRatio="xMidYMid slice"
    >
      {Array.from({ length: 49 }, (_, i) => {
        const t = i / 48
        const d = `M -90 ${20 + i * 10} C ${96 + i * 1.6} ${-104 + i * 11}, ${202 + t * 38} ${545 - i * 4}, ${405 + i * 1.8} ${344 - i * 4} S ${570 + i * 2} ${-65 + i * 7}, 990 ${-20 + i * 10}`
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke="currentColor"
            strokeWidth={i % 6 === 0 ? 1.6 : 0.75}
          />
        )
      })}
    </svg>
  )
}
function App() {
  const [item, setItem] = useState(selected)
  const [copied, setCopied] = useState("")
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const sync = () => {
      setItem(selected())
      setCopied("")
    }
    window.addEventListener("hashchange", sync)
    return () => window.removeEventListener("hashchange", sync)
  }, [])
  const url = rootURL + "r/" + item.name + ".json"
  const command = "npx shadcn@latest add " + url
  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setCopied("Copied")
    } catch {
      setCopied("Select and copy the command below.")
    }
  }
  return (
    <>
      <header className="mast">
        <div className="frame mast-inner">
          <a href="#response-versions" className="brand">
            <Layers2 aria-hidden="true" />
            Liquid Glass
          </a>
          <nav aria-label="Resources">
            <a href={import.meta.env.BASE_URL + "lab/"}>Material lab</a>
            <a href="https://github.com/lbl-bm/liquid-style">
              GitHub <ArrowUpRight size={14} />
            </a>
          </nav>
        </div>
      </header>
      <main className="frame">
        <div className="page-title">
          <div>
            <h1>
              AI components<span>.</span>
            </h1>
            <p>
              Liquid Glass for shadcn/ui. Preview a pattern, then bring its
              source into your project.
            </p>
          </div>
          <a
            className="audit-link"
            href="https://github.com/lbl-bm/liquid-style/tree/main/skills/ai-ui-review"
          >
            <BookOpenText size={16} />
            UI review skill <ArrowUpRight size={13} />
          </a>
        </div>
        <div className="layout">
          <aside className="side">
            <nav aria-label="Component library">
              {groups.map((group) => (
                <section key={group}>
                  <h2>{group}</h2>
                  {catalog.items
                    .filter((it) => it.meta.group === group)
                    .map((it) => (
                      <a
                        aria-current={
                          item.name === it.name ? "page" : undefined
                        }
                        key={it.name}
                        href={"#" + it.name}
                      >
                        {it.title}
                      </a>
                    ))}
                </section>
              ))}
            </nav>
          </aside>
          <section className="entry" aria-label={item.title}>
            <div className="entry-head">
              <div>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </div>
              <label className="compact-selector">
                <span>Component</span>
                <select
                  value={item.name}
                  onChange={(e) => {
                    location.hash = e.target.value
                  }}
                >
                  {catalog.items.map((it) => (
                    <option key={it.name} value={it.name}>
                      {it.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className={"specimen-field " + (dark ? "dark" : "")}>
              <Contours />
              <div className="preview-inner">
                <Specimen key={item.name} name={item.name} />
              </div>
              <button
                className="light-switch"
                type="button"
                onClick={() => setDark(!dark)}
                aria-pressed={dark}
              >
                {dark ? "Dark surface" : "Light surface"}
              </button>
            </div>
            <div className="installation">
              <div className="line-title">
                <h3>Install</h3>
                <button
                  type="button"
                  onClick={copy}
                  aria-label="Copy install command"
                >
                  {copied === "Copied" ? (
                    <Check size={15} />
                  ) : (
                    <Copy size={15} />
                  )}{" "}
                  {copied === "Copied" ? "Copied" : "Copy"}
                </button>
              </div>
              <pre tabIndex={0}>
                <code>{command}</code>
              </pre>
              {copied && (
                <span
                  role="status"
                  className={copied === "Copied" ? "sr-only" : ""}
                >
                  {copied}
                </span>
              )}
              <p className="usage">{item.meta.guidance}</p>
              <details className="example">
                <summary>Usage example</summary>
                <pre tabIndex={0}>
                  <code>{item.meta.example}</code>
                </pre>
              </details>
            </div>
            <div className="entry-links">
              <a href={url}>Registry JSON ↗</a>
              {item.meta.vocabulary && (
                <a href={item.meta.vocabulary}>Design vocabulary ↗</a>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  )
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
