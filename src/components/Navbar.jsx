import { useLayoutEffect, useRef, useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";

const links = [
  "Home", "About", "Skills", "Experience",
  "Projects", "Education", "Certificates", "Contact",
].map((label) => ({ label, id: label.toLowerCase() }));

function Navbar() {
  const navbar = useRef(null);
  const menuButton = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");
  const pending = useRef(null);

  useLayoutEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id));
    let frame;
    let settleTimer;

    const sync = () => {
      frame = null;
      const y = window.scrollY;
      const height = window.innerHeight;
      const bottom = y + height >= document.documentElement.scrollHeight - 1;
      const header = navbar.current.offsetHeight;

      // Keep the clicked link selected while smooth scrolling past other sections.
      if (pending.current) {
        clearTimeout(settleTimer);
        const destination = Math.max(0, pending.current.offsetTop - header);
        if (Math.abs(y - destination) > 1 && !(bottom && destination >= y)) {
          // Resume tracking if the user interrupts the scroll.
          settleTimer = setTimeout(() => {
            pending.current = null;
            sync();
          }, 160);
          return;
        }
        pending.current = null;
      }

      // offsetTop is unaffected by the sections' entrance transforms.
      const marker = y + header + Math.min(180, (height - header) * 0.25);
      if (y <= 1) setActive("home");
      else if (bottom) setActive("contact");
      else setActive(sections.findLast((section) => section.offsetTop <= marker)?.id ?? "home");
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };

    const restoreHash = () => {
      cancelAnimationFrame(frame);
      pending.current = null;
      clearTimeout(settleTimer);
      const section = sections.find(({ id }) => location.hash === "#" + id);
      if (section) {
        window.scrollTo({
          top: section.offsetTop - navbar.current.offsetHeight,
          behavior: "instant",
        });
      }
      sync();
    };

    // The preloader delays mounting the targets of direct fragment URLs.
    restoreHash();
    window.addEventListener("hashchange", restoreHash);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settleTimer);
      window.removeEventListener("hashchange", restoreHash);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const navigate = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const { hash } = event.currentTarget;
    const section = document.getElementById(hash.slice(1));
    if (menuOpen) menuButton.current.focus({ preventScroll: true });
    setMenuOpen(false);
    setActive(section.id);
    if (location.hash !== hash) history.pushState(null, "", hash);

    const top = Math.max(0, section.offsetTop - navbar.current.offsetHeight);
    pending.current = Math.abs(window.scrollY - top) > 1 ? section : null;
    window.scrollTo({ top });
  };

  return (
    <nav className="navbar" ref={navbar}>
      <div className="logo">
        <a href="#home" onClick={navigate}>Alan Thomas</a>
      </div>

      <button
        ref={menuButton}
        type="button"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        className="menu-icon"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <FaTimes /> : <FaBars />}
      </button>

      <ul id="primary-navigation" className={menuOpen ? "nav-links active" : "nav-links"}>
        {links.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              onClick={navigate}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navbar;
