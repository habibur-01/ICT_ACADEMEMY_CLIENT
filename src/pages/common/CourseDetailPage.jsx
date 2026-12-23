import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, ShoppingCart } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useCourses, useMyCourses } from "../../hooks/useCourses";
import { LV, CHS, CH } from "../../data/constants";
import { tkn } from "../../utils/format";
import { getPaymentMethods, quoteCheckout, removeCourseFromCart, submitCheckout } from "../../services/lmsService";

const THUMB_GRADIENTS = {
  ssc: "bg-[linear-gradient(135deg,#0f766e,#1d3fd6)]",
  hsc: "bg-[linear-gradient(135deg,#1d3fd6,#7a35e8)]",
  adm: "bg-[linear-gradient(135deg,#e5322d,#b4236c)]",
};

export function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { data: all = [] } = useCourses();
  const { data: mine } = useMyCourses();

  const [e, se] = useState("");
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentRef, setPaymentRef] = useState("");
  const [quote, setQuote] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const c = all.find((x) => String(x.id) === String(id));
  const selectedMethod = paymentMethods.find((method) => method.code === paymentMethod);
  useEffect(() => {
    getPaymentMethods().then((methods) => {
      setPaymentMethods(methods);
      setPaymentMethod(methods[0]?.code || "");
    }).catch((error) => se(error.response?.data?.message || "পেমেন্ট অপশন লোড করা যায়নি।"));
  }, []);

  useEffect(() => {
    if (!checkoutOpen || !c) return;
    let active = true;
    quoteCheckout([Number(c.id)]).then((result) => {
      if (active) setQuote(result);
    }).catch((error) => {
      if (active) se(error.response?.data?.message || "কোর্সের মূল্য হিসাব করা যায়নি।");
    });
    return () => { active = false; };
  }, [checkoutOpen, c?.id]);

  const submitDirectPayment = async (event) => {
    event.preventDefault();
    se("");
    if (!user) {
      navigate("/login?from=" + encodeURIComponent("/course/" + c.id));
      return;
    }
    if (!quote) return se("মূল্য হিসাব হওয়া পর্যন্ত অপেক্ষা করুন।");
    if (quote.total > 0 && !paymentRef.trim()) return se("Transaction ID দিন।");
    setSubmitting(true);
    try {
      await submitCheckout({
        course_ids: [Number(c.id)],
        method: quote.total === 0 ? "free" : selectedMethod?.code,
        trx: quote.total === 0 ? undefined : paymentRef.trim(),
      });
      await removeCourseFromCart(Number(c.id)).catch(() => {});
      await queryClient.invalidateQueries({ queryKey: ["my"] });
      navigate("/student/courses");
    } catch (error) {
      se(error.response?.data?.message || "Payment submit করা যায়নি।");
    } finally {
      setSubmitting(false);
    }
  };

  if (!c) return null;
  const en = mine.courses.some((x) => String(x.id) === String(c.id));

  return (
    <div className="max-w-[1120px] mx-auto px-[18px] pt-[26px] pb-10">
      <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr] gap-[22px] items-start">
        <div>
          <span className="inline-block text-xs bg-[#e5322d1a] text-[var(--pr)] px-[9px] py-[2px] rounded-full font-semibold">
            {LV[c.level]}
          </span>
          <h2 className="my-2 text-2xl font-bold">{c.title}</h2>
          <p className="text-[var(--mu)]">
            ইন্সট্রাক্টর: <b>{c.teacher}</b> · {c.qn} টি MCQ · পরীক্ষা{" "}
            {c.minutes} মিনিট, পাস মার্ক {c.pass}%
          </p>
          <p className="my-3">{c.about}</p>
          <div className="bg-[var(--cd)] border border-[var(--bd)] rounded-2xl p-[18px]">
            <h3 className="font-bold text-lg mb-2">কোর্স কনটেন্ট</h3>
            <ul className="list-none m-0 p-0">
              {(CHS[c.level] || CH).map((x, i) => (
                <li
                  key={i}
                  className="py-[11px] px-1 border-b border-[var(--bd)] last:border-b-0 flex justify-between text-[15px]"
                >
                  <span>
                    Chapter {i + 1}: {x}
                  </span>
                  <span className="text-[var(--mu)]">{en || i < 1 ? "▶" : "🔒"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="bg-[var(--cd)] border border-[var(--bd)] rounded-2xl p-[18px]">
          {c.image ? (
            <img
              className="w-full h-[132px] object-cover rounded-[10px] mb-3"
              src={c.image}
              alt=""
            />
          ) : (
            <div
              className={`h-[132px] rounded-xl text-white flex flex-col justify-center items-center font-bold text-[22px] mb-3 shadow-[inset_0_-40px_50px_#0003] ${
                THUMB_GRADIENTS[c.level] || THUMB_GRADIENTS.hsc
              }`}
            >
              ফ্রি প্রিভিউ ▶
            </div>
          )}
          <div className="flex justify-between items-center mb-3.5">
            <span>
              <b className="text-[28px]">{tkn(c.price)}</b>
              <s className="text-[var(--mu)] text-[13px] ml-1.5">{tkn(c.old)}</s>
            </span>
          </div>
          {!user ? (
            <button
              className="w-full bg-[var(--pr)] text-white border-0 rounded-[10px] px-[18px] py-[9px] font-semibold text-[15px] cursor-pointer"
              onClick={() => navigate("/login")}
            >
              লগইন করে ভর্তি হন
            </button>
          ) : en ? (
            <button
              className="w-full bg-[var(--ok)] text-white border-0 rounded-[10px] px-[18px] py-[9px] font-semibold text-[15px] cursor-pointer"
              onClick={() => navigate("/exam/" + c.id)}
            >
              MCQ পরীক্ষা দিন
            </button>
          ) : (
            <div className="space-y-2">
              <button type="button" onClick={() => addToCart(c)} className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] border border-[var(--bd)] px-[18px] py-[9px] font-semibold text-[15px]">
                <ShoppingCart size={17} /> কার্টে যোগ করুন
              </button>
              {!checkoutOpen ? (
                <button type="button" onClick={() => { se(""); setCheckoutOpen(true); }} className="w-full bg-[var(--pr)] text-white border-0 rounded-[10px] px-[18px] py-[9px] font-semibold text-[15px] cursor-pointer">
                  সরাসরি ভর্তি হন
                </button>
              ) : (
                <form onSubmit={submitDirectPayment} className="space-y-2">
                  <p className="text-xs text-[var(--mu)]">মোট: ৳{(quote?.total ?? c.price).toLocaleString()}</p>
                  {quote?.discount_amount > 0 && <p className="text-xs text-[var(--ok)]">Discount: ৳{quote.discount_amount.toLocaleString()}</p>}
                  <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} disabled={!paymentMethods.length} className="w-full px-[13px] py-[11px] rounded-[10px] border border-[var(--bd)] bg-[var(--bg)] text-[var(--tx)] disabled:opacity-60">
                    <option value="">{paymentMethods.length ? "Payment method নির্বাচন করুন" : "কোনো payment method চালু নেই"}</option>
                    {paymentMethods.map((method) => <option key={method.code} value={method.code}>{method.name}</option>)}
                  </select>
                  {selectedMethod && <div className="rounded-lg border border-[var(--bd)] p-3 text-xs">
                      <div className="flex items-center gap-2">
                        {selectedMethod.logo_url && <img src={selectedMethod.logo_url} alt={selectedMethod.name} className="h-8 w-8 object-contain" />}
                        <b>{selectedMethod.name} · {selectedMethod.account_type}</b>
                      </div>
                      <p className="mt-2 font-mono text-sm font-bold">{selectedMethod.account_number}</p>
                      <p className="mt-1">{selectedMethod.instructions}</p>
                    </div>}
                  {!paymentMethods.length && <p className="text-xs text-[var(--pr)]">Admin এখনো কোনো payment method চালু করেননি।</p>}
                  {quote?.total > 0 && <input value={paymentRef} onChange={(event) => setPaymentRef(event.target.value)} maxLength={100} placeholder="Transaction ID" className="w-full px-[13px] py-[11px] rounded-[10px] border border-[var(--bd)] bg-[var(--bg)] text-[var(--tx)]" />}
                  <button type="submit" disabled={submitting || !quote || (quote.total > 0 && !selectedMethod)} className="w-full inline-flex items-center justify-center gap-2 bg-[var(--pr)] text-white border-0 rounded-[10px] px-[18px] py-[9px] font-semibold text-[15px] cursor-pointer disabled:opacity-60">
                    {submitting && <Loader2 size={16} className="animate-spin" />}{submitting ? "প্রসেস হচ্ছে..." : "পেমেন্ট জমা দিন"}
                  </button>
                </form>
              )}
            </div>
          )}
          {e && <p className="text-[var(--pr)] text-sm min-h-[20px] mt-2">{e}</p>}
        </div>
      </div>
    </div>
  );
}
