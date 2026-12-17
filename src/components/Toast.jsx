import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiCheckCircle, FiAlertCircle, FiX } from "react-icons/fi";
import "./Toast.css";

const duration = 5000;
const fade = 180;

function ToastCard({ notification, onDismiss }) {
  const card = useRef(null);
  const [closing, setClosing] = useState(false);
  const { type, title, description } = notification;
  const Icon = type === "success" ? FiCheckCircle : FiAlertCircle;

  useEffect(() => {
    if (closing) {
      const timer = setTimeout(onDismiss, fade);
      return () => clearTimeout(timer);
    }

    // An expanded mobile menu or chat can temporarily hide the card.
    let timer;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) {
        clearTimeout(timer);
        timer = undefined;
      } else if (timer === undefined) {
        timer = setTimeout(() => setClosing(true), duration);
      }
    });
    observer.observe(card.current);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [closing, onDismiss]);

  return (
    <div
      ref={card}
      className={`toast toast--${type}`}
      data-closing={closing}
      style={{ "--toast-duration": `${duration}ms`, "--toast-fade": `${fade}ms` }}
    >
      <Icon className="toast-icon" aria-hidden="true" />
      <div aria-hidden="true">
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
      <button type="button" aria-label="Dismiss notification" onClick={() => setClosing(true)}>
        <FiX aria-hidden="true" />
      </button>
    </div>
  );
}

export default function Toast({ notification, onDismiss }) {
  const message = notification && `${notification.title} ${notification.description}`;

  // Keep live regions mounted before announcements, outside animated ancestors.
  return createPortal(
    <>
      <div className="toast-announcement" role="status" aria-atomic="true">
        {notification?.type === "success" && message}
      </div>
      <div className="toast-announcement" role="alert" aria-atomic="true">
        {notification?.type === "error" && message}
      </div>
      {notification && <ToastCard notification={notification} onDismiss={onDismiss} />}
    </>,
    document.body
  );
}
