import { useState, useEffect } from "react";

export function ToTop({ lift }) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const f = () => setV(scrollY > 400);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <button
      className={"top" + (v ? " show" : "") + (lift ? " lift" : "")}
      aria-label="Back to top"
      onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
