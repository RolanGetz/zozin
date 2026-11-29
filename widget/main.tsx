import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { connectMcpAppBackend, createHttpBackend, type TrainerBackend } from "./backend"
import { TrainerWidget } from "./trainer-widget"
import "./widget.css"

// Inside ChatGPT/Claude the widget runs in an iframe; a top-level tab means local preview.
const embedded = window.parent !== window

async function main() {
  const root = createRoot(document.getElementById("root")!)
  let backend: TrainerBackend
  try {
    backend = embedded ? await connectMcpAppBackend() : createHttpBackend()
  } catch {
    root.render(<p style={{ padding: 16, fontFamily: "sans-serif" }}>Kon geen verbinding maken met de chat.</p>)
    return
  }
  root.render(
    <StrictMode>
      <TrainerWidget backend={backend} />
    </StrictMode>
  )
}

void main()
