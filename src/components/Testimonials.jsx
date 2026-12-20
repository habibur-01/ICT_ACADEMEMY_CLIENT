import { useState, useEffect, useRef } from "react";
import { TM } from "../data/constants";

// Circular (infinite) testimonial slider: left - center - right.
// Starts from the 2nd card so the 1st card is on the left.
export function Testimonials() {
  const n = TM.length;
  const [cur, setCur] = useState(1);
  const hold = useRef(false);
  const startX = useRef(null);

  const move = (s) => setCur((c) => (c + s + n) % n);

  useEffect(() => {
    const t = setInterval(() => {
      if (!hold.current) setCur((c) => (c + 1) % n);
    }, 4000);
    return () => clearInterval(t);
  }, [n]);

  // shortest circular distance of card i from the center card
  const offset = (i) => {
    let d = (((i - cur) % n) + n) % n;
    if (d > n / 2) d -= n;
    return d;
  };

  const onUp = (e) => {
    if (startX.current == null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1);
  };

  return (
    <>
      <h2>শিক্ষার্থীদের মতামত</h2>
      <p className="sub text-[var(--mu)]">আমাদের শিক্ষার্থীরা কী বলছে</p>
      <div
        className="crw"
        onMouseEnter={() => (hold.current = true)}
        onMouseLeave={() => (hold.current = false)}
      >
        <button
          className="car l"
          onClick={() => move(-1)}
          aria-label="Previous"
        >
          ‹
        </button>
        <div
          className="cr"
          onPointerDown={(e) => (startX.current = e.clientX)}
          onPointerUp={onUp}
          onPointerCancel={() => (startX.current = null)}
        >
          {TM.map(([name, cls, text], i) => {
            const d = offset(i);
            const abs = Math.abs(d);
            return (
              <div
                key={name}
                className={`ci${d === 0 ? " cur" : ""}${abs > 1 ? " off" : ""}`}
                style={{ "--d": d }}
                aria-hidden={abs > 1}
                onClick={() => abs === 1 && move(d)}
              >
                <div className="text-[60px] leading-[0.7] text-[var(--pr)] font-serif h-[30px]">
                  “
                </div>
                <p className="text-base text-[var(--tx)] my-2">{text}</p>
                <div className="flex items-center justify-center gap-2.5 text-left">
                  <span className="w-11 h-11 rounded-full bg-[linear-gradient(135deg,var(--ac),var(--pr))] text-white grid place-items-center font-bold">
                    {name[0]}
                  </span>
                  <div>
                    <b className="block">{name}</b>
                    <small className="block text-[var(--mu)]">{cls}</small>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <button className="car r" onClick={() => move(1)} aria-label="Next">
          ›
        </button>
        <div className="cdots">
          {TM.map(([name], i) => (
            <button
              key={name}
              className={i === cur ? "on" : ""}
              onClick={() => setCur(i)}
              aria-label={`Testimonial ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </>
  );
}
