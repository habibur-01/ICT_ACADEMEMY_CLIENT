import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Formik } from "formik";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useCourses, useMyCourses } from "../../hooks/useCourses";
import { LV, CHS, CH } from "../../data/constants";
import { enrollSchema } from "../../utils/validation";
import { tkn } from "../../utils/format";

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
  const { data: all = [] } = useCourses();
  const { data: mine } = useMyCourses();

  const [e, se] = useState("");

  const c = all.find((x) => String(x.id) === String(id));
  const enrollMutation = useMutation({
    mutationFn: (payload) => api("/enroll", "POST", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my"] });
      navigate("/dashboard");
    },
    onError: (x) => se(x.message),
  });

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
            <Formik
              initialValues={{ method: "bKash", trx: "" }}
              validationSchema={enrollSchema}
              onSubmit={(values) => {
                se("");
                enrollMutation.mutate({ course_id: c.id, ...values });
              }}
            >
              {({ errors, touched, handleSubmit, handleChange, handleBlur, values }) => (
                <form onSubmit={handleSubmit} noValidate>
                  <select
                    name="method"
                    className="w-full px-[13px] py-[11px] mt-1.5 mb-3 rounded-[10px] border border-[var(--bd)] bg-[var(--bg)] text-[var(--tx)] font-inherit"
                    value={values.method}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    <option>bKash</option>
                    <option>Nagad</option>
                    <option>Card</option>
                  </select>
                  <input
                    name="trx"
                    className="w-full px-[13px] py-[11px] mt-1.5 mb-3 rounded-[10px] border border-[var(--bd)] bg-[var(--bg)] text-[var(--tx)] font-inherit"
                    placeholder="Transaction ID"
                    value={values.trx}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {touched.trx && errors.trx && (
                    <span className="block -mt-1.5 mb-2.5 text-[12.5px] font-medium text-[var(--pr)]">
                      {errors.trx}
                    </span>
                  )}
                  <button
                    type="submit"
                    className="w-full bg-[var(--pr)] text-white border-0 rounded-[10px] px-[18px] py-[9px] font-semibold text-[15px] cursor-pointer disabled:opacity-60"
                    disabled={enrollMutation.isPending}
                  >
                    {enrollMutation.isPending
                      ? "প্রসেস হচ্ছে..."
                      : "পেমেন্ট করে ভর্তি হন"}
                  </button>
                </form>
              )}
            </Formik>
          )}
          {e && <p className="text-[var(--pr)] text-sm min-h-[20px] mt-2">{e}</p>}
        </div>
      </div>
    </div>
  );
}
