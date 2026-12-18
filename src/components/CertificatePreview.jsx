import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiDownload, FiExternalLink, FiX } from "react-icons/fi";
import "./CertificatePreview.css";

const mobilePreview = window.matchMedia("(max-width: 768px), (pointer: coarse) and (max-height: 600px)");

function MobilePdf({ file, title, fallback }) {
  const pages = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const container = pages.current;
    let cancelled = false;
    let loadingTask;
    let renderTask;

    async function renderPages() {
      const { getDocument } = await import("./certificatePdf");
      if (cancelled) return;

      loadingTask = getDocument(file);
      const pdf = await loadingTask.promise;
      if (cancelled) return;
      for (let number = 1; number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number);
        if (cancelled) return;

        // Render at high density once. CSS fits the page to the available width.
        const width = Math.min(1600, container.clientWidth * Math.max(2, window.devicePixelRatio));
        const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", `${title}, page ${number} of ${pdf.numPages}`);
        renderTask = page.render({ canvas, viewport });
        await renderTask.promise;
        renderTask = null;
        page.cleanup();
        if (cancelled) return;
        container.append(canvas);
        if (number === 1) setStatus("ready");
      }
    }

    renderPages().catch(() => {
      if (!cancelled) setStatus("error");
    });
    return () => {
      cancelled = true;
      renderTask?.cancel();
      void loadingTask?.destroy().catch(() => {
        // Closing during worker startup can interrupt teardown.
      });
      for (const canvas of container.children) {
        canvas.width = canvas.height = 0;
      }
      container.replaceChildren();
    };
  }, [file, title]);

  return (
    <div className="certificate-pages">
      <div ref={pages} />
      {status === "loading" && <p role="status">Loading certificate?</p>}
      {status === "error" && fallback}
    </div>
  );
}

function PreviewContent({ file, title }) {
  const [mobile, setMobile] = useState(mobilePreview.matches);

  useEffect(() => {
    const sync = () => setMobile(mobilePreview.matches);
    mobilePreview.addEventListener("change", sync);
    return () => mobilePreview.removeEventListener("change", sync);
  }, []);

  if (/\.(jpe?g|png)$/i.test(file)) {
    return <img src={file} alt={title} />;
  }

  const fallback = (
    <p>
      This browser cannot preview the PDF.{" "}
      <a href={file} target="_blank" rel="noopener noreferrer">Open in New Tab</a>
    </p>
  );

  if (mobile) return <MobilePdf file={file} title={title} fallback={fallback} />;
  if (navigator.pdfViewerEnabled === false) return fallback;

  return (
    <object data={`${file}#view=Fit`} type="application/pdf" aria-label={title}>
      {fallback}
    </object>
  );
}

export default function CertificatePreview({ file, title, className, label, children }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const newTab = useRef(null);
  const titleId = useId();

  useLayoutEffect(() => {
    if (open) dialog.current.showModal();
  }, [open]);

  function handleKey(event) {
    // Keep Escape local to the topmost dialog, even if the chat is open.
    if (event.key === "Escape") event.stopPropagation();
    if (event.key !== "Tab") return;
    const first = closeButton.current;
    const last = newTab.current;
    if (event.shiftKey && event.target === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && event.target === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <button
        ref={trigger}
        className={className}
        type="button"
        aria-haspopup="dialog"
        aria-label={label}
        onClick={() => setOpen(true)}
      >
        {children}
      </button>

      {open && createPortal(
        <dialog
          ref={dialog}
          className="certificate-preview"
          aria-labelledby={titleId}
          onKeyDown={handleKey}
          onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current.close();
          }}
          onClose={() => {
            setOpen(false);
            trigger.current?.focus({ preventScroll: true });
          }}
        >
          <div className="certificate-preview-panel">
            <header>
              <h2 id={titleId}>{title}</h2>
              <button
                type="button"
                ref={closeButton}
                aria-label="Close certificate preview"
                onClick={() => dialog.current.close()}
              >
                <FiX aria-hidden="true" />
              </button>
            </header>
            <div className="certificate-preview-content">
              <PreviewContent file={file} title={title} />
            </div>
            <footer>
              <a href={file} download>
                <FiDownload aria-hidden="true" /> Download
              </a>
              <a ref={newTab} href={file} target="_blank" rel="noopener noreferrer">
                <FiExternalLink aria-hidden="true" /> Open in New Tab
              </a>
            </footer>
          </div>
        </dialog>,
        document.body
      )}
    </>
  );
}
