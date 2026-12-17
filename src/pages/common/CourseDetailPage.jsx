import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Formik } from "formik";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useCourses, useMyCourses } from "../../hooks/useCourses";
import { LV, TC, CHS, CH } from "../../data/constants";
import { enrollSchema } from "../../utils/validation";
import { tkn } from "../../utils/format";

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
    <div className="w pg">
      <div className="two">
        <div>
          <span className="tg">{LV[c.level]}</span>
          <h2 style={{ margin: "8px 0" }}>{c.title}</h2>
          <p className="mu">
            ইন্সট্রাক্টর: <b>{c.teacher}</b> · {c.qn} টি MCQ · পরীক্ষা{" "}
            {c.minutes} মিনিট, পাস মার্ক {c.pass}%
          </p>
          <p>{c.about}</p>
          <div className="c">
            <h3>কোর্স কনটেন্ট</h3>
            <ul className="ls">
              {(CHS[c.level] || CH).map((x, i) => (
                <li key={i}>
                  <span>
                    Chapter {i + 1}: {x}
                  </span>
                  <span className="mu">{en || i < 1 ? "▶" : "🔒"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="c">
          {c.image ? (
            <img className="cimg" src={c.image} alt="" />
          ) : (
            <div className={"th " + TC[c.level]}>ফ্রি প্রিভিউ ▶</div>
          )}
          <div className="pr" style={{ margin: "0 0 14px" }}>
            <span>
              <b style={{ fontSize: 28 }}>{tkn(c.price)}</b>
              <s>{tkn(c.old)}</s>
            </span>
          </div>
          {!user ? (
            <button
              className="b"
              style={{ width: "100%" }}
              onClick={() => navigate("/login")}
            >
              লগইন করে ভর্তি হন
            </button>
          ) : en ? (
            <button
              className="b k"
              style={{ width: "100%" }}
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
                    placeholder="Transaction ID"
                    value={values.trx}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {touched.trx && errors.trx && (
                    <span className="field-err" style={{ marginTop: -6, marginBottom: 10 }}>
                      {errors.trx}
                    </span>
                  )}
                  <button
                    type="submit"
                    className="b"
                    style={{ width: "100%" }}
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
          <p className="er">{e}</p>
        </div>
      </div>
    </div>
  );
}
