import { useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { LV } from "../data/constants";
import { tkn } from "../utils/format";

const THUMB_GRADIENTS = {
  ssc: "bg-[linear-gradient(135deg,#0f766e,#1d3fd6)]",
  hsc: "bg-[linear-gradient(135deg,#1d3fd6,#7a35e8)]",
  adm: "bg-[linear-gradient(135deg,#e5322d,#b4236c)]",
};

export const CourseCard = ({ c }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  return (
    <div className="c bg-[var(--cd)] border border-[var(--bd)] rounded-2xl p-[18px] transition-all duration-200 hover:scale-[1.04] hover:shadow-[0_12px_20px_-6px_#e5322d99]">
      {c.image ? (
        <img
          className="w-full h-[132px] object-cover rounded-[10px] mb-3"
          src={c.image}
          alt=""
        />
      ) : (
        <div
          className={`h-[132px] rounded-xl text-white flex flex-col justify-center items-center font-bold text-[22px] mb-3 shadow-[inset_0_-40px_50px_#0003] transition-all duration-200 ${
            THUMB_GRADIENTS[c.level] || THUMB_GRADIENTS.hsc
          }`}
        >
          <span className="text-[13px] opacity-85">{LV[c.level]}</span>
          ICT
        </div>
      )}
      <span className="inline-block text-xs bg-[#e5322d1a] text-[var(--pr)] px-[9px] py-[2px] rounded-full font-semibold">
        ভর্তি চলছে
      </span>
      <h3 className="mt-1.5 text-[18px] font-bold">{c.title}</h3>
      <small className="text-[var(--mu)]">
        {c.teacher} · {c.qn} টি MCQ পরীক্ষা
      </small>
      <div className="flex justify-between items-center mt-3">
        <span>
          <b className="text-[21px]">{tkn(c.price)}</b>
          <s className="text-[var(--mu)] text-[13px] ml-1.5">{tkn(c.old)}</s>
        </span>
        <div className="flex items-center gap-2">
          <button
            className="bg-[var(--pr)] text-white border-0 rounded-[10px] px-3 py-1.5 text-[13px] font-semibold cursor-pointer"
            onClick={() => navigate("/course/" + c.id)}
          >
            বিস্তারিত
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 border border-[var(--bd)] bg-[var(--cd)] text-[var(--tx)] rounded-[10px] px-3 py-1.5 text-[13px] font-semibold cursor-pointer"
            onClick={() => addToCart(c)}
            aria-label={`${c.title} কোর্সে এনরোল করুন`}
          >
            <ShoppingCart size={15} />
            এনরোল করুন
          </button>
        </div>
      </div>
    </div>
  );
};
