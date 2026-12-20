import { useState, useEffect, useRef } from "react";
import { TM } from "../data/constants";

export function Testimonials() {
  const r = useRef(null),
    d = useRef({}),
    [a, sa] = useState(0);

  const act = () => {
    const e = r.current;
    if (!e) return;
    const m = e.scrollLeft + e.clientWidth / 2;
    let b = 0,
      bd = 1e9;
    [...e.children].forEach((c, i) => {
      const x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - m);
      if (x < bd) {
        bd = x;
        b = i;
      }
    });
    sa(b);
  };

  const mv = (x) =>
    r.current &&
    r.current.scrollBy({
      left: x * (r.current.firstChild.offsetWidth + 16),
      behavior: "smooth",
    });

  useEffect(() => {
    const t = setInterval(() => {
      const e = r.current;
      if (!e || d.current.down || d.current.hover) return;
      e.scrollLeft + e.clientWidth >= e.scrollWidth - 4
        ? e.scrollTo({ left: 0, behavior: "smooth" })
        : mv(1);
    }, 3500);
    return () => clearInterval(t);
  }, []);

  const dn = (e) => {
      d.current.down = 1;
      d.current.x = e.clientX;
      d.current.l = r.current.scrollLeft;
      r.current.classList.add("drag");
    },
    mm = (e) => {
      if (d.current.down)
        r.current.scrollLeft = d.current.l - (e.clientX - d.current.x);
    },
    up = () => {
      d.current.down = 0;
      r.current && r.current.classList.remove("drag");
    };

  return (
    <>
      <h2>শিক্ষার্থীদের মতামত</h2>
      <p className="sub text-[var(--mu)]">আমাদের শিক্ষার্থীরা কী বলছে</p>
      <div className="slw relative px-1.5 max-w-full">
        <button
          className="hidden md:grid place-items-center absolute top-[40%] -left-4 w-11 h-11 rounded-full border border-[var(--bd)] bg-[var(--cd)] text-[var(--tx)] hover:bg-[var(--pr)] hover:text-white text-[26px] leading-none cursor-pointer shadow-[0_6px_18px_#0002] z-[2] p-0 transition-colors"
          onClick={() => mv(-1)}
        >
          ‹
        </button>
        <div
          className="sl"
          ref={r}
          onScroll={act}
          onMouseDown={dn}
          onMouseMove={mm}
          onMouseUp={up}
          onMouseLeave={() => {
            up();
            d.current.hover = 0;
          }}
          onMouseEnter={() => {
            d.current.hover = 1;
          }}
        >
          {TM.map(([n, c, t], i) => (
            <div
              className={`bg-[var(--cd)] border border-[var(--bd)] rounded-2xl tm text-center px-[22px] py-[28px] ${
                i == a ? "act" : ""
              }`}
              key={n}
            >
              <div className="text-[60px] leading-[0.7] text-[var(--pr)] font-serif h-[30px]">
                “
              </div>
              <p className="text-base text-[var(--tx)] mt-2 mb-5">{t}</p>
              <div className="flex items-center justify-center gap-2.5 text-left">
                <span className="w-11 h-11 rounded-full bg-[linear-gradient(135deg,var(--ac),var(--pr))] text-white grid place-items-center font-bold">
                  {n[0]}
                </span>
                <div>
                  <b className="block">{n}</b>
                  <small className="block text-[var(--mu)]">{c}</small>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button
          className="hidden md:grid place-items-center absolute top-[40%] -right-4 w-11 h-11 rounded-full border border-[var(--bd)] bg-[var(--cd)] text-[var(--tx)] hover:bg-[var(--pr)] hover:text-white text-[26px] leading-none cursor-pointer shadow-[0_6px_18px_#0002] z-[2] p-0 transition-colors"
          onClick={() => mv(1)}
        >
          ›
        </button>
      </div>
    </>
  );
}
