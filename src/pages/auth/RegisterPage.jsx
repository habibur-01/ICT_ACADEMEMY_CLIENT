
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik } from "formik";
import { useMutation } from "@tanstack/react-query";

import { api } from "../../api/client";
import { registerSchema } from "../../utils/validation";
import { successToast, errorToast } from "../../utils/alert";
import { AuthIllustration } from "../../components/AuthIllustration";
import AuthLayout from "../../layouts/AuthLayout";
import RegistrationForm from "../../components/auth/RegistrationForm";

export default function RegisterPage() {
  const [serverErr, setServerErr] = useState("");
  const [showPw, setShowPw] = useState(false);

  const navigate = useNavigate();

  const authMutation = useMutation({
    mutationFn: (payload) => api("/register", "POST", payload),

    onSuccess: (d) => {
      successToast("Account created! Please verify your email.");

      navigate("/verify-email", {
        state: { email: d.email },
      });
    },

    onError: (err) => {
      setServerErr(err.message);
      errorToast(err.message);
    },
  });

  return (
    // <div className="auth-wrap">
    //   <div className="auth-card">

    //     <div className="auth-visual">
    //       <div className="auth-badge">
    //         <span className="auth-dot" />
    //         ICT Academy LMS
    //       </div>

    //       <h3>স্মার্ট আইসিটি লার্নিং জার্নি শুরু করুন</h3>

    //       <p className="auth-sub">
    //         SSC, HSC ও Admission ICT এর লাইভ ক্লাস,
    //         রেকর্ডেড লেকচার, আনলিমিটেড MCQ এবং ২৪/৭ মেন্টর সাপোর্ট।
    //       </p>

    //       <AuthIllustration />

    //       <div className="auth-points">
    //         <span>🎥 লাইভ ও রেকর্ডেড ক্লাস</span>
    //         <span>📝 চ্যাপ্টারভিত্তিক MCQ</span>
    //         <span>🎓 সার্টিফিকেট ও লিডারবোর্ড</span>
    //       </div>
    //     </div>

    //     <Formik
    //       initialValues={{
    //         name: "",
    //         email: "",
    //         password: "",
    //       }}
    //       validationSchema={registerSchema}
    //       onSubmit={(values) => {
    //         if (authMutation.isPending) return;

    //         setServerErr("");
    //         authMutation.mutate(values);
    //       }}
    //     >
    //       {({
    //         errors,
    //         touched,
    //         handleSubmit,
    //         handleChange,
    //         handleBlur,
    //         values,
    //       }) => (
    //         <form
    //           className="auth-form"
    //           onSubmit={handleSubmit}
    //           noValidate
    //         >
    //           <div className="auth-tabs" role="tablist">
    //             <Link to="/login">
    //               Login
    //             </Link>

    //             <Link to="/register" className="on">
    //               Register
    //             </Link>
    //           </div>

    //           <div className="auth-head">
    //             <h2>Create student account</h2>
    //             <p className="mu">
    //               ফ্রি অ্যাকাউন্ট খুলে কোর্স ও ফ্রি ক্লাসে যুক্ত হন
    //             </p>
    //           </div>

    //           <div className="auth-field">
    //             <label htmlFor="auth-name">Full name</label>

    //             <div className={
    //               "auth-input" +
    //               (touched.name && errors.name ? " has-err" : "")
    //             }>
    //               <input
    //                 id="auth-name"
    //                 name="name"
    //                 autoComplete="name"
    //                 placeholder="আপনার পুরো নাম"
    //                 value={values.name}
    //                 onChange={(ev) => {
    //                   if (serverErr) setServerErr("");
    //                   handleChange(ev);
    //                 }}
    //                 onBlur={handleBlur}
    //               />
    //             </div>

    //             {touched.name && errors.name && (
    //               <span className="field-err">{errors.name}</span>
    //             )}
    //           </div>

    //           <div className="auth-field">
    //             <label htmlFor="auth-email">Email address</label>

    //             <div className={
    //               "auth-input" +
    //               (touched.email && errors.email ? " has-err" : "")
    //             }>
    //               <input
    //                 id="auth-email"
    //                 name="email"
    //                 type="email"
    //                 autoComplete="email"
    //                 placeholder="you@example.com"
    //                 value={values.email}
    //                 onChange={(ev) => {
    //                   if (serverErr) setServerErr("");
    //                   handleChange(ev);
    //                 }}
    //                 onBlur={handleBlur}
    //               />
    //             </div>

    //             {touched.email && errors.email && (
    //               <span className="field-err">{errors.email}</span>
    //             )}
    //           </div>

    //           <div className="auth-field">
    //             <label htmlFor="auth-pw">Password</label>

    //             <div className={
    //               "auth-input" +
    //               (touched.password && errors.password ? " has-err" : "")
    //             }>
    //               <input
    //                 id="auth-pw"
    //                 name="password"
    //                 type={showPw ? "text" : "password"}
    //                 autoComplete="new-password"
    //                 placeholder="Create a strong password"
    //                 value={values.password}
    //                 onChange={(ev) => {
    //                   if (serverErr) setServerErr("");
    //                   handleChange(ev);
    //                 }}
    //                 onBlur={handleBlur}
    //               />

    //               <button
    //                 type="button"
    //                 className="auth-eye"
    //                 onClick={() => setShowPw((v) => !v)}
    //               >
    //                 {showPw ? "Hide" : "Show"}
    //               </button>
    //             </div>

    //             {touched.password && errors.password && (
    //               <span className="field-err">
    //                 {errors.password}
    //               </span>
    //             )}
    //           </div>

    //           {serverErr && (
    //             <div className="auth-err" role="alert">
    //               {serverErr}
    //             </div>
    //           )}

    //           <button
    //             type="submit"
    //             className="auth-btn"
    //             disabled={authMutation.isPending}
    //           >
    //             {authMutation.isPending
    //               ? "Creating account..."
    //               : "Create Free Account"}
    //           </button>

    //           <p className="auth-foot">
    //             Already have an account?{" "}
    //             <Link to="/login">Sign in</Link>
    //           </p>
    //         </form>
    //       )}
    //     </Formik>

    //   </div>
    // </div>
    <AuthLayout>
      <RegistrationForm />
    </AuthLayout>
  );
}
