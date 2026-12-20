import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="max-w-[1120px] mx-auto px-[18px] py-16 text-center h-[calc(100vh-66px)] flex flex-col justify-center items-center">
      <h2 className="text-4xl font-bold mb-2 text-[#12162b] dark:text-[#eef0fb]">
        404 - Page not found
      </h2>
      <p className="text-[#5c6482] dark:text-[#9aa2c4] mb-6">
        আপনি যে পেজটি খুঁজছেন তা পাওয়া যায়নি অথবা আপনার অ্যাক্সেস নেই।
      </p>
      <Link
        className="inline-block bg-[#e5322d] text-white font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
        to="/"
      >
        হোমে ফিরে যান
      </Link>
    </div>
  );
}
