import { Link } from "react-router-dom";
import { POLICIES } from "../../data/policies";

// Shared page for Privacy Policy and Refund Policy: <PolicyPage type="privacy" /> or type="refund"
export function PolicyPage({ type }) {
  const p = POLICIES[type];
  if (!p) return null;
  return (
    <>
      <section className="phero">
        <div className="w">
          <span className="ptag">Legal</span>
          <h1>{p.title}</h1>
          <p>{p.subtitle}</p>
          <small>সর্বশেষ হালনাগাদ: {p.updated}</small>
        </div>
      </section>
      <div className="w pol">
        <div className="pcards">
          {p.highlights.map(([icon, text]) => (
            <div className="c" key={text}>
              <span>{icon}</span>
              <b>{text}</b>
            </div>
          ))}
        </div>
        {p.sections.map(([title, text, list], i) => (
          <section className="psec" key={title}>
            <h2>
              <i>{i + 1}</i>
              {title}
            </h2>
            {text && <p>{text}</p>}
            {list && (
              <ul>
                {list.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Link className="pbtn" to="/">
            হোম পেজে ফিরে যান
          </Link>
        </div>
      </div>
    </>
  );
}
