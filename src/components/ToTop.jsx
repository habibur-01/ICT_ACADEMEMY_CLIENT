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
      className={`fixed right-4 w-11 h-11 rounded-full border-0 p-0 bg-[linear-gradient(135deg,var(--ac),var(--pr))] text-white grid place-items-center cursor-pointer shadow-[0_8px_20px_#0004] z-[6] transition-all duration-300 ${
        lift
          ? "bottom-[calc(76px+env(safe-area-inset-bottom,0px))]"
          : "bottom-[calc(20px+env(safe-area-inset-bottom,0px))]"
      } ${
        v
          ? "opacity-100 visible translate-y-0 hover:-translate-y-[3px]"
          : "opacity-0 invisible translate-y-[14px]"
      }`}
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
