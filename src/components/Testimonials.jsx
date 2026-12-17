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
      <p className="sub">আমাদের শিক্ষার্থীরা কী বলছে</p>
      <div className="slw">
        <button className="ar l" onClick={() => mv(-1)}>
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
            <div className={"c tm" + (i == a ? " act" : "")} key={n}>
              <div className="qt">“</div>
              <p>{t}</p>
              <div className="who">
                <span className="av2">{n[0]}</span>
                <div>
                  <b>{n}</b>
                  <small>{c}</small>
                </div>
              </div>
            </div>
          ))}
        </div>
        <button className="ar r" onClick={() => mv(1)}>
          ›
        </button>
      </div>
    </>
  );
}
