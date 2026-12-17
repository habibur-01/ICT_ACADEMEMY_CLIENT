import { useEffect } from "react";

export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            const t = e.target;
            t.classList.add("in");
            io.unobserve(t);
            setTimeout(() => {
              t.classList.remove("rv", "in");
              t.style.transitionDelay = "";
            }, 1100);
          }
        }),
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );
    const sel =
      ".home h2,.home .sub,.cg>.c,.home .ft>.c,.home .stp>.c,.home .gr>.c,.home details,.home .ct>.c,.slw,.mn>.c,.st>.c";
    let q;
    const scan = () =>
      document.querySelectorAll(sel).forEach((el) => {
        if (!el.dataset.rv) {
          el.dataset.rv = 1;
          el.classList.add("rv");
          el.style.transitionDelay =
            (Array.prototype.indexOf.call(el.parentNode.children, el) % 4) *
              90 +
            "ms";
          io.observe(el);
        }
      });
    scan();
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(q);
      q = requestAnimationFrame(scan);
    });
    mo.observe(document.getElementById("root"), {
      childList: true,
      subtree: true,
    });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
}
