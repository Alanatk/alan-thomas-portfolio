import { lazy, Suspense, useRef, useState } from "react";
import { FaRobot } from "react-icons/fa";
import "./ChatWidget.css";

const Chatbot = lazy(() => import("./Chatbot"));

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const widget = useRef(null);
  const launcher = useRef(null);

  return (
    <div className="portfolio-chat" ref={widget}>
      <div className="portfolio-chat__launcher-slot">
        <button
          className="portfolio-chat__launcher"
          type="button"
          aria-label="Ask My AI Assistant"
          aria-expanded={open}
          aria-controls={started ? "portfolio-chat-panel" : undefined}
          ref={launcher}
          onClick={() => {
            setStarted(true);
            setOpen(!open);
          }}
        >
          <FaRobot aria-hidden="true" />
        </button>
        <span className="portfolio-chat__tooltip" aria-hidden="true">Ask My AI Assistant</span>
      </div>

      {started && (
        <Suspense fallback={null}>
          <Chatbot open={open} setOpen={setOpen} launcher={launcher} widget={widget} />
        </Suspense>
      )}
    </div>
  );
}
