import { AuthIllustration } from "../components/AuthIllustration";

export default function AuthLayout({ children }) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f1f1fa] via-[#f8f8fb] to-[#f5eeee] dark:from-[#0d1020] dark:via-[#0d1020] dark:to-[#181226] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[980px] overflow-hidden rounded-[22px] border border-slate-200/70 bg-card shadow-[0_20px_60px_rgba(30,30,70,0.10)] dark:border-border dark:shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        <div className="grid lg:grid-cols-[1.08fr_1fr]">
          {/* Left Visual Section */}
          <section className="relative hidden min-h-[548px] flex-col overflow-hidden bg-gradient-to-br from-[#101943] via-[#252c88] to-[#101638] dark:from-[#0f1534] dark:via-[#1c2163] dark:to-[#0c1029] p-8 text-white sm:p-9 lg:flex">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -right-20 top-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-20 left-20 h-64 w-64 rounded-full bg-purple-500/20 blur-3xl" />

            {/* Academy Badge */}
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                ICT Academy LMS
              </div>

              {/* Heading */}
              <h1 className="mt-5 text-2xl font-bold leading-snug tracking-tight xl:text-[27px]">
                আপনার ডিজিটাল ক্লাসরুমে স্বাগতম
              </h1>

              <p className="mt-3 max-w-[440px] text-[13px] leading-6 text-indigo-100/90">
                SSC, HSC ও Admission ICT এর লাইভ ক্লাস, রেকর্ডেড লেকচার,
                আনলিমিটেড MCQ এবং ২৪/৭ মেন্টর সাপোর্ট।
              </p>
            </div>

            {/* Illustration */}
            <div className="relative z-10 flex flex-1 items-center justify-center py-5">
              <div className="w-full max-w-[370px]">
                <AuthIllustration />
              </div>
            </div>

            {/* Feature badges */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[11px] font-medium text-indigo-100 backdrop-blur-sm">
                🎥 লাইভ ও রেকর্ডেড ক্লাস
              </span>

              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[11px] font-medium text-indigo-100 backdrop-blur-sm">
                📝 চ্যাপ্টারভিত্তিক MCQ
              </span>

              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2 text-[11px] font-medium text-indigo-100 backdrop-blur-sm">
                🎓 সার্টিফিকেট ও লিডারবোর্ড
              </span>
            </div>
          </section>

          {/* Right Form Section */}
          <section className="flex min-h-[548px] items-center justify-center bg-card px-0 py-10 ">
            <div className="w-full">
              {/* Mobile Brand */}
              <div className="mb-8 flex items-center justify-center gap-2 lg:hidden">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white">
                  I
                </div>

                <span className="text-lg font-bold text-text">
                  ICT Academy LMS
                </span>
              </div>

              {children}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
