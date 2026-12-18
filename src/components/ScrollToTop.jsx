import { useEffect, useState } from "react";
import { FaArrowUp } from "react-icons/fa";

function ScrollToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShow(window.scrollY > 400);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTop = () => {
    window.scrollTo({
      top: 0,
    });
  };

  return (
    <>
      {show && (
        <button
          className="scroll-top"
          onClick={scrollTop}
        >
          <FaArrowUp />
        </button>
      )}
    </>
  );
}

export default ScrollToTop;
