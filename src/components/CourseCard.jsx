import { useNavigate } from "react-router-dom";
import { LV, TC } from "../data/constants";
import { tkn } from "../utils/format";

export const CourseCard = ({ c }) => {
  const navigate = useNavigate();
  return (
    <div className="c h">
      {c.image ? (
        <img className="cimg" src={c.image} alt="" />
      ) : (
        <div className={"th " + TC[c.level]}>
          <span style={{ fontSize: 13, opacity: 0.85 }}>{LV[c.level]}</span>ICT
        </div>
      )}
      <span className="tg">ভর্তি চলছে</span>
      <h3 style={{ marginTop: 6 }}>{c.title}</h3>
      <small>
        {c.teacher} · {c.qn} টি MCQ পরীক্ষা
      </small>
      <div className="pr">
        <span>
          <b>{tkn(c.price)}</b>
          <s>{tkn(c.old)}</s>
        </span>
        <button className="b s" onClick={() => navigate("/course/" + c.id)}>
          বিস্তারিত
        </button>
      </div>
    </div>
  );
};
